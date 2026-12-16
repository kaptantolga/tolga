import { useState } from 'react';
import {
  Sliders,
  Wallet,
  Save,
  TrendingUp,
  CheckCircle2,
  Receipt,
  CreditCard,
} from 'lucide-react';
import {
  estimateTry,
  formatCrypto,
  shortenAddress,
  toUsdtEquivalent,
  RATES_TO_TRY,
} from '../lib/web3.js';

export default function AdminCommissionPanel({ settings, sales, onSaveSettings }) {
  const [marketName, setMarketName] = useState(settings.marketplace_name || 'TroiaMint');
  const [feePercent, setFeePercent] = useState(Number(settings.platform_fee_percent || 3.5));
  const [commissionWallet, setCommissionWallet] = useState(
    settings.commission_wallet || '0x71C95911E9a5D330f4D621842EC243EE1343292e',
  );
  const [defaultChain, setDefaultChain] = useState(settings.default_chain || 'Polygon');
  const [cardEnabled, setCardEnabled] = useState(Boolean(settings.card_checkout_enabled));

  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(null);

  // Gelir simülatörü parametreleri
  const [monthlyVolumeUsdt, setMonthlyVolumeUsdt] = useState(5000);

  const simulatedMonthlyFeeUsdt = (monthlyVolumeUsdt * feePercent) / 100;
  const simulatedMonthlyFeeTry = simulatedMonthlyFeeUsdt * RATES_TO_TRY.USDT;

  const totalRealizedFeeUsd = sales.reduce(
    (sum, s) => sum + toUsdtEquivalent(s.platform_fee_amount, s.currency),
    0,
  );

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(null);
    try {
      await onSaveSettings({
        marketplace_name: marketName.trim() || 'TroiaMint',
        platform_fee_percent: Number(feePercent),
        commission_wallet: commissionWallet.trim(),
        default_chain: defaultChain,
        card_checkout_enabled: cardEnabled,
      });
      setSavedNotice('Ayarlar doğrudan Supabase PostgreSQL veritabanına kaydedildi!');
    } catch (err) {
      setSavedNotice(err?.message || 'Kaydetme sırasında hata oluştu.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      <div>
        <span className="text-xs font-semibold uppercase tracking-wider text-[#E2FF32]">
          Site Sahibi Yönetim &amp; Gelir Merkezi
        </span>
        <h2 className="font-display mt-1 text-2xl font-bold text-white sm:text-3xl">
          Komisyon Oranı, Cüzdanın ve Satış Defteri
        </h2>
        <p className="mt-1 text-xs text-slate-400 sm:text-sm">
          WordPress’teki eklenti ayarları gibi düşün; buradan değiştirdiğin her ayar anında senin{' '}
          <code className="font-mono-num text-slate-200">marketplace_settings</code> tablona
          kaydolur.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Sol: Ayarlar Formu */}
        <form
          onSubmit={handleSave}
          className="space-y-5 rounded-3xl border border-[#222B3E] bg-[#121620] p-5 sm:p-7 lg:col-span-7"
        >
          <div className="flex items-center gap-2 border-b border-[#1E2638] pb-3.5">
            <Sliders className="h-4 w-4 text-[#E2FF32]" />
            <h3 className="font-display text-lg font-bold text-white">
              Pazaryeri Komisyon &amp; Cüzdan Ayarları
            </h3>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-200">
                Pazaryeri Marka Adı
              </label>
              <input
                type="text"
                value={marketName}
                onChange={(e) => setMarketName(e.target.value)}
                className="w-full rounded-xl border border-[#242F46] bg-[#0B0D12] px-3.5 py-2.5 text-xs text-white focus:border-[#E2FF32] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-200">
                Varsayılan Blokzincir Ağı
              </label>
              <select
                value={defaultChain}
                onChange={(e) => setDefaultChain(e.target.value)}
                className="w-full rounded-xl border border-[#242F46] bg-[#0B0D12] px-3 py-2.5 text-xs text-white focus:border-[#E2FF32] focus:outline-none"
              >
                <option value="Polygon">Polygon (Önerilen - En Ucuz Gas)</option>
                <option value="Base">Base</option>
                <option value="Ethereum">Ethereum</option>
              </select>
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <label className="font-semibold text-slate-200">
                Her Satıştan Alacağın Platform Komisyonu (%)
              </label>
              <span className="font-mono-num rounded-lg bg-[#E2FF32]/15 px-2.5 py-0.5 font-bold text-[#E2FF32]">
                %{Number(feePercent).toFixed(1)}
              </span>
            </div>
            <input
              type="range"
              min="0.5"
              max="15"
              step="0.5"
              value={feePercent}
              onChange={(e) => setFeePercent(Number(e.target.value))}
              className="lime-slider w-full"
            />
            <div className="mt-1 flex justify-between font-mono-num text-[10px] text-slate-500">
              <span>%0.5 (Rarible/Blur seviyesi)</span>
              <span>%3.5 (Önerilen Dengeli)</span>
              <span>%15 (Küratörlü Galeri)</span>
            </div>
          </div>

          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-200">
              <Wallet className="h-3.5 w-3.5 text-emerald-400" />
              <span>Komisyonların Yatacağı Senin Kripto Cüzdan Adresin (0x...)</span>
            </label>
            <input
              type="text"
              value={commissionWallet}
              onChange={(e) => setCommissionWallet(e.target.value)}
              placeholder="0x..."
              className="font-mono-num w-full rounded-xl border border-[#242F46] bg-[#0B0D12] px-3.5 py-2.5 text-xs text-emerald-300 focus:border-[#E2FF32] focus:outline-none"
            />
            <p className="mt-1 text-[11px] text-slate-400">
              Paribu, BtcTurk veya yeni açacağın temiz MetaMask cüzdanındaki Polygon/ERC-20 yatırma
              adresini buraya yazabilirsin.
            </p>
          </div>

          <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-[#242F46] bg-[#0B0D12] p-3.5">
            <div className="flex items-center gap-2.5">
              <CreditCard className="h-4 w-4 text-emerald-400" />
              <div>
                <p className="text-xs font-semibold text-white">
                  Kredi Kartı / Shopier Hibrit Ödeme Butonu Aktif
                </p>
                <p className="text-[11px] text-slate-400">
                  Kripto cüzdanı olmayan müşterilerin TL kartıyla alım yapmasını sağlar.
                </p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={cardEnabled}
              onChange={(e) => setCardEnabled(e.target.checked)}
              className="h-4 w-4 accent-[#E2FF32]"
            />
          </label>

          {savedNotice && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-200">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{savedNotice}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#E2FF32] py-3 text-xs font-bold text-[#0B0D12] transition hover:bg-[#ebff66] disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? 'Kaydediliyor...' : 'Ayarları Supabase Veritabanına Kaydet'}</span>
          </button>
        </form>

        {/* Sağ: Komisyon Kazanç Simülatörü */}
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-3xl border border-[#263148] bg-[#121620] p-5 sm:p-6">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400">
              <TrendingUp className="h-4 w-4" />
              <span>Aylık Komisyon Gelir Simülatörü</span>
            </div>

            <div className="mt-4">
              <div className="mb-1.5 flex justify-between text-xs">
                <span className="text-slate-300">Sitedeki Aylık Toplam Satış Hacmi:</span>
                <span className="font-mono-num font-bold text-white">
                  ${monthlyVolumeUsdt.toLocaleString('tr-TR')} USDT
                </span>
              </div>
              <input
                type="range"
                min="500"
                max="50000"
                step="500"
                value={monthlyVolumeUsdt}
                onChange={(e) => setMonthlyVolumeUsdt(Number(e.target.value))}
                className="lime-slider w-full"
              />
            </div>

            <div className="mt-5 rounded-2xl border border-emerald-500/30 bg-[#0B0D12] p-4">
              <p className="text-xs text-slate-400">
                %{Number(feePercent).toFixed(1)} Komisyonla Senin Aylık Net Kazancın
              </p>
              <p className="font-mono-num mt-1 text-3xl font-bold text-[#E2FF32]">
                {simulatedMonthlyFeeTry.toLocaleString('tr-TR', { maximumFractionDigits: 0 })} TL
              </p>
              <p className="font-mono-num mt-0.5 text-xs text-emerald-400">
                (${simulatedMonthlyFeeUsdt.toFixed(2)} USDT doğrudan cüzdanına)
              </p>
            </div>

            <div className="mt-4 rounded-2xl border border-[#1E2638] bg-[#0B0D12] p-3.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Şu Ana Kadar Kayıtlı Satış Sayısı:</span>
                <span className="font-mono-num font-bold text-white">{sales.length} İşlem</span>
              </div>
              <div className="mt-1.5 flex justify-between">
                <span className="text-slate-400">Kayıtlı Gerçekleşen Komisyon:</span>
                <span className="font-mono-num font-bold text-emerald-400">
                  ${totalRealizedFeeUsd.toFixed(2)} (≈{' '}
                  {(totalRealizedFeeUsd * RATES_TO_TRY.USDT).toFixed(0)} TL)
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Canlı Satış & Komisyon Defteri */}
      <div className="rounded-3xl border border-[#222B3E] bg-[#121620] p-5 sm:p-7">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Receipt className="h-4 w-4 text-[#E2FF32]" />
            <h3 className="font-display text-lg font-bold text-white">
              Canlı Satış &amp; Komisyon Defteri (Supabase `marketplace_sales`)
            </h3>
          </div>
          <span className="font-mono-num text-xs text-slate-400">{sales.length} kayıt</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#1E2638] text-[11px] uppercase text-slate-400">
                <th className="pb-3 pr-4">Eser</th>
                <th className="pb-3 pr-4">Yöntem</th>
                <th className="pb-3 pr-4">Toplam Tutar</th>
                <th className="pb-3 pr-4">Satıcıya Giden</th>
                <th className="pb-3 pr-4 text-emerald-400">Senin Komisyonun</th>
                <th className="pb-3">İşlem Kodu (Tx)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1A2131]">
              {sales.map((s) => (
                <tr key={s.id} className="hover:bg-[#161C2A]/60">
                  <td className="py-3 pr-4 font-semibold text-white">{s.item_title}</td>
                  <td className="py-3 pr-4">
                    <span
                      className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                        s.payment_method === 'card'
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-[#E2FF32]/15 text-[#E2FF32]'
                      }`}
                    >
                      {s.payment_method === 'card' ? 'Kart / Shopier' : 'MetaMask Web3'}
                    </span>
                  </td>
                  <td className="font-mono-num py-3 pr-4 text-slate-200">
                    {formatCrypto(s.gross_amount, s.currency)}
                  </td>
                  <td className="font-mono-num py-3 pr-4 text-slate-300">
                    {formatCrypto(s.seller_net_amount, s.currency)}
                  </td>
                  <td className="font-mono-num py-3 pr-4 font-bold text-emerald-400">
                    +{formatCrypto(s.platform_fee_amount, s.currency)} (≈{' '}
                    {estimateTry(s.platform_fee_amount, s.currency)} TL)
                  </td>
                  <td className="font-mono-num py-3 text-slate-400">
                    {shortenAddress(s.tx_hash)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
