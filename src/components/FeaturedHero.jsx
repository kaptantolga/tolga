import {
  BadgeCheck,
  Zap,
  ArrowUpRight,
  ShieldCheck,
  CreditCard,
  Layers,
  Plus,
} from 'lucide-react';
import { estimateTry, formatCrypto, resolveAssetUrl, toUsdtEquivalent } from '../lib/web3.js';

export default function FeaturedHero({
  featuredItem,
  items,
  bids,
  sales,
  settings,
  onInspectItem,
  onOpenMint,
}) {
  if (!featuredItem) return null;

  const itemBids = bids.filter((b) => b.item_id === featuredItem.id);
  const topBid = itemBids.reduce(
    (max, b) => (Number(b.amount_crypto) > max ? Number(b.amount_crypto) : max),
    0,
  );

  const totalEarnedFeeUsd = sales.reduce(
    (acc, s) => acc + toUsdtEquivalent(s.platform_fee_amount, s.currency),
    0,
  );

  return (
    <section className="relative overflow-hidden border-b border-[#192030] bg-[radial-gradient(circle_at_top_right,rgba(226,255,50,0.08),transparent_45%),radial-gradient(circle_at_bottom_left,rgba(16,185,129,0.07),transparent_40%)]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Sol Tanıtım & İş Modeli Gücü */}
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#242F46] bg-[#121620]/90 px-3.5 py-1.5 text-xs text-slate-300">
              <span className="flex items-center gap-1 font-semibold text-[#E2FF32]">
                <Zap className="h-3.5 w-3.5" />
                Polygon & Base Düşük Gas
              </span>
              <span className="text-slate-600">•</span>
              <span>Kripto + Kredi Kartı Hibrit Satış</span>
              <span className="text-slate-600">•</span>
              <span className="font-mono-num text-emerald-400">
                %{Number(settings.platform_fee_percent).toFixed(1)} Otomatik Komisyon
              </span>
            </div>

            <h1 className="font-display text-3xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl">
              Dijital Sanat, 3D &amp; Video Eserlerini{' '}
              <span className="text-[#E2FF32]">Sıfır Sunucu Masrafıyla</span> Vitrine Çıkar.
            </h1>

            <p className="max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Tıpkı Rarible gibi MetaMask cüzdanıyla zincir üstü NFT alıp sat; üstelik cüzdanı
              olmayan müşterilere de kredi kartı bağlantısıyla dijital paket teslim et. Tüm ilanlar,
              teklifler ve komisyon defteri anlık olarak kendi{' '}
              <strong className="font-semibold text-white">Supabase PostgreSQL</strong> veritabanına
              yazılır.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onInspectItem(featuredItem)}
                className="flex items-center gap-2 rounded-xl bg-[#E2FF32] px-5 py-3 text-sm font-bold text-[#0B0D12] shadow-[0_0_25px_rgba(226,255,50,0.25)] transition hover:bg-[#ecff68]"
              >
                <span>Vitrin Eserini İncele</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onOpenMint}
                className="flex items-center gap-2 rounded-xl border border-[#2A354D] bg-[#141925] px-5 py-3 text-sm font-semibold text-white transition hover:border-[#E2FF32]/60 hover:bg-[#192030]"
              >
                <Plus className="h-4 w-4 text-[#E2FF32]" />
                <span>Ücretsiz Eser Yükle (Lazy Mint)</span>
              </button>
            </div>

            {/* Canlı Supabase Veri Özeti */}
            <div className="grid grid-cols-3 gap-3 border-t border-[#1B2233] pt-5 sm:gap-6">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-slate-400">
                  Aktif Koleksiyon Eseri
                </p>
                <p className="font-mono-num mt-1 text-xl font-bold text-white sm:text-2xl">
                  {items.length} Eser
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-slate-400">
                  Canlı Teklif Sayısı
                </p>
                <p className="font-mono-num mt-1 text-xl font-bold text-white sm:text-2xl">
                  {bids.length} Teklif
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-slate-400">
                  Biriken Platform Payı
                </p>
                <p className="font-mono-num mt-1 text-xl font-bold text-emerald-400 sm:text-2xl">
                  ${totalEarnedFeeUsd.toFixed(2)}
                </p>
              </div>
            </div>
          </div>

          {/* Sağ: Spotlight Eser Kartı */}
          <div className="lg:col-span-5">
            <div
              onClick={() => onInspectItem(featuredItem)}
              className="group cursor-pointer overflow-hidden rounded-3xl border border-[#253047] bg-[#121620] p-3.5 shadow-[0_24px_60px_rgba(0,0,0,0.55)] transition hover:border-[#E2FF32]/60"
            >
              <div className="relative aspect-square overflow-hidden rounded-2xl bg-[#0B0D12]">
                <img
                  src={resolveAssetUrl(featuredItem.image_url)}
                  alt={featuredItem.title}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0B0D12]/80 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                  <Layers className="h-3.5 w-3.5 text-[#E2FF32]" />
                  <span>{featuredItem.chain}</span>
                </div>
                {featuredItem.sale_type === 'hybrid' && (
                  <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-950/85 px-2.5 py-1 text-[11px] font-medium text-emerald-300 backdrop-blur-md">
                    <CreditCard className="h-3 w-3" />
                    <span>Kripto + Kart</span>
                  </div>
                )}
              </div>

              <div className="mt-4 space-y-3 px-1 pb-1">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    <span>{featuredItem.collection_name}</span>
                    <BadgeCheck className="h-4 w-4 text-[#E2FF32]" />
                  </div>
                  <span className="font-mono-num text-xs text-slate-500">
                    {featuredItem.token_id}
                  </span>
                </div>

                <h2 className="font-display text-xl font-bold text-white group-hover:text-[#E2FF32]">
                  {featuredItem.title}
                </h2>

                <div className="grid grid-cols-2 gap-2.5 rounded-2xl border border-[#1E2638] bg-[#0B0D12]/90 p-3">
                  <div>
                    <p className="text-[11px] text-slate-400">Hemen Al Fiyatı</p>
                    <p className="font-mono-num mt-0.5 text-sm font-bold text-white">
                      {formatCrypto(featuredItem.price_crypto, featuredItem.currency)}
                    </p>
                    <p className="font-mono-num text-[11px] text-slate-500">
                      ≈ {estimateTry(featuredItem.price_crypto, featuredItem.currency)} TL
                    </p>
                  </div>
                  <div className="border-l border-[#1E2638] pl-3">
                    <p className="text-[11px] text-slate-400">En Yüksek Teklif</p>
                    <p className="font-mono-num mt-0.5 text-sm font-bold text-[#E2FF32]">
                      {topBid > 0
                        ? formatCrypto(topBid, featuredItem.currency)
                        : 'İlk Teklifi Ver'}
                    </p>
                    <p className="flex items-center gap-1 text-[11px] text-emerald-400">
                      <ShieldCheck className="h-3 w-3" />
                      <span>%{featuredItem.royalty_percent} Üretici Telifi</span>
                    </p>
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
