# TroiaMint — Supabase & Web3 Hibrit NFT Pazaryeri

🌐 **Canlı Site Bağlantısı:** [https://kaptantolga.github.io/tolga/](https://kaptantolga.github.io/tolga/)

**TroiaMint**, klasik WordPress/MySQL sunucu masraflarına ihtiyaç duymadan **Supabase PostgreSQL 17 + Supabase Storage + Realtime** üzerinde çalışan, **Rarible** tasarım diline sahip modern bir Web3 NFT ve dijital eser pazaryeridir.

## Öne Çıkan Özellikler
- **Gerçek Supabase Veritabanı Entegrasyonu (`ejsfeqjdkhsffxumjmcu`):**
  - `marketplace_items`: Tüm NFT ve dijital eser ilanları, özellikler (traits) ve sahiplik verisi
  - `marketplace_bids`: Canlı açık artırma teklifleri
  - `marketplace_sales`: Gerçekleşen satışlar ve otomatik komisyon muhasebe defteri
  - `marketplace_settings`: Pazaryeri marka adı, komisyon yüzdesi ve komisyon cüzdan adresi
  - `storage / nft-media`: Eser görselleri için bulut medya deposu
- **Hibrit Satış & Otomatik Komisyon:**
  - **MetaMask / Rabby Web3 Cüzdanı** ile Polygon, Base ve Ethereum ağlarında düşük gas ücretli alım-satım
  - Cüzdanı olmayan alıcılar için **Kredi Kartı / Shopier** hızlı ödeme akışı
  - Her satışta ayarladığınız `%` komisyonu otomatik hesaplayan yönetim paneli ve Solidity akıllı kontratı (`contracts/TroiaNFTMarketplace.sol`)

## Geliştirme ve Derleme
```bash
npm install
npm run dev
npm run build
```

*(Not: Daha önce hazırlanan Türkiye Yasal Salep Yetiştiriciliği rehberi dosyaları korunarak `archive/salep-rehberi/` dizinine arşivlenmiştir.)*
