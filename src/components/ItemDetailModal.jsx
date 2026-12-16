import { useState } from 'react';
import {
  X,
  BadgeCheck,
  Wallet,
  CreditCard,
  Gavel,
  Sparkles,
  CheckCircle2,
  Shield,
  Tag,
  Heart,
  ExternalLink,
} from 'lucide-react';
import {
  estimateTry,
  formatCrypto,
  resolveAssetUrl,
  shortenAddress,
  SUPPORTED_CHAINS,
} from '../lib/web3.js';

export default function ItemDetailModal({
  item,
  bids,
  settings,
  wallet,
  onClose,
  onBuyWithCrypto,
  onBuyWithCard,
  onPlaceBid,
  onLike,
}) {
  const [bidAmount, setBidAmount] = useState('');
  const [bidderName, setBidderName] = useState('');
  const [busyAction, setBusyAction] = useState(null);
  const [feedback, setFeedback] = useState(null);

  if (!item) return null;

  const itemBids = bids.filter((b) => b.item_id === item.id);
  const priceNum = Number(item.price_crypto || 0);
  const feePercent = Number(settings.platform_fee_percent || 3.5);
  const platformFee = (priceNum * feePercent) / 100;
  const sellerNet = Math.max(priceNum - platformFee, 0);
  const chainMeta = SUPPORTED_CHAINS[item.chain] || SUPPORTED_CHAINS.Polygon;

  const handleCryptoPurchase = async () => {
    setBusyAction('crypto');
    setFeedback(null);
    try {
      const res = await onBuyWithCrypto(item);
      setFeedback({
        type: 'success',
        title: 'Satın Alma & Komisyon Dağıtımı Tamamlandı!',
        detail: `İşlem Özeti: ${shortenAddress(res.tx_hash)} • Senin Komisyon Payın: ${formatCrypto(
          res.platform_fee_amount,
          item.currency,
        )}`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        title: 'İşlem İptal Edildi veya Tamamlanamadı',
        detail: err?.message || 'Lütfen cüzdan bağlantınızı kontrol edin.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleCardPurchase = async () => {
    setBusyAction('card');
    setFeedback(null);
    try {
      const res = await onBuyWithCard(item);
      setFeedback({
        type: 'success',
        title: 'Kart / Shopier Sipariş Kaydı Supabase’e İşlendi!',
        detail: `Sipariş No: ${res.tx_hash} • Platform Komisyonu: ${formatCrypto(
          res.platform_fee_amount,
          item.currency,
        )}`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        title: 'Sipariş Hatası',
        detail: err?.message || 'Lütfen tekrar deneyin.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleSubmitBid = async (e) => {
    e.preventDefault();
    const numericBid = Number(bidAmount);
    if (!numericBid || numericBid <= 0) return;

    setBusyAction('bid');
    setFeedback(null);
    try {
      await onPlaceBid({
        item,
        amount: numericBid,
        bidderName: bidderName.trim() || (wallet ? shortenAddress(wallet.address) : 'Koleksiyoner'),
      });
      setBidAmount('');
      setFeedback({
        type: 'success',
        title: 'Teklifin Canlı Olarak Supabase Veritabanına Kaydedildi!',
        detail: `${formatCrypto(numericBid, item.currency)} tutarındaki teklifin listeye eklendi.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        title: 'Teklif Gönderilemedi',
        detail: err?.message || 'Bağlantıyı kontrol edin.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-md sm:p-6">
      <div className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-[#263148] bg-[#111520] shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="sticky right-4 top-4 z-10 float-right m-4 flex h-9 w-9 items-center justify-center rounded-full border border-[#28334A] bg-[#161C2A] text-slate-300 transition hover:border-[#E2FF32] hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="grid gap-6 p-5 sm:p-7 md:grid-cols-12">
          {/* Sol Görsel & Özellikler */}
          <div className="space-y-4 md:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-[#222B3E] bg-[#0B0D12]">
              <img
                src={resolveAssetUrl(item.image_url)}
                alt={item.title}
                className="aspect-square w-full object-cover"
              />
            </div>

            <div className="flex items-center justify-between rounded-2xl border border-[#1E2638] bg-[#0B0D12] px-3.5 py-2.5 text-xs">
              <span className={`rounded-lg border px-2 py-0.5 font-medium ${chainMeta.badgeClass}`}>
                {item.chain} ({chainMeta.gasLabel})
              </span>
              <button
                type="button"
                onClick={() => onLike(item)}
                className="flex items-center gap-1.5 text-slate-300 transition hover:text-rose-400"
              >
                <Heart className="h-4 w-4 text-rose-400" />
                <span className="font-mono-num">{item.likes_count || 0} Beğeni</span>
              </button>
            </div>

            {/* Teslim Edilecek Dijital Paket */}
            {item.deliverable_note && (
              <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-3.5">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Alıcıya Açılacak Kilitli İçerik (Unlockable)</span>
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">
                  {item.deliverable_note}
                </p>
              </div>
            )}

            {/* Özellikler (Traits) */}
            {Array.isArray(item.traits) && item.traits.length > 0 && (
              <div>
                <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <Tag className="h-3.5 w-3.5" />
                  <span>Eser Nitelikleri (Traits)</span>
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {item.traits.map((t, idx) => (
                    <div
                      key={`${t.trait_type}-${idx}`}
                      className="rounded-xl border border-[#1E2638] bg-[#0B0D12] p-2.5"
                    >
                      <p className="text-[10px] uppercase text-slate-500">{t.trait_type}</p>
                      <p className="mt-0.5 truncate text-xs font-semibold text-slate-100">
                        {t.value}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sağ Satın Alma, Komisyon Dağılımı ve Teklifler */}
          <div className="space-y-5 md:col-span-7">
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span>{item.collection_name}</span>
                <BadgeCheck className="h-4 w-4 text-[#E2FF32]" />
                <span className="font-mono-num text-slate-500">{item.token_id}</span>
              </div>
              <h2 className="font-display mt-1 text-2xl font-bold text-white sm:text-3xl">
                {item.title}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-300 sm:text-sm">
                {item.description}
              </p>

              <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-400">
                <div>
                  Üretici:{' '}
                  <strong className="text-white">{item.creator_name}</strong> (
                  <span className="font-mono-num">{shortenAddress(item.creator_wallet)}</span>)
                </div>
                <div>
                  Sahip:{' '}
                  <span className="font-mono-num text-emerald-300">
                    {shortenAddress(item.owner_wallet)}
                  </span>
                </div>
              </div>
            </div>

            {feedback && (
              <div
                className={`rounded-2xl border p-3.5 text-xs ${
                  feedback.type === 'success'
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                    : 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                }`}
              >
                <p className=" flex items-center gap-1.5 font-semibold">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{feedback.title}</span>
                </p>
                <p className="mt-1 text-slate-300">{feedback.detail}</p>
              </div>
            )}

            {/* Fiyat & Şeffaf Komisyon Kutusu */}
            <div className="rounded-2xl border border-[#242F46] bg-[#0B0D12] p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <span className="text-xs text-slate-400">Satış Fiyatı</span>
                  <div className="font-mono-num text-2xl font-bold text-white">
                    {formatCrypto(item.price_crypto, item.currency)}
                  </div>
                  <span className="font-mono-num text-xs text-slate-400">
                    ≈ {estimateTry(item.price_crypto, item.currency)} TL
                  </span>
                </div>

                <div className="rounded-xl border border-[#1E2638] bg-[#121620] px-3 py-2 text-right text-[11px]">
                  <div className="text-slate-400">
                    Satıcıya Giden:{' '}
                    <span className="font-mono-num font-semibold text-white">
                      {formatCrypto(sellerNet, item.currency)}
                    </span>
                  </div>
                  <div className="text-emerald-400">
                    Senin Komisyonun (%{feePercent}):{' '}
                    <span className="font-mono-num font-bold">
                      +{formatCrypto(platformFee, item.currency)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  disabled={busyAction !== null || item.is_sold}
                  onClick={handleCryptoPurchase}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#E2FF32] px-4 py-3 text-xs font-bold text-[#0B0D12] transition hover:bg-[#ebff66] disabled:opacity-50"
                >
                  <Wallet className="h-4 w-4" />
                  <span>
                    {item.is_sold
                      ? 'Satıldı'
                      : busyAction === 'crypto'
                        ? 'Cüzdan Onayı Bekleniyor...'
                        : 'Web3 Cüzdanla Satın Al'}
                  </span>
                </button>

                {settings.card_checkout_enabled && (
                  <button
                    type="button"
                    disabled={busyAction !== null || item.is_sold}
                    onClick={handleCardPurchase}
                    className="flex items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-3 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/25 disabled:opacity-50"
                  >
                    <CreditCard className="h-4 w-4" />
                    <span>
                      {busyAction === 'card'
                        ? 'İşleniyor...'
                        : 'Kart / Shopier ile Al'}
                    </span>
                    <ExternalLink className="h-3 w-3 opacity-75" />
                  </button>
                )}
              </div>

              <p className="mt-2.5 flex items-center gap-1.5 text-[11px] text-slate-400">
                <Shield className="h-3.5 w-3.5 text-[#E2FF32]" />
                <span>
                  Akıllı kontrat komisyonu otomatik olarak{' '}
                  <code className="font-mono-num text-slate-200">
                    {shortenAddress(settings.commission_wallet)}
                  </code>{' '}
                  cüzdanına aktarılır.
                </span>
              </p>
            </div>

            {/* Canlı Teklif Verme Formu */}
            <form
              onSubmit={handleSubmitBid}
              className="rounded-2xl border border-[#1E2638] bg-[#141925] p-4"
            >
              <p className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-white">
                <Gavel className="h-4 w-4 text-[#E2FF32]" />
                <span>Açık Artırma / Teklif Ver ({item.currency})</span>
              </p>
              <div className="grid gap-2 sm:grid-cols-12">
                <input
                  type="text"
                  value={bidderName}
                  onChange={(e) => setBidderName(e.target.value)}
                  placeholder="Takma adın (isteğe bağlı)"
                  className="rounded-xl border border-[#242F46] bg-[#0B0D12] px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-[#E2FF32] focus:outline-none sm:col-span-5"
                />
                <input
                  type="number"
                  step="any"
                  min="0.0001"
                  required
                  value={bidAmount}
                  onChange={(e) => setBidAmount(e.target.value)}
                  placeholder={`Teklif (${item.currency})`}
                  className="font-mono-num rounded-xl border border-[#242F46] bg-[#0B0D12] px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-[#E2FF32] focus:outline-none sm:col-span-4"
                />
                <button
                  type="submit"
                  disabled={busyAction !== null}
                  className="rounded-xl border border-[#E2FF32]/50 bg-[#E2FF32]/15 px-3 py-2 text-xs font-bold text-[#E2FF32] transition hover:bg-[#E2FF32] hover:text-[#0B0D12] sm:col-span-3"
                >
                  {busyAction === 'bid' ? 'Kaydediliyor...' : 'Teklif Ver'}
                </button>
              </div>
            </form>

            {/* Canlı Teklif Geçmişi */}
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Gelen Teklifler ({itemBids.length})
              </p>
              {itemBids.length === 0 ? (
                <p className="rounded-xl border border-[#1E2638] bg-[#0B0D12] p-3 text-xs text-slate-400">
                  Henüz teklif verilmedi. İlk teklifi yukarıdan vererek Supabase kaydını test
                  edebilirsin.
                </p>
              ) : (
                <div className="max-h-40 space-y-1.5 overflow-y-auto pr-1">
                  {itemBids.map((b) => (
                    <div
                      key={b.id}
                      className="flex items-center justify-between rounded-xl border border-[#1E2638] bg-[#0B0D12] px-3 py-2 text-xs"
                    >
                      <div>
                        <span className="font-semibold text-white">{b.bidder_name}</span>
                        <span className="ml-2 font-mono-num text-[11px] text-slate-500">
                          {shortenAddress(b.bidder_wallet)}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="font-mono-num font-bold text-[#E2FF32]">
                          {formatCrypto(b.amount_crypto, b.currency)}
                        </span>
                        <span className="ml-2 font-mono-num text-[11px] text-slate-500">
                          ≈ {estimateTry(b.amount_crypto, b.currency)} TL
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
