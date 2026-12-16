package com.kaptantolga.kazan;

import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.math.BigDecimal;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Locale;

/**
 * unMineable v4 genel API — PC'deki bakiye_cek / referral_cek ile aynı uçlar.
 * Kayıt/anahtar gerekmez.
 */
public final class UnmineableApi {

    private UnmineableApi() {
    }

    private static JSONObject getJson(String adres, int zamanAsimiSn) throws Exception {
        HttpURLConnection bag = (HttpURLConnection) new URL(adres).openConnection();
        bag.setConnectTimeout(zamanAsimiSn * 1000);
        bag.setReadTimeout(zamanAsimiSn * 1000);
        bag.setRequestProperty("User-Agent", "KazanMadencilik/1.0");
        try {
            InputStream girdi = bag.getInputStream();
            BufferedReader br = new BufferedReader(new InputStreamReader(girdi, StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder();
            String satir;
            while ((satir = br.readLine()) != null) {
                sb.append(satir);
            }
            br.close();
            return new JSONObject(sb.toString());
        } finally {
            bag.disconnect();
        }
    }

    /**
     * Bakiye metni: bakiye + ödeme eşiği + ödenen toplam + havuz ücreti.
     * PC bakiye_yorumla() ile aynı alanları kullanır.
     */
    public static String bakiyeMetni(String adres) throws Exception {
        JSONObject veri = getJson("https://api.unmineable.com/v4/address/" + adres + "?coin=BONK", 15);

        JSONObject istat = null;
        String uuid = veri.optString("uuid", "");
        if (!uuid.isEmpty()) {
            try {
                istat = getJson("https://api.unmineable.com/v4/account/" + uuid + "/stats", 15);
            } catch (Exception ignored) {
                istat = null; // istatistik opsiyonel; bakiye yine gelir
            }
        }

        double bakiye = veri.optDouble("balance", 0);
        double esik = (veri.has("payment_threshold") && !veri.isNull("payment_threshold"))
                ? veri.optDouble("payment_threshold", 15000)
                : 15000;
        double ucret = veri.optDouble("mining_fee", 1);
        double odenen = (istat != null) ? istat.optDouble("paid", 0) : 0;

        boolean odemeHatasi = false;
        JSONObject bayrak = veri.optJSONObject("err_flags");
        if (bayrak != null) {
            odemeHatasi = bayrak.optBoolean("payment_error", false);
        }

        StringBuilder sb = new StringBuilder();
        sb.append(String.format(Locale.US, "Bakiye: %s BONK", sayi(bakiye)));
        sb.append(String.format(Locale.US, " · Eşik: %s", sayi(esik)));
        sb.append(String.format(Locale.US, " · Ödenen: %s", sayi(odenen)));
        sb.append(String.format(Locale.US, " · Ücret: %%%s", sayi(ucret)));
        if (odemeHatasi) {
            sb.append(" · ÖDEME HATASI");
        }
        return sb.toString();
    }

    /**
     * Geliştirici adresinin referral kodu (havuz payı %1 → %0,75).
     * İki adım: adres → uuid → /referrals. Hata/erişilemezse "" döner.
     */
    public static String referralCek(String adres) {
        try {
            JSONObject veri = getJson("https://api.unmineable.com/v4/address/" + adres + "?coin=BONK", 8);
            String uuid = veri.optString("uuid", "");
            if (uuid.isEmpty()) {
                return "";
            }
            JSONObject yanit = getJson("https://api.unmineable.com/v4/account/" + uuid + "/referrals", 8);
            String kod = "";
            JSONObject data = yanit.optJSONObject("data");
            if (data != null) {
                kod = data.optString("code", "");
            }
            if (kod.isEmpty()) {
                kod = yanit.optString("code", "");
            }
            kod = kod.trim();
            return (kod.length() > 0 && kod.length() <= 64) ? kod : "";
        } catch (Exception e) {
            return "";
        }
    }

    /** 15000 → "15000", 0.75 → "0.75", 4741.14862 → "4741.14862". */
    private static String sayi(double v) {
        if (Double.isNaN(v) || Double.isInfinite(v)) {
            return "0";
        }
        BigDecimal bd = BigDecimal.valueOf(v).stripTrailingZeros();
        if (bd.scale() <= 0) {
            return bd.toBigInteger().toString();
        }
        return bd.toPlainString();
    }
}
