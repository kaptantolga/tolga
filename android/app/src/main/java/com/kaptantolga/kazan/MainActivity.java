package com.kaptantolga.kazan;

import android.app.Activity;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.text.TextUtils;
import android.view.View;
import android.widget.Button;
import android.widget.EditText;
import android.widget.ScrollView;
import android.widget.TextView;

import java.util.List;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Kazan telefon arayüzü: cüzdan/worker girişi, başlat/durdur,
 * canlı hız/kabul/job/hata, unMineable bakiyesi, xmrig günlüğü.
 */
public class MainActivity extends Activity {

    /** PC kazan.py ile aynı — referral kodu bu adresten çekilir. */
    public static final String GELISTIRICI_BONK = "53wnrXjAjUcEYLLKCGZZcxfgr8pT3yKUvEe2jBjgcDnN";
    private static final String AYAR = "kazan";
    private static final String SOL_ALFABE = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";

    private EditText adresEdit, workerEdit;
    private Button baslatBtn;
    private TextView durumTxt, hizTxt, kabulTxt, oturumTxt, bakiyeTxt, refTxt, gunlukTxt;
    private ScrollView gunlukSar;

    private final Handler ana = new Handler(Looper.getMainLooper());
    private final ExecutorService havuz = Executors.newSingleThreadExecutor();
    private boolean gorunur = false;
    private String bakiyeMetin = "Bakiye: —";

    private final Runnable anlik = new Runnable() {
        @Override
        public void run() {
            ekraniYenile();
            ana.postDelayed(this, 1000);
        }
    };

