package com.kaptantolga.kazan;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.List;

/**
 * Servis ile arayüz arasındaki ortak durum (aynı süreç, statik alanlar).
 * Alanlar volatile — okuma UI iş parçacığında, yazma madencilik iş parçacığında.
 */
public final class KazanState {

    public static volatile boolean calisiyor = false;
    public static volatile String asama = "Hazır";
    public static volatile double hizHs = 0.0;      // H/s (0 = henüz yok)
    public static volatile int kabul = 0;           // accepted
    public static volatile int red = 0;             // rejected
    public static volatile int isSayisi = 0;        // new job sayısı
    public static volatile int hata = 0;
    public static volatile String referralKod = "";
    public static volatile long baslangicMs = 0;

    private static final ArrayDeque<String> gunluk = new ArrayDeque<>();
    private static final int GUNLUK_MAX = 400;

    private KazanState() {
    }

    public static synchronized void logEkle(String satir) {
        if (gunluk.size() >= GUNLUK_MAX) {
            gunluk.removeFirst();
        }
        gunluk.addLast(satir);
    }

    public static synchronized List<String> logKopya() {
        return new ArrayList<>(gunluk);
    }

    public static synchronized void logTemizle() {
        gunluk.clear();
    }
}
