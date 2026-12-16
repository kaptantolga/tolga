import { useState } from 'react';
import {
  Compass,
  PlusCircle,
  Sliders,
  Code2,
  Search,
  Wallet,
  Database,
  CheckCircle2,
  LogOut,
  ChevronDown,
  Sparkles,
} from 'lucide-react';
import { shortenAddress, SUPPORTED_CHAINS } from '../lib/web3.js';
import { SUPABASE_PROJECT_REF } from '../lib/supabase.js';

export default function Navbar({
  marketName,
  activeTab,
  setActiveTab,
  searchQuery,
  setSearchQuery,
  supabaseConnected,
  wallet,
  onConnectMetaMask,
  onConnectDemoWallet,
  onSwitchChain,
  onDisconnectWallet,
}) {
  const [walletMenuOpen, setWalletMenuOpen] = useState(false);

  const navItems = [
    { id: 'explore', label: 'Keşfet', icon: Compass },
    { id: 'mint', label: 'Eser Bas (Mint)', icon: PlusCircle },
    { id: 'admin', label: 'Komisyon & Yönetim', icon: Sliders },
    { id: 'contract', label: 'Kontrat & WP Kodu', icon: Code2 },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#1C2232] bg-[#0B0D12]/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        {/* Sol: Marka + Arama */}
        <div className="flex items-center gap-4 lg:gap-6">
          <button
            type="button"
            onClick={() => setActiveTab('explore')}
            className="group flex items-center gap-2.5 text-left"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E2FF32]/40 bg-[#141925] shadow-[0_0_20px_rgba(226,255,50,0.14)] transition group-hover:border-[#E2FF32]">
              <span className="font-display text-base font-bold text-[#E2FF32]">T</span>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-display text-lg font-bold tracking-tight text-white">
                  {marketName || 'TroiaMint'}
                </span>
                <span className="rounded bg-[#E2FF32]/15 px-1.5 py-0.5 font-mono-num text-[10px] font-semibold text-[#E2FF32]">
                  PRO
                </span>
              </div>
              <p className="hidden text-[11px] text-slate-400 sm:block">
                Web3 & Dijital Eser Pazaryeri
              </p>
            </div>
          </button>

          <div className="relative hidden md:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (activeTab !== 'explore') setActiveTab('explore');
              }}
              placeholder="Eser, koleksiyon veya 0x ara..."
              className="w-56 rounded-xl border border-[#1E2638] bg-[#121620] py-2 pl-9 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-[#E2FF32]/60 focus:outline-none lg:w-68"
            />
          </div>
        </div>

        {/* Orta: Sekmeler */}
        <nav className="order-3 flex w-full items-center gap-1 overflow-x-auto pt-1 md:order-2 md:w-auto md:pt-0">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium transition ${
                  isActive
                    ? 'bg-[#E2FF32] font-semibold text-[#0B0D12] shadow-[0_0_18px_rgba(226,255,50,0.25)]'
                    : 'text-slate-300 hover:bg-[#151A27] hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Sağ: Supabase Durumu + Cüzdan */}
        <div className="order-2 flex items-center gap-2.5 md:order-3">
          <div
            title={`Supabase PostgreSQL 17 (${SUPABASE_PROJECT_REF})`}
            className={`hidden items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-medium xl:flex ${
              supabaseConnected
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                : 'border-amber-500/30 bg-amber-500/10 text-amber-300'
            }`}
          >
            <Database className="h-3.5 w-3.5" />
            <span>{supabaseConnected ? 'Supabase Canlı' : 'Yerel Önbellek'}</span>
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                supabaseConnected ? 'animate-pulse bg-emerald-400' : 'bg-amber-400'
              }`}
            />
          </div>

          <div className="relative">
            {wallet ? (
              <button
                type="button"
                onClick={() => setWalletMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded-xl border border-[#273148] bg-[#141925] px-3 py-2 text-xs font-medium text-white transition hover:border-[#E2FF32]/60"
              >
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span className="font-mono-num">{shortenAddress(wallet.address)}</span>
                <span className="hidden rounded bg-[#1E2638] px-1.5 py-0.5 text-[10px] text-slate-300 sm:inline">
                  {wallet.chainName || 'Polygon'}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setWalletMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded-xl bg-[#E2FF32] px-3.5 py-2 text-xs font-bold text-[#0B0D12] shadow-[0_0_20px_rgba(226,255,50,0.22)] transition hover:bg-[#ebff66]"
              >
                <Wallet className="h-3.5 w-3.5" />
                <span>Cüzdan Bağla</span>
              </button>
            )}

            {walletMenuOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-[#242E44] bg-[#121620] p-3.5 shadow-2xl">
                {wallet ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between border-b border-[#1E2638] pb-2.5">
                      <div>
                        <p className="text-[11px] text-slate-400">
                          {wallet.mode === 'metamask' ? 'MetaMask / Web3 Cüzdan' : 'Hızlı Test Cüzdanı'}
                        </p>
                        <p className="font-mono-num text-xs font-semibold text-white">
                          {shortenAddress(wallet.address)}
                        </p>
                      </div>
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    </div>

                    <div>
                      <p className="mb-1.5 text-[11px] font-medium text-slate-400">
                        Aktif Blokzincir Ağı Seç
                      </p>
                      <div className="grid grid-cols-3 gap-1.5">
                        {Object.keys(SUPPORTED_CHAINS).map((chainKey) => (
                          <button
                            key={chainKey}
                            type="button"
                            onClick={() => {
                              onSwitchChain(chainKey);
                              setWalletMenuOpen(false);
                            }}
                            className={`rounded-lg border px-2 py-1.5 text-[11px] font-medium transition ${
                              wallet.chainName === chainKey
                                ? 'border-[#E2FF32] bg-[#E2FF32]/15 text-[#E2FF32]'
                                : 'border-[#1E2638] bg-[#0B0D12] text-slate-300 hover:border-slate-600'
                            }`}
                          >
                            {chainKey}
                          </button>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        onDisconnectWallet();
                        setWalletMenuOpen(false);
                      }}
                      className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 py-2 text-xs font-medium text-rose-300 transition hover:bg-rose-500/20"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span>Cüzdan Bağlantısını Kes</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <p className="text-xs font-semibold text-white">Cüzdan Seçin</p>
                    <button
                      type="button"
                      onClick={() => {
                        setWalletMenuOpen(false);
                        onConnectMetaMask();
                      }}
                      className="flex w-full items-center justify-between rounded-xl border border-[#263149] bg-[#161C2A] px-3 py-2.5 text-left text-xs font-medium text-white transition hover:border-[#E2FF32]"
                    >
                      <span>MetaMask / Rabby / Tarayıcı Cüzdanı</span>
                      <span className="rounded bg-[#E2FF32]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#E2FF32]">
                        Web3
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setWalletMenuOpen(false);
                        onConnectDemoWallet();
                      }}
                      className="flex w-full items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2.5 text-left text-xs font-medium text-emerald-200 transition hover:border-emerald-400"
                    >
                      <span className="flex items-center gap-1.5">
                        <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
                        <span>Tek Tıkla Demo Cüzdan Bağla</span>
                      </span>
                      <span className="text-[10px] text-emerald-300">Eklentisiz Test</span>
                    </button>
                    <p className="text-[11px] leading-relaxed text-slate-400">
                      Tarayıcında MetaMask kurulu değilse Demo Cüzdan ile hemen alım, teklif ve NFT
                      basma testi yapabilirsin.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
