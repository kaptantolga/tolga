package com.kaptantolga.kazan;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.Service;
import android.content.Intent;
import android.os.IBinder;
import android.os.PowerManager;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.OutputStreamWriter;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Öne plan servisi: libxmrig.so binary'sini config.json ile başlatır,
 * stdout'u satır satır okur, KazanState'e yazar, görünür bildirim tutar.
 *
 * Havuz kullanıcı adı PC ile birebir aynı:
 *   BONK:{adres}.{worker}#{referral}
 */
public class MinerService extends Service {

    public static final String EXTRA_ADRES = "adres";
    public static final String EXTRA_WORKER = "worker";
    public static final String EXTRA_REF = "ref";

    private static final String KANAL = "kazan_madencilik";
    private static final int BILDIRIM_ID = 1;
    /** PC tls gerektirdiği için TLS'siz derlemede TCP portu (aynı havuz). */
    private static final String HAVUZ = "rx.unmineable.com:3333";

    private static final Pattern ANSI = Pattern.compile("\u001B\\[[0-9;]*[A-Za-z]");
    // miner speed 10s/60s/15m 805.6 800.0 790.0 H/s max 810.0 H/s  (Miner.cpp:343)
    private static final Pattern HIZ_SATIR =
            Pattern.compile("speed\\s+10s/60s/15m\\s+(\\S+)\\s+\\S+\\s+\\S+\\s+(H/s|KH/s|MH/s|GH/s)");
    // Güvenlik ağı: eski/aykırı biçim "(805.56 H/s)" — gerçek xmrig'de geçmez.
    private static final Pattern HIZ_PARANTEZ = Pattern.compile("\\((\\d+(?:\\.\\d+)?)\\s?H/s\\)");
    // Network.cpp:236 — accepted (kabul/red)
    private static final Pattern KABUL_SATIR = Pattern.compile("accepted\\s+\\((\\d+)/(\\d+)\\)");
    private static final Pattern HATA_SATIR =
            Pattern.compile("FAILED TO APPLY MSR|no alive pools|login failed");

    private volatile Process surec;
    private volatile boolean dur = false;
    private PowerManager.WakeLock uyanik;
    private final AtomicBoolean temizlendi = new AtomicBoolean(false);
    private long sonBildirimMs = 0;

    @Override
    public void onCreate() {
        super.onCreate();
        kanalKur();
    }

    @Override
    public int onStartCommand(Intent ni, int flags, int startId) {
        if (KazanState.calisiyor) {
            // Zaten çalışıyor — bildirimi tazele, ikinci süreci başlatma.
            startForeground(BILDIRIM_ID, bildirim("Çalışıyor…"));
            return START_NOT_STICKY;
        }

        String adres = (ni != null) ? ni.getStringExtra(EXTRA_ADRES) : null;
        String worker = (ni != null) ? ni.getStringExtra(EXTRA_WORKER) : null;
        String ref = (ni != null) ? ni.getStringExtra(EXTRA_REF) : null;
        if (adres == null || adres.isEmpty()) {
            stopSelf();
            return START_NOT_STICKY;
        }
        if (worker == null || worker.isEmpty()) {
            worker = "Kazan";
        }
        if (ref == null) {
            ref = "";
        }

        KazanState.calisiyor = true;
        KazanState.asama = "Başlatılıyor…";
        KazanState.hizHs = 0;
        KazanState.kabul = 0;
        KazanState.red = 0;
        KazanState.isSayisi = 0;
        KazanState.hata = 0;
        KazanState.baslangicMs = System.currentTimeMillis();
        KazanState.logTemizle();
        if (!ref.isEmpty()) {
            KazanState.referralKod = ref;
        }

        // 5 saniye içinde startForeground çağrılmalı.
        startForeground(BILDIRIM_ID, bildirim("Başlatılıyor…"));
        uyanikAl();

        final String fAdres = adres;
        final String fWorker = worker;
        final String fRef = KazanState.referralKod;
        new Thread(() -> calistir(fAdres, fWorker, fRef), "kazan-maden").start();
        return START_NOT_STICKY;
    }

