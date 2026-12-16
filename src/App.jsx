import { useEffect, useMemo, useState } from 'react';
import {
  BadgeCheck,
  CreditCard,
  Heart,
  Layers,
  RefreshCw,
  Search,
  Sparkles,
  Gavel,
  Database,
} from 'lucide-react';
import Navbar from './components/Navbar.jsx';
import FeaturedHero from './components/FeaturedHero.jsx';
import ItemDetailModal from './components/ItemDetailModal.jsx';
import MintStudio from './components/MintStudio.jsx';
import AdminCommissionPanel from './components/AdminCommissionPanel.jsx';
import SmartContractView from './components/SmartContractView.jsx';
import {
  supabase,
  SUPABASE_PROJECT_REF,
  FALLBACK_ITEMS,
  FALLBACK_SETTINGS,
  fetchMarketplaceSnapshot,
  uploadArtworkToSupabase,
  createListingInSupabase,
  insertBidInSupabase,
  recordSaleInSupabase,
  incrementLikeInSupabase,
  saveSettingsInSupabase,
} from './lib/supabase.js';
import {
  connectBrowserWallet,
  estimateTry,
  formatCrypto,
  resolveAssetUrl,
  signMarketplaceReceipt,
  SUPPORTED_CHAINS,
  switchEvmChain,
  toUsdtEquivalent,
} from './lib/web3.js';

const CATEGORIES = [
  'Tümü',
  '3D & Dijital Sanat',
  'Video & İntro Paketi',
  'Oyun & Karakter',
  'AI & Prompt Paketi',
];

