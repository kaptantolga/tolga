import { useState } from 'react';
import { Copy, Check, Database, Code2, Globe, ShieldCheck } from 'lucide-react';
import { SOLIDITY_CONTRACT_SOURCE } from '../data/contractSource.js';
import { SUPABASE_PROJECT_REF } from '../lib/supabase.js';

export default function SmartContractView({ itemsCount, bidsCount, salesCount, settings }) {
  const [copiedKey, setCopiedKey] = useState(null);

  const wpEmbedSnippet = `<!-- WordPress Sayfa veya Elementor HTML Bloğuna Yapıştır -->
<div style="width:100%;min-height:920px;border-radius:20px;overflow:hidden;background:#0B0D12;">
  <iframe
    src="${typeof window !== 'undefined' ? window.location.origin : 'https://senin-alan-adin.vercel.app'}"
    style="width:100%;height:920px;border:0;"
    allow="clipboard-write"
    loading="lazy"
    title="${settings.marketplace_name} NFT Pazaryeri"
  ></iframe>
</div>`;

  const copyText = (key, text) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <section className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      <div>
        <span className="text-xs font-semibold uppercase tracking-wider text-[#E2FF32]">
          Altyapı &amp; Akıllı Kontrat Mimari Merkezi
        </span>
        <h2 className="font-display mt-1 text-2xl font-bold text-white sm:text-3xl">
          Supabase Tabloların, Polygon Akıllı Kontratın ve WordPress Gömme Kodun
        </h2>
        <p className="mt-1 text-xs text-slate-400 sm:text-sm">
          Arka planda senin Supabase hesabında kurduğum gerçek veritabanı yapısı ve zincir üstü
          otomatik komisyon kontratı aşağıdadır.
        </p>
      </div>

      {/* 1. Supabase Canlı Tablo Haritası */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            table: 'marketplace_items',
            wpEq: 'WordPress wp_posts yerine',
            stat: `${itemsCount} aktif kayıt`,
            desc: 'Tüm NFT ilanları, fiyatlar, nitelikler ve sahiplik bilgileri.',
          },
          {
            table: 'marketplace_bids',
            wpEq: 'Açık artırma teklif tablosu',
            stat: `${bidsCount} canlı teklif`,
            desc: 'Kullanıcıların eserlere verdiği anlık kripto teklifleri.',
          },
          {
            table: 'marketplace_sales',
            wpEq: 'WooCommerce siparişler yerine',
            stat: `${salesCount} satış kaydı`,
            desc: 'Satıcı ödemesi ve senin net komisyonunun tutulduğu muhasebe tablosu.',
          },
          {
            table: 'storage / nft-media',
            wpEq: 'wp-content/uploads yerine',
            stat: `Proje: ${SUPABASE_PROJECT_REF.slice(0, 8)}...`,
            desc: 'Yüklenen yüksek çözünürlüklü eser görsellerinin bulut deposu.',
          },
        ].map((card) => (
          <div
            key={card.table}
            className="rounded-2xl border border-[#222B3E] bg-[#121620] p-4"
          >
            <div className="flex items-center justify-between">
              <Database className="h-4 w-4 text-emerald-400" />
              <span className="font-mono-num rounded bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                {card.stat}
              </span>
            </div>
            <p className="font-mono-num mt-3 text-sm font-bold text-white">{card.table}</p>
            <p className="text-[11px] font-medium text-[#E2FF32]">{card.wpEq}</p>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{card.desc}</p>
          </div>
        ))}
      </div>

      {/* 2. Solidity Akıllı Kontrat */}
      <div className="rounded-3xl border border-[#222B3E] bg-[#121620] p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1E2638] pb-4">
          <div>
            <h3 className="font-display flex items-center gap-2 text-lg font-bold text-white">
              <Code2 className="h-5 w-5 text-[#E2FF32]" />
              <span>TroiaNFTMarketplace.sol (Polygon &amp; Base Akıllı Kontratı)</span>
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              `remix.ethereum.org` üzerinden Polygon ağına 2 dakikada yükleyebilirsin; her satışta{' '}
              <strong className="text-emerald-300">
                %{Number(settings.platform_fee_percent).toFixed(1)}
              </strong>{' '}
              komisyonu otomatik cüzdanına böler.
            </p>
          </div>

          <button
            type="button"
            onClick={() => copyText('solidity', SOLIDITY_CONTRACT_SOURCE)}
            className="flex items-center gap-1.5 rounded-xl border border-[#2C3750] bg-[#0B0D12] px-3.5 py-2 text-xs font-semibold text-white transition hover:border-[#E2FF32]"
          >
            {copiedKey === 'solidity' ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span>Kopyalandı!</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-[#E2FF32]" />
                <span>Kontrat Kodunu Kopyala</span>
              </>
            )}
          </button>
        </div>

        <pre className="font-mono-num mt-4 max-h-80 overflow-auto rounded-2xl border border-[#1B2233] bg-[#080A0E] p-4 text-xs leading-relaxed text-slate-200">
          <code>{SOLIDITY_CONTRACT_SOURCE}</code>
        </pre>
      </div>

      {/* 3. WordPress Siten Varsa Tek Satırda Gömme Kodu */}
      <div className="rounded-3xl border border-[#222B3E] bg-[#121620] p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display flex items-center gap-2 text-lg font-bold text-white">
              <Globe className="h-5 w-5 text-emerald-400" />
              <span>Mevcut WordPress Sitene Gömme Kodu (İsteğe Bağlı)</span>
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Bu modern uygulamayı ücretsiz Vercel/Netlify’da yayınlayıp kendi alan adına
              bağlayabilir veya mevcut bir WordPress sayfasının içine aşağıdaki HTML bloğuyla
              yerleştirebilirsin:
            </p>
          </div>

          <button
            type="button"
            onClick={() => copyText('wp', wpEmbedSnippet)}
            className="flex items-center gap-1.5 rounded-xl border border-[#2C3750] bg-[#0B0D12] px-3.5 py-2 text-xs font-semibold text-white transition hover:border-emerald-400"
          >
            {copiedKey === 'wp' ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span>Kopyalandı!</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-emerald-400" />
                <span>WordPress Kodunu Kopyala</span>
              </>
            )}
          </button>
        </div>

        <pre className="font-mono-num mt-4 overflow-x-auto rounded-2xl border border-[#1B2233] bg-[#080A0E] p-4 text-xs text-emerald-200">
          <code>{wpEmbedSnippet}</code>
        </pre>

        <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-[#242F46] bg-[#0B0D12] p-3.5 text-xs text-slate-300">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#E2FF32]" />
          <p>
            <strong>Neden WordPress Eklentisinden Çok Daha Sağlam?</strong> WordPress’te WooCommerce
            + Web3 eklentileri paylaşımlı hostingi kilitler ve yıllık 100–250$ lisans ücreti ister.
            Bu mimaride veritabanın <strong>Supabase</strong>’de, ön yüzün ise statik CDN hızında
            ücretsiz çalışır.
          </p>
        </div>
      </div>
    </section>
  );
}