    private void calistir(String adres, String worker, String ref) {
        try {
            KazanState.asama = "Config yazılıyor…";
            File cfg = new File(getFilesDir(), "config.json");
            configYaz(cfg, adres, worker, ref);

            List<File> adaylar = binaryAdaylari();
            if (adaylar.isEmpty()) {
                bitir("XM-Rig binary bulunamadı (libxmrig.so yok)");
                return;
            }

            KazanState.asama = "Havuza bağlanıyor… " + HAVUZ;
            IOException sonHata = null;
            for (File bin : adaylar) {
                try {
                    KazanState.logEkle("$ " + bin.getAbsolutePath() + " -c " + cfg.getAbsolutePath());
                    ProcessBuilder pb = new ProcessBuilder(bin.getAbsolutePath(), "-c", cfg.getAbsolutePath());
                    pb.redirectErrorStream(true);
                    pb.environment().put("HOME", getFilesDir().getAbsolutePath());
                    surec = pb.start();
                    sonHata = null;
                    break;
                } catch (IOException e) {
                    sonHata = e;
                }
            }
            if (surec == null) {
                bitir("Çalıştırılamadı: " + (sonHata != null ? sonHata.getMessage() : "bilinmeyen"));
                return;
            }

            BufferedReader br = new BufferedReader(
                    new InputStreamReader(surec.getInputStream(), StandardCharsets.UTF_8));
            String satir;
            while (!dur && (satir = br.readLine()) != null) {
                String temiz = ANSI.matcher(satir).replaceAll("");
                KazanState.logEkle(temiz);
                satirCoz(temiz);
                bildirimGerekirse();
            }
            try {
                br.close();
            } catch (IOException ignored) {
            }

            int kod;
            try {
                kod = surec.waitFor();
            } catch (InterruptedException ie) {
                kod = -1;
            }
            bitir(dur ? "Durduruldu" : ("xmrig kapandı (kod " + kod + ")"));
        } catch (Exception e) {
            bitir("Hata: " + e.getClass().getSimpleName() + ": " + e.getMessage());
        }
    }

    /** xmrig stdout çözümü — PC'deki HIZ/KABUL/JOB/HATA mantığının telefondaki karşılığı. */
    private void satirCoz(String s) {
        Matcher mh = HIZ_SATIR.matcher(s);
        if (mh.find()) {
            String v = mh.group(1);
            if (!"n/a".equals(v)) {
                try {
                    double carpan = 1.0;
                    String birim = mh.group(2);
                    if ("KH/s".equals(birim)) {
                        carpan = 1e3;
                    } else if ("MH/s".equals(birim)) {
                        carpan = 1e6;
                    } else if ("GH/s".equals(birim)) {
                        carpan = 1e9;
                    }
                    KazanState.hizHs = Double.parseDouble(v) * carpan;
                    KazanState.asama = "Madencilik sürüyor";
                } catch (NumberFormatException ignored) {
                }
            }
            return;
        }

        Matcher mp = HIZ_PARANTEZ.matcher(s);
        if (mp.find()) {
            try {
                KazanState.hizHs = Double.parseDouble(mp.group(1));
                KazanState.asama = "Madencilik sürüyor";
            } catch (NumberFormatException ignored) {
            }
        }

        Matcher mk = KABUL_SATIR.matcher(s);
        if (mk.find()) {
            try {
                KazanState.kabul = Integer.parseInt(mk.group(1));
                KazanState.red = Integer.parseInt(mk.group(2));
            } catch (NumberFormatException ignored) {
            }
        }

        if (s.contains("new job from")) {
            KazanState.isSayisi++;
            if (KazanState.isSayisi == 1) {
                KazanState.asama = "Madencilik sürüyor";
            }
        }

        if (HATA_SATIR.matcher(s).find()) {
            KazanState.hata++;
        }
    }

    /**
     * PC config_yaz ile birebir aynı anahtarlar; farklar:
     * colors=false (satır çözümü kolay olsun), tls=false (derleme TLS'siz),
     * port 443 → 3333 (TCP), log-file uygulama dizininde.
     */
    private void configYaz(File f, String adres, String worker, String ref) throws Exception {
        String kod = (ref != null && !ref.isEmpty()) ? ("#" + ref) : "";
        String kullanici = "BONK:" + adres + "." + worker + kod;

        JSONObject c = new JSONObject();
        c.put("autosave", true);
        c.put("background", false);
        c.put("colors", false);
        c.put("title", "Kazan - BONK Madencilik");

        JSONObject rx = new JSONObject();
        rx.put("init", -1);
        rx.put("mode", "auto");
        c.put("randomx", rx);

        JSONObject cpu = new JSONObject();
        cpu.put("enabled", true);
        cpu.put("huge-pages-jit", true);
        cpu.put("argon2-impl", JSONObject.NULL);
        cpu.put("priority", 3);
        c.put("cpu", cpu);

        c.put("log-file", new File(getFilesDir(), "madencilik.log").getAbsolutePath());

        JSONObject havuz = new JSONObject();
        havuz.put("url", HAVUZ);
        havuz.put("user", kullanici);
        havuz.put("pass", "x");
        havuz.put("keepalive", true);
        havuz.put("tls", false);
        JSONArray havuzlar = new JSONArray();
        havuzlar.put(havuz);
        c.put("pools", havuzlar);

        c.put("retries", 5);
        c.put("retry-pause", 5);
        c.put("print-time", 60);
        c.put("health-print-time", 60);

        try (OutputStreamWriter w = new OutputStreamWriter(
                new FileOutputStream(f), StandardCharsets.UTF_8)) {
            w.write(c.toString(2));
        }
    }