export default function App() {
  const [activeTab, setActiveTab] = useState('explore');
  const [supabaseConnected, setSupabaseConnected] = useState(true);
  const [loading, setLoading] = useState(true);

  const [settings, setSettings] = useState(FALLBACK_SETTINGS);
  const [items, setItems] = useState(FALLBACK_ITEMS);
  const [bids, setBids] = useState([]);
  const [sales, setSales] = useState([]);

  const [selectedCategory, setSelectedCategory] = useState('Tümü');
  const [selectedChain, setSelectedChain] = useState('Tümü');
  const [selectedSaleType, setSelectedSaleType] = useState('Tümü');
  const [sortBy, setSortBy] = useState('newest');
  const [searchQuery, setSearchQuery] = useState('');

  const [inspectedItem, setInspectedItem] = useState(null);
  const [wallet, setWallet] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (message, tone = 'info') => {
    setToast({ message, tone });
    setTimeout(() => {
      setToast((curr) => (curr?.message === message ? null : curr));
    }, 4000);
  };

  const refreshSnapshot = async () => {
    const snap = await fetchMarketplaceSnapshot();
    setSupabaseConnected(snap.connected);
    setSettings(snap.settings);
    setItems(snap.items);
    setBids(snap.bids);
    setSales(snap.sales);
    setLoading(false);
  };

  const loadData = async () => {
    setLoading(true);
    await refreshSnapshot();
  };

  useEffect(() => {
    let active = true;
    fetchMarketplaceSnapshot().then((snap) => {
      if (!active) return;
      setSupabaseConnected(snap.connected);
      setSettings(snap.settings);
      setItems(snap.items);
      setBids(snap.bids);
      setSales(snap.sales);
      setLoading(false);
    });

    // Supabase Realtime aboneliği: yeni ilan, teklif veya satış geldiğinde ekranı anında yeniler
    const channel = supabase
      .channel('troiamint-live-feed')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'marketplace_items' },
        () => refreshSnapshot(),
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'marketplace_bids' },
        () => refreshSnapshot(),
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'marketplace_sales' },
        () => refreshSnapshot(),
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, []);

  // Seçili modal açıkken güncel öğeyi senkron tut
  const activeModalItem = useMemo(() => {
    if (!inspectedItem) return null;
    return items.find((i) => i.id === inspectedItem.id) || inspectedItem;
  }, [items, inspectedItem]);

  const featuredItem = useMemo(() => {
    return items.find((i) => !i.is_sold) || items[0] || null;
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = items.filter((item) => {
      if (selectedCategory !== 'Tümü' && item.category !== selectedCategory) return false;
      if (selectedChain !== 'Tümü' && item.chain !== selectedChain) return false;
      if (selectedSaleType !== 'Tümü' && item.sale_type !== selectedSaleType) return false;
      if (q) {
        const hay = `${item.title} ${item.collection_name} ${item.creator_name} ${item.creator_wallet} ${item.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price_asc') {
        return (
          toUsdtEquivalent(a.price_crypto, a.currency) -
          toUsdtEquivalent(b.price_crypto, b.currency)
        );
      }
      if (sortBy === 'price_desc') {
        return (
          toUsdtEquivalent(b.price_crypto, b.currency) -
          toUsdtEquivalent(a.price_crypto, a.currency)
        );
      }
      if (sortBy === 'popular') {
        return Number(b.likes_count || 0) - Number(a.likes_count || 0);
      }
      return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime();
    });
  }, [items, selectedCategory, selectedChain, selectedSaleType, sortBy, searchQuery]);

  // Cüzdan İşlemleri
  const handleConnectMetaMask = async () => {
    try {
      const connected = await connectBrowserWallet();
      setWallet({
        ...connected,
        chainName: settings.default_chain || 'Polygon',
      });
      showToast('Web3 cüzdanın başarıyla bağlandı!', 'success');
    } catch (err) {
      if (err?.message === 'NO_METAMASK') {
        handleConnectDemoWallet();
        showToast(
          'Tarayıcıda MetaMask bulunamadığı için Hızlı Demo Cüzdan aktif edildi.',
          'info',
        );
      } else {
        showToast(err?.message || 'Cüzdan bağlantısı reddedildi.', 'error');
      }
    }
  };

  const handleConnectDemoWallet = () => {
    setWallet({
      address: '0x88F2B909e41d7A3B2c59812D44E91c09A7171717',
      chainIdHex: '0x89',
      chainName: 'Polygon',
      mode: 'demo',
    });
    showToast('Demo Test Cüzdanı bağlandı — alım, teklif ve NFT yükleme yapabilirsin!', 'success');
  };

  const handleSwitchChain = async (chainKey) => {
    try {
      if (wallet?.mode === 'metamask') {
        await switchEvmChain(chainKey);
      }
      setWallet((prev) => (prev ? { ...prev, chainName: chainKey } : prev));
      showToast(`Aktif ağ ${chainKey} olarak güncellendi.`, 'success');
    } catch (err) {
      showToast(err?.message || 'Ağ değiştirilemedi.', 'error');
    }
  };

  // Satın Alma & Komisyon İşlemleri
  const handleBuyWithCrypto = async (item) => {
    let activeWallet = wallet;
    if (!activeWallet) {
      activeWallet = {
        address: '0x88F2B909e41d7A3B2c59812D44E91c09A7171717',
        chainName: item.chain || 'Polygon',
        mode: 'demo',
      };
      setWallet(activeWallet);
    }

    const txHash = await signMarketplaceReceipt({
      wallet: activeWallet,
      itemTitle: item.title,
      amount: item.price_crypto,
      currency: item.currency,
    });

    const gross = Number(item.price_crypto);
    const feePct = Number(settings.platform_fee_percent || 3.5);
    const feeAmt = Number(((gross * feePct) / 100).toFixed(4));
    const sellerNet = Number(Math.max(gross - feeAmt, 0).toFixed(4));

    const salePayload = {
      item_id: item.id,
      item_title: item.title,
      buyer_wallet: activeWallet.address,
      seller_wallet: item.owner_wallet,
      payment_method: 'metamask',
      gross_amount: gross,
      currency: item.currency,
      platform_fee_amount: feeAmt,
      seller_net_amount: sellerNet,
      tx_hash: txHash,
    };

    try {
      const savedSale = await recordSaleInSupabase({
        item,
        salePayload,
        nextOwner: activeWallet.address,
      });
      await loadData();
      return savedSale;
    } catch {
      const localSale = { id: crypto.randomUUID(), ...salePayload, created_at: new Date().toISOString() };
      setSales((prev) => [localSale, ...prev]);
      return localSale;
    }
  };

  const handleBuyWithCard = async (item) => {
    const gross = Number(item.price_crypto);
    const feePct = Number(settings.platform_fee_percent || 3.5);
    const feeAmt = Number(((gross * feePct) / 100).toFixed(4));
    const sellerNet = Number(Math.max(gross - feeAmt, 0).toFixed(4));
    const orderCode = `TR-KART-${Math.floor(100000 + Math.random() * 900000)}`;

    const salePayload = {
      item_id: item.id,
      item_title: item.title,
      buyer_wallet: wallet?.address || 'Kart / Shopier Müşterisi',
      seller_wallet: item.owner_wallet,
      payment_method: 'card',
      gross_amount: gross,
      currency: item.currency,
      platform_fee_amount: feeAmt,
      seller_net_amount: sellerNet,
      tx_hash: orderCode,
    };

    try {
      const savedSale = await recordSaleInSupabase({
        item,
        salePayload,
        nextOwner: wallet?.address || item.owner_wallet,
      });
      await loadData();
      return savedSale;
    } catch {
      const localSale = { id: crypto.randomUUID(), ...salePayload, created_at: new Date().toISOString() };
      setSales((prev) => [localSale, ...prev]);
      return localSale;
    }
  };

  const handlePlaceBid = async ({ item, amount, bidderName }) => {
    const bidPayload = {
      item_id: item.id,
      bidder_name: bidderName,
      bidder_wallet: wallet?.address || '0x88F2B909e41d7A3B2c59812D44E91c09A7171717',
      amount_crypto: amount,
      currency: item.currency,
    };

    const saved = await insertBidInSupabase(bidPayload);
    setBids((prev) => [saved, ...prev]);
    return saved;
  };

  const handleLikeItem = async (item, e) => {
    if (e) e.stopPropagation();
    setItems((prev) =>
      prev.map((it) =>
        it.id === item.id ? { ...it, likes_count: Number(it.likes_count || 0) + 1 } : it,
      ),
    );
    try {
      await incrementLikeInSupabase(item);
    } catch {
      // Yerel beğeni güncellendi
    }
  };

  const handleCreateListing = async (payload) => {
    const created = await createListingInSupabase(payload);
    setItems((prev) => [created, ...prev]);
    return created;
  };

  const handleSaveSettings = async (nextSettings) => {
    const updated = await saveSettingsInSupabase(nextSettings);
    setSettings(updated);
    showToast('Pazaryeri komisyon ayarların güncellendi!', 'success');
    return updated;
  };

  return (
    <div className="min-h-screen bg-[#0B0D12] text-[#F8FAFC]">
      <Navbar
        marketName={settings.marketplace_name}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        supabaseConnected={supabaseConnected}
        wallet={wallet}
        onConnectMetaMask={handleConnectMetaMask}
        onConnectDemoWallet={handleConnectDemoWallet}
        onSwitchChain={handleSwitchChain}
        onDisconnectWallet={() => {
          setWallet(null);
          showToast('Cüzdan bağlantısı kesildi.');
        }}
      />

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm rounded-2xl border border-[#2C3854] bg-[#141925]/95 px-4 py-3 text-xs font-medium text-white shadow-2xl backdrop-blur-md">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 shrink-0 text-[#E2FF32]" />
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* SEKMELER */}
      {activeTab === 'explore' && (
        <>
          <FeaturedHero
            featuredItem={featuredItem}
            items={items}
            bids={bids}
            sales={sales}
            settings={settings}
            onInspectItem={setInspectedItem}
            onOpenMint={() => setActiveTab('mint')}
          />

          <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
            {/* Mobil Arama + Filtre Çubuğu */}
            <div className="mb-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                        selectedCategory === cat
                          ? 'bg-[#E2FF32] text-[#0B0D12]'
                          : 'border border-[#1E2638] bg-[#121620] text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={selectedChain}
                    onChange={(e) => setSelectedChain(e.target.value)}
                    className="rounded-xl border border-[#1E2638] bg-[#121620] px-3 py-2 text-xs text-slate-200 focus:border-[#E2FF32] focus:outline-none"
                  >
                    <option value="Tümü">Tüm Ağlar</option>
                    <option value="Polygon">Polygon</option>
                    <option value="Base">Base</option>
                    <option value="Ethereum">Ethereum</option>
                  </select>

                  <select
                    value={selectedSaleType}
                    onChange={(e) => setSelectedSaleType(e.target.value)}
                    className="rounded-xl border border-[#1E2638] bg-[#121620] px-3 py-2 text-xs text-slate-200 focus:border-[#E2FF32] focus:outline-none"
                  >
                    <option value="Tümü">Tüm Satış Modelleri</option>
                    <option value="hybrid">Hibrit (Kripto + Kart)</option>
                    <option value="fixed">Sabit Fiyat</option>
                    <option value="auction">Açık Artırma</option>
                  </select>

                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="rounded-xl border border-[#1E2638] bg-[#121620] px-3 py-2 text-xs text-slate-200 focus:border-[#E2FF32] focus:outline-none"
                  >
                    <option value="newest">Sırala: En Yeni</option>
                    <option value="popular">En Çok Beğenilen</option>
                    <option value="price_asc">Fiyat: Artan</option>
                    <option value="price_desc">Fiyat: Azalan</option>
                  </select>

                  <button
                    type="button"
                    onClick={loadData}
                    title="Supabase'den Yenile"
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#1E2638] bg-[#121620] text-slate-300 transition hover:border-[#E2FF32] hover:text-white"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                  </button>
                </div>
              </div>

              <div className="relative md:hidden">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Eser veya koleksiyon ara..."
                  className="w-full rounded-xl border border-[#1E2638] bg-[#121620] py-2.5 pl-9 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-[#E2FF32] focus:outline-none"
                />
              </div>
            </div>

            {/* Vitrin Kartları Grid */}
            {filteredItems.length === 0 ? (
              <div className="rounded-3xl border border-[#1E2638] bg-[#121620] p-12 text-center">
                <p className="font-display text-lg font-bold text-white">
                  Bu filtreye uygun eser bulunamadı
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Filtreleri sıfırlayabilir veya Eser Bas menüsünden kendi ilanını ekleyebilirsin.
                </p>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {filteredItems.map((item) => {
                  const chainInfo = SUPPORTED_CHAINS[item.chain] || SUPPORTED_CHAINS.Polygon;
                  const itemBids = bids.filter((b) => b.item_id === item.id);
                  const highestBid = itemBids.reduce(
                    (m, b) => (Number(b.amount_crypto) > m ? Number(b.amount_crypto) : m),
                    0,
                  );

                  return (
                    <article
                      key={item.id}
                      onClick={() => setInspectedItem(item)}
                      className="group flex cursor-pointer flex-col overflow-hidden rounded-3xl border border-[#1F273B] bg-[#121620] p-3 transition duration-300 hover:-translate-y-1 hover:border-[#E2FF32]/60 hover:shadow-[0_18px_40px_rgba(0,0,0,0.45)]"
                    >
                      <div className="relative aspect-square overflow-hidden rounded-2xl bg-[#0B0D12]">
                        <img
                          src={resolveAssetUrl(item.image_url)}
                          alt={item.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />

                        <div className="absolute left-3 top-3 flex items-center gap-1.5">
                          <span
                            className={`flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-semibold backdrop-blur-md ${chainInfo.badgeClass}`}
                          >
                            <Layers className="h-3 w-3" />
                            {item.chain}
                          </span>
                          {item.sale_type === 'hybrid' && (
                            <span className="flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-950/85 px-2 py-1 text-[10px] font-medium text-emerald-300 backdrop-blur-md">
                              <CreditCard className="h-2.5 w-2.5" />
                              Kart
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={(e) => handleLikeItem(item, e)}
                          className="absolute right-3 top-3 flex items-center gap-1 rounded-full border border-white/10 bg-[#0B0D12]/80 px-2.5 py-1 text-[11px] font-medium text-slate-200 backdrop-blur-md transition hover:border-rose-400/50 hover:text-rose-300"
                        >
                          <Heart className="h-3 w-3 text-rose-400" />
                          <span className="font-mono-num">{item.likes_count || 0}</span>
                        </button>

                        {item.is_sold && (
                          <div className="absolute inset-0 flex items-center justify-center bg-black/65 backdrop-blur-xs">
                            <span className="rounded-xl border border-[#E2FF32] bg-[#0B0D12] px-4 py-1.5 font-display text-xs font-bold uppercase tracking-wider text-[#E2FF32]">
                              Satıldı
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="mt-3.5 flex flex-1 flex-col justify-between px-1 pb-1">
                        <div>
                          <div className="flex items-center justify-between text-[11px] text-slate-400">
                            <span className="flex items-center gap-1 truncate">
                              {item.collection_name}
                              <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-[#E2FF32]" />
                            </span>
                            <span className="font-mono-num text-slate-500">{item.token_id}</span>
                          </div>

                          <h3 className="font-display mt-1 line-clamp-1 text-base font-bold text-white group-hover:text-[#E2FF32]">
                            {item.title}
                          </h3>
                        </div>

                        <div className="mt-3.5 rounded-2xl border border-[#1B2233] bg-[#0B0D12] p-3">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-[10px] uppercase text-slate-500">Fiyat</p>
                              <p className="font-mono-num text-sm font-bold text-white">
                                {formatCrypto(item.price_crypto, item.currency)}
                              </p>
                              <p className="font-mono-num text-[11px] text-slate-500">
                                ≈ {estimateTry(item.price_crypto, item.currency)} TL
                              </p>
                            </div>

                            <div className="text-right">
                              <p className="text-[10px] uppercase text-slate-500">
                                {highestBid > 0 ? 'Son Teklif' : 'Durum'}
                              </p>
                              {highestBid > 0 ? (
                                <p className="font-mono-num flex items-center justify-end gap-1 text-xs font-semibold text-[#E2FF32]">
                                  <Gavel className="h-3 w-3" />
                                  {formatCrypto(highestBid, item.currency)}
                                </p>
                              ) : (
                                <p className="text-xs font-medium text-emerald-400">Hemen Al</p>
                              )}
                              <p className="mt-0.5 text-[11px] font-semibold text-[#E2FF32] group-hover:underline">
                                İncele &amp; Al →
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </main>
        </>
      )}

      {activeTab === 'mint' && (
        <MintStudio
          wallet={wallet}
          settings={settings}
          onUploadFile={uploadArtworkToSupabase}
          onCreateListing={handleCreateListing}
          onSuccessNavigate={(newItem) => {
            setActiveTab('explore');
            setInspectedItem(newItem);
          }}
        />
      )}

      {activeTab === 'admin' && (
        <AdminCommissionPanel
          settings={settings}
          sales={sales}
          onSaveSettings={handleSaveSettings}
        />
      )}

      {activeTab === 'contract' && (
        <SmartContractView
          itemsCount={items.length}
          bidsCount={bids.length}
          salesCount={sales.length}
          settings={settings}
        />
      )}

      {/* Detay Modal */}
      {activeModalItem && (
        <ItemDetailModal
          item={activeModalItem}
          bids={bids}
          settings={settings}
          wallet={wallet}
          onClose={() => setInspectedItem(null)}
          onBuyWithCrypto={handleBuyWithCrypto}
          onBuyWithCard={handleBuyWithCard}
          onPlaceBid={handlePlaceBid}
          onLike={handleLikeItem}
        />
      )}

      {/* Alt Bilgi */}
      <footer className="mt-16 border-t border-[#192030] bg-[#090B10]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-7 text-xs text-slate-400 sm:flex-row sm:px-6">
          <div className="flex items-center gap-2">
            <span className="font-display font-bold text-white">{settings.marketplace_name}</span>
            <span>•</span>
            <span>Rarible Tarzı Hibrit Web3 &amp; Dijital Eser Pazaryeri</span>
          </div>

          <div className="flex flex-wrap items-center gap-3 font-mono-num text-[11px]">
            <span className="flex items-center gap-1.5 text-emerald-400">
              <Database className="h-3.5 w-3.5" />
              Supabase DB: {SUPABASE_PROJECT_REF}
            </span>
            <span>•</span>
            <span>Komisyon: %{Number(settings.platform_fee_percent).toFixed(1)}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
