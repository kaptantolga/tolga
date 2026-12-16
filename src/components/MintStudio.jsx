import { useState } from 'react';
import {
  UploadCloud,
  Sparkles,
  CheckCircle2,
  Layers,
  BadgeCheck,
  Image as ImageIcon,
} from 'lucide-react';
import { estimateTry, formatCrypto, resolveAssetUrl, shortenAddress } from '../lib/web3.js';

const PRESET_ARTWORKS = [
  { label: 'Obsidyen Heykel', url: '/images/nft-troia-relic.jpg' },
  { label: 'Karaköy Siber Göçebe', url: '/images/nft-neon-samurai.jpg' },
  { label: '4K Yayın İntro Paketi', url: '/images/nft-intro-pack.jpg' },
  { label: 'Sıvı Krom Torus', url: '/images/nft-chrome-fluid.jpg' },
];

export default function MintStudio({
  wallet,
  settings,
  onUploadFile,
  onCreateListing,
  onSuccessNavigate,
}) {
  const [title, setTitle] = useState('');
  const [collectionName, setCollectionName] = useState('Kaptan Genesis Koleksiyonu');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('3D & Dijital Sanat');
  const [chain, setChain] = useState(settings.default_chain || 'Polygon');
  const [currency, setCurrency] = useState('USDT');
  const [priceCrypto, setPriceCrypto] = useState('45');
  const [saleType, setSaleType] = useState('hybrid');
  const [royaltyPercent, setRoyaltyPercent] = useState('10');
  const [deliverableNote, setDeliverableNote] = useState(
    'Yüksek çözünürlüklü orijinal kaynak dosya + ticari kullanım lisansı',
  );
  const [cardUrl, setCardUrl] = useState('https://shopier.com');
  const [creatorName, setCreatorName] = useState('KaptanTolga');
  const [traitKey, setTraitKey] = useState('Baskı Tipi');
  const [traitVal, setTraitVal] = useState('1 / 1 Özel Üretim');
  const [imageUrl, setImageUrl] = useState('/images/nft-troia-relic.jpg');

  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);

  const numericPrice = Number(priceCrypto || 0);
  const feePct = Number(settings.platform_fee_percent || 3.5);
  const netCreatorReceive = Math.max(numericPrice - (numericPrice * feePct) / 100, 0);

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setStatusMsg(null);
    try {
      const publicUrl = await onUploadFile(file);
      setImageUrl(publicUrl);
      setStatusMsg({
        type: 'success',
        text: 'Görsel başarıyla Supabase "nft-media" deposuna yüklendi!',
      });
    } catch (err) {
      setStatusMsg({
        type: 'error',
        text: err?.message || 'Görsel yüklenirken hata oluştu.',
      });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || numericPrice <= 0) return;

    setSubmitting(true);
    setStatusMsg(null);
    const activeWallet =
      wallet?.address || settings.commission_wallet || '0x71C95911E9a5D330f4D621842EC243EE1343292e';

    const payload = {
      token_id: `#${Math.floor(1000 + Math.random() * 9000)}`,
      title: title.trim(),
      collection_name: collectionName.trim() || 'Özel Koleksiyon',
      description:
        description.trim() ||
        'Doğrulanmış dijital eser ve kilitli yüksek çözünürlüklü kaynak paketi.',
      image_url: imageUrl,
      category,
      chain,
      currency,
      price_crypto: numericPrice,
      sale_type: saleType,
      card_checkout_url: saleType === 'hybrid' ? cardUrl.trim() || null : null,
      deliverable_note: deliverableNote.trim(),
      creator_name: creatorName.trim() || 'Sanatçı',
      creator_wallet: activeWallet,
      owner_wallet: activeWallet,
      royalty_percent: Number(royaltyPercent || 10),
      likes_count: 1,
      is_verified: true,
      is_sold: false,
      traits:
        traitKey.trim() && traitVal.trim()
          ? [
              { trait_type: traitKey.trim(), value: traitVal.trim() },
              { trait_type: 'Blokzincir', value: chain },
            ]
          : [{ trait_type: 'Blokzincir', value: chain }],
    };

    try {
      const created = await onCreateListing(payload);
      setStatusMsg({
        type: 'success',
        text: `"${created.title}" Supabase veritabanına kaydedildi ve vitrine çıktı!`,
      });
      setTimeout(() => {
        onSuccessNavigate(created);
      }, 900);
    } catch (err) {
      setStatusMsg({
        type: 'error',
        text: err?.message || 'İlan kaydedilemedi.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#E2FF32]">
          Gas Ücretsiz Lazy Minting Stüdyosu
        </span>
        <h2 className="font-display mt-1 text-2xl font-bold text-white sm:text-3xl">
          Yeni NFT veya Dijital Eser Vitrine Koy
        </h2>
        <p className="mt-1 text-xs text-slate-400 sm:text-sm">
          Görselin doğrudan kendi Supabase medya depona (`nft-media`) yüklenir, ilan verisi anında
          PostgreSQL tablosuna yazılır. Satılana kadar 0 TL / 0 Gas ödersin.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Sol Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-3xl border border-[#222B3E] bg-[#121620] p-5 sm:p-7 lg:col-span-7"
        >
          {/* Görsel Yükleme */}
          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-200">
              1. Eser Görseli Yükle (PNG, JPG, WEBP, GIF)
            </label>
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#2C3750] bg-[#0B0D12] px-4 py-6 text-center transition hover:border-[#E2FF32]">
              <UploadCloud className="h-7 w-7 text-[#E2FF32]" />
              <span className="mt-2 text-xs font-semibold text-white">
                {uploading
                  ? 'Supabase Storage’a yükleniyor...'
                  : 'Bilgisayarından / Telefonundan Dosya Seç'}
              </span>
              <span className="mt-1 text-[11px] text-slate-400">
                veya aşağıdaki hazır test görsellerinden birini seç
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
              />
            </label>

            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1 text-[11px] text-slate-400">
                <ImageIcon className="h-3.5 w-3.5" />
                Hızlı Örnek:
              </span>
              {PRESET_ARTWORKS.map((art) => (
                <button
                  key={art.url}
                  type="button"
                  onClick={() => setImageUrl(art.url)}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] transition ${
                    imageUrl === art.url
                      ? 'border-[#E2FF32] bg-[#E2FF32]/15 text-[#E2FF32]'
                      : 'border-[#242F46] bg-[#0B0D12] text-slate-300 hover:border-slate-500'
                  }`}
                >
                  {art.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-200">
                Eser Başlığı *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Örn: Çanakkale Siber Anıt #01"
                className="w-full rounded-xl border border-[#242F46] bg-[#0B0D12] px-3.5 py-2.5 text-xs text-white placeholder:text-slate-500 focus:border-[#E2FF32] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-200">
                Koleksiyon Adı
              </label>
              <input
                type="text"
                value={collectionName}
                onChange={(e) => setCollectionName(e.target.value)}
                className="w-full rounded-xl border border-[#242F46] bg-[#0B0D12] px-3.5 py-2.5 text-xs text-white focus:border-[#E2FF32] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-200">
              Eser Açıklaması &amp; Hikayesi
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Alıcının bu eseri aldığında neye sahip olacağını (ticari hak, 4K video, 3D model vb.) yaz..."
              className="w-full rounded-xl border border-[#242F46] bg-[#0B0D12] px-3.5 py-2.5 text-xs text-white placeholder:text-slate-500 focus:border-[#E2FF32] focus:outline-none"
            />
          </div>

          {/* Ağ, Kategori ve Satış Tipi */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-200">Kategori</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-[#242F46] bg-[#0B0D12] px-3 py-2.5 text-xs text-white focus:border-[#E2FF32] focus:outline-none"
              >
                <option value="3D & Dijital Sanat">3D &amp; Dijital Sanat</option>
                <option value="Video & İntro Paketi">Video &amp; İntro Paketi</option>
                <option value="Oyun & Karakter">Oyun &amp; Karakter</option>
                <option value="AI & Prompt Paketi">AI &amp; Prompt Paketi</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-200">
                Blokzincir Ağı
              </label>
              <select
                value={chain}
                onChange={(e) => setChain(e.target.value)}
                className="w-full rounded-xl border border-[#242F46] bg-[#0B0D12] px-3 py-2.5 text-xs text-white focus:border-[#E2FF32] focus:outline-none"
              >
                <option value="Polygon">Polygon (~0,002$ Gas)</option>
                <option value="Base">Base (~0,004$ Gas)</option>
                <option value="Ethereum">Ethereum Mainnet</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-200">
                Satış Modeli
              </label>
              <select
                value={saleType}
                onChange={(e) => setSaleType(e.target.value)}
                className="w-full rounded-xl border border-[#242F46] bg-[#0B0D12] px-3 py-2.5 text-xs text-white focus:border-[#E2FF32] focus:outline-none"
              >
                <option value="hybrid">Hibrit (Kripto + Kart)</option>
                <option value="fixed">Sabit Kripto Fiyat</option>
                <option value="auction">Açık Artırma</option>
              </select>
            </div>
          </div>

          {/* Fiyat, Para Birimi ve Telif */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-200">Fiyat *</label>
              <input
                type="number"
                step="any"
                min="0.0001"
                required
                value={priceCrypto}
                onChange={(e) => setPriceCrypto(e.target.value)}
                className="font-mono-num w-full rounded-xl border border-[#242F46] bg-[#0B0D12] px-3.5 py-2.5 text-xs text-white focus:border-[#E2FF32] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-200">
                Para Birimi
              </label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full rounded-xl border border-[#242F46] bg-[#0B0D12] px-3 py-2.5 text-xs text-white focus:border-[#E2FF32] focus:outline-none"
              >
                <option value="USDT">USDT (Dolar Sabit)</option>
                <option value="ETH">ETH (Ethereum)</option>
                <option value="POL">POL (Polygon)</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-200">
                İkincil Satış Telifi (%)
              </label>
              <input
                type="number"
                min="0"
                max="20"
                step="0.5"
                value={royaltyPercent}
                onChange={(e) => setRoyaltyPercent(e.target.value)}
                className="font-mono-num w-full rounded-xl border border-[#242F46] bg-[#0B0D12] px-3.5 py-2.5 text-xs text-white focus:border-[#E2FF32] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-200">
                Üretici / Sanatçı Adı
              </label>
              <input
                type="text"
                value={creatorName}
                onChange={(e) => setCreatorName(e.target.value)}
                className="w-full rounded-xl border border-[#242F46] bg-[#0B0D12] px-3.5 py-2.5 text-xs text-white focus:border-[#E2FF32] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-200">
                Alıcıya Teslim Edilecek Dosya Notu
              </label>
              <input
                type="text"
                value={deliverableNote}
                onChange={(e) => setDeliverableNote(e.target.value)}
                className="w-full rounded-xl border border-[#242F46] bg-[#0B0D12] px-3.5 py-2.5 text-xs text-white focus:border-[#E2FF32] focus:outline-none"
              />
            </div>
          </div>

          {saleType === 'hybrid' && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-emerald-300">
                Kredi Kartı / Shopier Hızlı Ödeme Linki (İsteğe Bağlı)
              </label>
              <input
                type="url"
                value={cardUrl}
                onChange={(e) => setCardUrl(e.target.value)}
                placeholder="https://shopier.com/..."
                className="w-full rounded-xl border border-emerald-500/30 bg-[#0B0D12] px-3.5 py-2.5 text-xs text-white focus:border-emerald-400 focus:outline-none"
              />
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-200">
                Nitelik Başlığı (Trait)
              </label>
              <input
                type="text"
                value={traitKey}
                onChange={(e) => setTraitKey(e.target.value)}
                className="w-full rounded-xl border border-[#242F46] bg-[#0B0D12] px-3.5 py-2.5 text-xs text-white focus:border-[#E2FF32] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-200">
                Nitelik Değeri
              </label>
              <input
                type="text"
                value={traitVal}
                onChange={(e) => setTraitVal(e.target.value)}
                className="w-full rounded-xl border border-[#242F46] bg-[#0B0D12] px-3.5 py-2.5 text-xs text-white focus:border-[#E2FF32] focus:outline-none"
              />
            </div>
          </div>

          {statusMsg && (
            <div
              className={`rounded-2xl border p-3.5 text-xs ${
                statusMsg.type === 'success'
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                  : 'border-rose-500/40 bg-rose-500/10 text-rose-200'
              }`}
            >
              <p className="flex items-center gap-1.5 font-semibold">
                <CheckCircle2 className="h-4 w-4" />
                <span>{statusMsg.text}</span>
              </p>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || uploading}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#E2FF32] py-3.5 text-sm font-bold text-[#0B0D12] shadow-[0_0_24px_rgba(226,255,50,0.25)] transition hover:bg-[#ebff66] disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4" />
            <span>
              {submitting
                ? 'Supabase Veritabanına Yazılıyor...'
                : 'Ücretsiz Lazy Mint ile Vitrine Çıkar'}
            </span>
          </button>
        </form>

        {/* Sağ Canlı Rarible Kart Önizlemesi */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Canlı Vitrin Kartı Önizlemesi
            </p>
            <div className="overflow-hidden rounded-3xl border border-[#263148] bg-[#121620] p-4 shadow-xl">
              <div className="relative aspect-square overflow-hidden rounded-2xl bg-[#0B0D12]">
                <img
                  src={resolveAssetUrl(imageUrl)}
                  alt="Önizleme"
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-[#0B0D12]/85 px-2.5 py-1 text-[11px] font-semibold text-white">
                  <Layers className="h-3 w-3 text-[#E2FF32]" />
                  {chain}
                </span>
              </div>

              <div className="mt-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="flex items-center gap-1">
                    {collectionName || 'Koleksiyon'}
                    <BadgeCheck className="h-3.5 w-3.5 text-[#E2FF32]" />
                  </span>
                  <span className="font-mono-num">{category}</span>
                </div>

                <h3 className="font-display text-lg font-bold text-white">
                  {title || 'Eser Başlığı Burada Görünecek'}
                </h3>

                <div className="rounded-2xl border border-[#1E2638] bg-[#0B0D12] p-3 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Satış Fiyatı</span>
                    <span className="font-mono-num font-bold text-white">
                      {formatCrypto(numericPrice, currency)} (≈{' '}
                      {estimateTry(numericPrice, currency)} TL)
                    </span>
                  </div>
                  <div className="mt-1.5 flex justify-between border-t border-[#1A2131] pt-1.5">
                    <span className="text-slate-400">
                      Platform Kesintisi (%{feePct}) Sonrası Net:
                    </span>
                    <span className="font-mono-num font-semibold text-emerald-400">
                      {formatCrypto(netCreatorReceive, currency)}
                    </span>
                  </div>
                  <div className="mt-1 flex justify-between text-[11px] text-slate-500">
                    <span>Bağlı Satıcı Cüzdanı:</span>
                    <span className="font-mono-num">
                      {shortenAddress(wallet?.address || settings.commission_wallet)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
