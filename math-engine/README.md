# Klasik Matematik Çözücü — ilk prototip

Yapay zekâ veya dış kütüphane kullanmadan çalışan, tek değişkenli birinci derece denklem çözücüsü. Denklem metnini kendi tokenizer'ı ve recursive-descent parser'ı ile okur; ifadeleri `a*x + b` biçiminde temsil eder ve cebirsel işlemleri bu temsil üzerinde uygular.

## Desteklenenler

- `2x + 3 = 11` ve `3(x - 2) = x + 4` gibi doğrusal denklemler
- `+`, `-`, `*`, `/`, parantez, ondalık sayılar, tek harfli değişken
- `2x` ve `3(x + 1)` biçiminde örtük çarpım
- Tek çözüm, çözümsüz eşitlik ve sonsuz çözüm durumları
- Çözümün anlaşılır ara adımları

## Arayüz ve çalıştırma

Projenin kök dizininde `npm run dev` komutunu çalıştır ve tarayıcıda `/math-engine/` yolunu aç. Denklem kutusuna yazabilir, örnekleri tıklayabilir veya Enter'a basabilirsin. Arayüz çözüm adımlarını ve sonucu denklemde yerine koyarak yaptığı kontrolü gösterir. Hesaplama tarayıcıda yapılır; denklemler sunucuya gönderilmez.

Node.js 18 veya üzeriyle komut satırından da çalıştırılabilir:

```bash
node math-engine/solver.js "2x + 3 = 11"
node --test math-engine/solver.test.js
```

Bu, genel amaçlı bir matematik sistemi değildir. İlk sürüm bilerek yalnızca doğrusal denklemlerle sınırlıdır; `x*x` gibi doğrusal olmayan ifadeleri sessizce yanlış çözmek yerine açık hata verir. Sonraki adımda kesirleri kayan noktalı sayılar yerine tam/doğru rasyonel sayılarla temsil etmek ve her sonucu yerine koyarak doğrulamak iyi olur.
