# İlkel Matematik Motoru — Python masaüstü sürümü

Yapay zekâ ve ağ bağlantısı kullanmayan, tek değişkenli birinci derece denklemleri çözen masaüstü uygulaması. Çözümleyici Python'ın kendi koduyla yazılmıştır; `eval()` veya çalışma zamanı kütüphanesi kullanmaz. Arayüz Tkinter ile yapılmıştır.

## Windows'ta EXE oluşturma

1. Bu klasörü Windows bilgisayarına al.
2. Python 3.10 veya üzerini kur; kurulum sırasında **Add Python to PATH** seçeneğini işaretle.
3. `build_exe.bat` dosyasına çift tıkla.
4. Oluşan tek dosyalık uygulama: `dist\\IlkelMatematik.exe`

PyInstaller yalnızca EXE oluşturma aracıdır. EXE'yi çalıştıran kişinin ayrıca Python kurması gerekmez. Uygulama ve çözücü internete bağlanmaz.

## Python ile doğrudan çalıştırma

```bash
python main.py
```

Windows'ta alternatif olarak `run.bat` dosyasına çift tıklayabilirsin.

## Testler

```bash
python -m unittest -v
```

## Sınırlar

İlk sürüm `2x + 3 = 11`, `3(x - 2) = x + 4` gibi doğrusal denklemleri, parantezleri ve örtük çarpımı çözer. İkinci dereceden ifadeleri ve birden fazla değişkeni desteklemez; kapsam dışı bir girdiyi açık hata olarak bildirir. Çözümü denklemde yerine koyup doğrular.

> Bu çalışma ortamı Linux ve Windows EXE'sini burada yerel olarak derleyemez. `build_exe.bat`, Windows üzerinde çift tıklamayla EXE üretmek için hazırlandı.