    private final Runnable bakiyeDongu = new Runnable() {
        @Override
        public void run() {
            if (!gorunur) {
                return;
            }
            bakiyeCekArka();
            ana.postDelayed(this, 60000);
        }
    };

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);

        adresEdit = findViewById(R.id.adresEdit);
        workerEdit = findViewById(R.id.workerEdit);
        baslatBtn = findViewById(R.id.baslatBtn);
        durumTxt = findViewById(R.id.durumTxt);
        hizTxt = findViewById(R.id.hizTxt);
        kabulTxt = findViewById(R.id.kabulTxt);
        oturumTxt = findViewById(R.id.oturumTxt);
        bakiyeTxt = findViewById(R.id.bakiyeTxt);
        refTxt = findViewById(R.id.refTxt);
        gunlukTxt = findViewById(R.id.gunlukTxt);
        gunlukSar = findViewById(R.id.gunlukSar);

        SharedPreferences ayar = getSharedPreferences(AYAR, MODE_PRIVATE);
        String adres = ayar.getString("adres", "");
        String worker = ayar.getString("worker", "");
        if (TextUtils.isEmpty(worker)) {
            worker = varsayilanWorker();
        }
        adresEdit.setText(adres);
        workerEdit.setText(worker);

        baslatBtn.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                if (KazanState.calisiyor) {
                    durdur();
                } else {
                    baslat();
                }
            }
        });

        refGetirArka();
        ekraniYenile();
    }

    @Override
    protected void onResume() {
        super.onResume();
        gorunur = true;
        ana.removeCallbacks(anlik);
        ana.post(anlik);
        ana.removeCallbacks(bakiyeDongu);
        ana.post(bakiyeDongu);
    }

    @Override
    protected void onPause() {
        super.onPause();
        gorunur = false;
        ana.removeCallbacks(anlik);
        ana.removeCallbacks(bakiyeDongu);
    }

    /** PC worker_adi() mantığı: "Kazan-" + temizlenmiş model adı (en fazla 14). */
    private String varsayilanWorker() {
        String model = (Build.MODEL != null) ? Build.MODEL : "Telefon";
        String temiz = model.replaceAll("[^A-Za-z0-9_-]", "");
        if (temiz.isEmpty()) {
            return "Kazan";
        }
        if (temiz.length() > 14) {
            temiz = temiz.substring(0, 14);
        }
        return "Kazan-" + temiz;
    }

    /** PC gecerli_solana(): base58 alfabesi, 32-44 karakter. */
    static boolean gecerliSol(String ad) {
        if (ad == null || ad.length() < 32 || ad.length() > 44) {
            return false;
        }
        for (int i = 0; i < ad.length(); i++) {
            if (SOL_ALFABE.indexOf(ad.charAt(i)) < 0) {
                return false;
            }
        }
        return true;
    }

    private void baslat() {
        final String adres = adresEdit.getText().toString().trim();
        String workerDuz = workerEdit.getText().toString().trim();

        if (!gecerliSol(adres)) {
            durumTxt.setText("Durum: Geçersiz cüzdan adresi — base58, 32-44 karakter");
            return;
        }
        if (TextUtils.isEmpty(workerDuz)) {
            workerDuz = varsayilanWorker();
            workerEdit.setText(workerDuz);
        }
        final String worker = workerDuz;

        getSharedPreferences(AYAR, MODE_PRIVATE).edit()
                .putString("adres", adres)
                .putString("worker", worker)
                .apply();

        // PC gibi başlamadan referral kodunu tazele (yoksa boş kalır).
        baslatBtn.setEnabled(false);
        durumTxt.setText("Durum: Referans kontrol ediliyor…");
        havuz.execute(new Runnable() {
            @Override
            public void run() {
                String ref = KazanState.referralKod;
                if (TextUtils.isEmpty(ref)) {
                    ref = UnmineableApi.referralCek(GELISTIRICI_BONK);
                    if (!TextUtils.isEmpty(ref)) {
                        KazanState.referralKod = ref;
                    }
                }
                final String fRef = ref;
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        baslatBtn.setEnabled(true);
                        servisiBaslat(adres, worker, fRef);
                    }
                });
            }
        });
    }

    private void servisiBaslat(String adres, String worker, String ref) {
        if (KazanState.calisiyor) {
            return;
        }
        Intent ni = new Intent(this, MinerService.class);
        ni.putExtra(MinerService.EXTRA_ADRES, adres);
        ni.putExtra(MinerService.EXTRA_WORKER, worker);
        ni.putExtra(MinerService.EXTRA_REF, ref == null ? "" : ref);
        startForegroundService(ni);
    }

    private void durdur() {
        stopService(new Intent(this, MinerService.class));
    }

    private void refGetirArka() {
        if (!TextUtils.isEmpty(KazanState.referralKod)) {
            return;
        }
        havuz.execute(new Runnable() {
            @Override
            public void run() {
                String kod = UnmineableApi.referralCek(GELISTIRICI_BONK);
                if (!TextUtils.isEmpty(kod)) {
                    KazanState.referralKod = kod;
                }
            }
        });
    }

    private void bakiyeCekArka() {
        final String adres = adresEdit.getText().toString().trim();
        if (!gecerliSol(adres)) {
            return;
        }
        havuz.execute(new Runnable() {
            @Override
            public void run() {
                String metin;
                try {
                    metin = UnmineableApi.bakiyeMetni(adres);
                } catch (Exception e) {
                    metin = "Bakiye: alınamadı (ağ hatası)";
                }
                final String fMetin = metin;
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        bakiyeMetin = fMetin;
                        bakiyeTxt.setText(fMetin);
                    }
                });
            }
        });
    }

    private void ekraniYenile() {
        boolean calisiyor = KazanState.calisiyor;
        baslatBtn.setText(calisiyor ? R.string.durdur : R.string.baslat);
        durumTxt.setText("Durum: " + KazanState.asama);

        double h = KazanState.hizHs;
        hizTxt.setText(h > 0
                ? String.format(Locale.US, "Hız: %.1f H/s", h)
                : getString(R.string.hiz_bos));

        kabulTxt.setText(String.format(Locale.US, "Kabul: %d · Red: %d · Job: %d · Hata: %d",
                KazanState.kabul, KazanState.red, KazanState.isSayisi, KazanState.hata));

        long sn = KazanState.baslangicMs > 0
                ? (System.currentTimeMillis() - KazanState.baslangicMs) / 1000
                : 0;
        oturumTxt.setText("Oturum: " + sureBicim(sn));

        bakiyeTxt.setText(bakiyeMetin);

        String ref = KazanState.referralKod;
        refTxt.setText(TextUtils.isEmpty(ref)
                ? getString(R.string.ref_bos)
                : "Referans: #" + ref);

        List<String> satirlar = KazanState.logKopya();
        if (satirlar.isEmpty()) {
            gunlukTxt.setText(R.string.gunluk_bos);
        } else {
            StringBuilder sb = new StringBuilder();
            for (String s : satirlar) {
                sb.append(s).append('\n');
            }
            gunlukTxt.setText(sb.toString());
            gunlukSar.post(new Runnable() {
                @Override
                public void run() {
                    gunlukSar.fullScroll(View.FOCUS_DOWN);
                }
            });
        }
    }

    private static String sureBicim(long sn) {
        long s = sn % 60;
        long d = (sn / 60) % 60;
        long sa = sn / 3600;
        return String.format(Locale.US, "%02d:%02d:%02d", sa, d, s);
    }
}