    /**
     * Aday yollar: önce cihaz veri dizinindeki kopya (targetSdk 28 ile
     * çalıştırma izni var — Termux yöntemi), sonra nativeLibraryDir'deki
     * çıkarılmış libxmrig.so. İlk başarılı start kazanır.
     */
    private List<File> binaryAdaylari() {
        List<File> liste = new ArrayList<>();
        try {
            File kaynak = new File(getApplicationInfo().nativeLibraryDir, "libxmrig.so");
            if (kaynak.exists()) {
                File kopya = new File(getFilesDir(), "xmrig");
                if (!kopya.exists() || kopya.length() != kaynak.length()) {
                    kopyala(kaynak, kopya);
                }
                kopya.setExecutable(true, false);
                if (kopya.canExecute()) {
                    liste.add(kopya);
                }
                if (kaynak.canExecute()) {
                    liste.add(kaynak);
                }
            }
        } catch (Exception ignored) {
        }
        return liste;
    }

    private static void kopyala(File a, File b) throws IOException {
        try (FileInputStream g = new FileInputStream(a);
             FileOutputStream c = new FileOutputStream(b)) {
            byte[] tampon = new byte[64 * 1024];
            int n;
            while ((n = g.read(tampon)) > 0) {
                c.write(tampon, 0, n);
            }
        }
    }

    private void bitir(String mesaj) {
        if (!temizlendi.compareAndSet(false, true)) {
            return;
        }
        dur = true;
        KazanState.calisiyor = false;
        KazanState.asama = mesaj;
        KazanState.logEkle("--- " + mesaj + " ---");

        Process p = surec;
        if (p != null) {
            try {
                p.destroy();
            } catch (Exception ignored) {
            }
        }
        uyanikBirak();
        try {
            stopForeground(true);
        } catch (Exception ignored) {
        }
        stopSelf();
    }

    @Override
    public void onDestroy() {
        dur = true;
        Process p = surec;
        if (p != null) {
            try {
                p.destroy();
            } catch (Exception ignored) {
            }
        }
        bitir("Durduruldu");
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    // ---------------- bildirim ----------------

    private void kanalKur() {
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        if (nm != null && nm.getNotificationChannel(KANAL) == null) {
            NotificationChannel kanal = new NotificationChannel(
                    KANAL, "Kazan madencilik", NotificationManager.IMPORTANCE_LOW);
            kanal.setDescription("Madencilik durumu: hız, kabul, job");
            nm.createNotificationChannel(kanal);
        }
    }

    private Notification bildirim(String metin) {
        return new Notification.Builder(this, KANAL)
                .setContentTitle("Kazan · BONK madenciliği")
                .setContentText(metin)
                .setSmallIcon(R.drawable.ic_kazan)
                .setOngoing(true)
                .build();
    }

    private void bildirimGerekirse() {
        long simdi = System.currentTimeMillis();
        if (simdi - sonBildirimMs < 15000) {
            return;
        }
        sonBildirimMs = simdi;
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        if (nm == null) {
            return;
        }
        String hiz = KazanState.hizHs > 0
                ? String.format(Locale.US, "%.1f H/s", KazanState.hizHs)
                : "…";
        String metin = hiz + " · kabul " + KazanState.kabul
                + " (red " + KazanState.red + ") · job " + KazanState.isSayisi;
        nm.notify(BILDIRIM_ID, bildirim(metin));
    }

    // ---------------- uyanıklık ----------------

    private void uyanikAl() {
        try {
            PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
            if (pm != null) {
                uyanik = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "kazan:maden");
                uyanik.acquire();
            }
        } catch (Exception ignored) {
        }
    }

    private void uyanikBirak() {
        try {
            if (uyanik != null && uyanik.isHeld()) {
                uyanik.release();
            }
        } catch (Exception ignored) {
        }
    }
}
