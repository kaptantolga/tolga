import { createClient } from '@supabase/supabase-js';

// Kullanıcının bağladığı aktif Supabase projesi (eu-west-1 — PostgreSQL 17)
export const SUPABASE_PROJECT_REF = 'ejsfeqjdkhsffxumjmcu';
export const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || `https://${SUPABASE_PROJECT_REF}.supabase.co`;
export const SUPABASE_ANON_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVqc2ZlcWpka2hzZmZ4dW1qbWN1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU0MDg0NzQsImV4cCI6MjEwMDk4NDQ3NH0.S-UanM7UNu7ir3tOzC3C31XuZYFxHryH4J3a8sNNtow';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});

export const FALLBACK_SETTINGS = {
  id: 1,
  marketplace_name: 'TroiaMint',
  platform_fee_percent: 3.5,
  commission_wallet: '0x71C95911E9a5D330f4D621842EC243EE1343292e',
  default_chain: 'Polygon',
  card_checkout_enabled: true,
};

export const FALLBACK_ITEMS = [
  {
    id: '11111111-1111-4111-8111-111111111101',
    token_id: '#0001',
    title: 'Troia Obsidian Relic #01',
    collection_name: 'Anatolia Genesis Vault',
    description:
      'Mat siyah obsidyen ve altın devre damarlarıyla işlenmiş 1/1 koleksiyonluk 3D Troia heykeli. Alıcıya hem zincir üstü ERC-721 sertifikası hem de 8K Cinema4D + GLB 3D kaynak dosyası teslim edilir.',
    image_url: '/images/nft-troia-relic.jpg',
    category: '3D & Dijital Sanat',
    chain: 'Polygon',
    currency: 'USDT',
    price_crypto: 85.0,
    sale_type: 'hybrid',
    card_checkout_url: 'https://shopier.com',
    deliverable_note: 'ERC-721 NFT + 8K .GLB / .BLEND Kaynak Dosya',
    creator_name: 'KaptanStudio',
    creator_wallet: '0x71C95911E9a5D330f4D621842EC243EE1343292e',
    owner_wallet: '0x71C95911E9a5D330f4D621842EC243EE1343292e',
    royalty_percent: 10.0,
    likes_count: 48,
    is_verified: true,
    is_sold: false,
    traits: [
      { trait_type: 'Materyal', value: 'Obsidyen & 24K Altın' },
      { trait_type: 'Çözünürlük', value: '8000x8000 3D GLB' },
      { trait_type: 'Baskı', value: '1 / 1 Edisyon' },
    ],
    created_at: '2026-12-03T10:00:00Z',
  },
  {
    id: '11111111-1111-4111-8111-111111111102',
    token_id: '#0104',
    title: 'Karaköy Neon Nomad #104',
    collection_name: 'Cyberpunk Bosphorus',
    description:
      'Yağmurlu Karaköy sokaklarında sibernetik göçebe portresi. Yüksek çözünürlüklü poster baskı lisansı ve animasyonlu MP4 duvar kağıdı paketi dahildir.',
    image_url: '/images/nft-neon-samurai.jpg',
    category: 'Oyun & Karakter',
    chain: 'Base',
    currency: 'ETH',
    price_crypto: 0.032,
    sale_type: 'auction',
    card_checkout_url: null,
    deliverable_note: 'ERC-721 + 4K Animasyonlu Loop MP4 + Ticari Lisans',
    creator_name: 'BosphorusLab',
    creator_wallet: '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC',
    owner_wallet: '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC',
    royalty_percent: 7.5,
    likes_count: 92,
    is_verified: true,
    is_sold: false,
    traits: [
      { trait_type: 'Lokasyon', value: 'Karaköy Gece' },
      { trait_type: 'Vizör', value: 'Holografik Camgöbeği' },
      { trait_type: 'Nadirlik', value: 'Efsanevi %2' },
    ],
    created_at: '2026-12-03T09:30:00Z',
  },
  {
    id: '11111111-1111-4111-8111-111111111103',
    token_id: '#0042',
    title: '4K YouTube & Twitch Broadcast İntro Paketi',
    collection_name: 'MotionPro Creator Kit',
    description:
      'Yayıncılar ve YouTube kanalları için hazırlanmış 12 adet 4K 60FPS After Effects + Premiere Pro intro şablonu ve telifsiz ses efektleri.',
    image_url: '/images/nft-intro-pack.jpg',
    category: 'Video & İntro Paketi',
    chain: 'Polygon',
    currency: 'USDT',
    price_crypto: 29.0,
    sale_type: 'hybrid',
    card_checkout_url: 'https://shopier.com',
    deliverable_note: '12x 4K .AEP / .MOGRT Şablon + Ticari Yayın Lisansı NFT',
    creator_name: 'HDVideoAtölyesi',
    creator_wallet: '0x90F79bf6EB2c4f870365E785982E1f101E93b906',
    owner_wallet: '0x90F79bf6EB2c4f870365E785982E1f101E93b906',
    royalty_percent: 5.0,
    likes_count: 64,
    is_verified: true,
    is_sold: false,
    traits: [
      { trait_type: 'Format', value: 'After Effects & Premiere' },
      { trait_type: 'Kare Hızı', value: '4K 60 FPS' },
      { trait_type: 'Lisans', value: 'Sınırsız Ticari Kullanım' },
    ],
    created_at: '2026-12-03T09:00:00Z',
  },
  {
    id: '11111111-1111-4111-8111-111111111104',
    token_id: '#0019',
    title: 'Dichroic Chrome Torus #19',
    collection_name: 'Prism Geometry',
    description:
      'Sıvı krom ve prizmatik cam kırılmalarından oluşan üretken 3D soyut heykel ve Blender Octane shader materyal kütüphanesi.',
    image_url: '/images/nft-chrome-fluid.jpg',
    category: '3D & Dijital Sanat',
    chain: 'Polygon',
    currency: 'POL',
    price_crypto: 140.0,
    sale_type: 'fixed',
    card_checkout_url: null,
    deliverable_note: 'ERC-721 NFT + 20 Adet Octane Cam/Krom Shader',
    creator_name: 'VektorMimar',
    creator_wallet: '0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65',
    owner_wallet: '0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65',
    royalty_percent: 10.0,
    likes_count: 37,
    is_verified: true,
    is_sold: false,
    traits: [
      { trait_type: 'Yüzey', value: 'Sıvı Krom & Prizma' },
      { trait_type: 'Motor', value: 'Octane Render' },
      { trait_type: 'Shader Paketi', value: 'Dahil (20 Materyal)' },
    ],
    created_at: '2026-12-03T08:30:00Z',
  },
  {
    id: '11111111-1111-4111-8111-111111111105',
    token_id: '#0007',
    title: 'Kintsugi Emerald Oni #07',
    collection_name: 'Neo-Edo Artifacts',
    description:
      'Porselen Kintsugi zanaatını zümrüt fiber-optik devrelerle birleştiren oyun içi giyilebilir 3D karakter maskesi (Unreal Engine 5 hazır).',
    image_url: '/images/nft-cyber-mask.jpg',
    category: 'Oyun & Karakter',
    chain: 'Base',
    currency: 'USDT',
    price_crypto: 54.0,
    sale_type: 'hybrid',
    card_checkout_url: 'https://shopier.com',
    deliverable_note: 'UE5 FBX Rigged Maske + On-Chain Sahiplik NFT',
    creator_name: 'KintsugiForge',
    creator_wallet: '0x9965507D1a55bcC2695C58ba16FB37d819B0A4dc',
    owner_wallet: '0x9965507D1a55bcC2695C58ba16FB37d819B0A4dc',
    royalty_percent: 8.0,
    likes_count: 73,
    is_verified: true,
    is_sold: false,
    traits: [
      { trait_type: 'Oyun Motoru', value: 'Unreal Engine 5.5' },
      { trait_type: 'Poligon', value: '24K Game-Ready' },
      { trait_type: 'Işıma', value: 'Zümrüt Fiber' },
    ],
    created_at: '2026-12-03T08:00:00Z',
  },
  {
    id: '11111111-1111-4111-8111-111111111106',
    token_id: '#0088',
    title: 'Tuz Gölü Eclipse Monolith #88',
    collection_name: 'Surreal Horizons AI',
    description:
      'Alacakaranlıkta ayna yüzeyli tuz gölü üzerinde yükselen bazalt portal serisi + 250 adet sinematik mimari AI prompt rehberi.',
    image_url: '/images/nft-cosmos-gate.jpg',
    category: 'AI & Prompt Paketi',
    chain: 'Ethereum',
    currency: 'ETH',
    price_crypto: 0.018,
    sale_type: 'fixed',
    card_checkout_url: 'https://shopier.com',
    deliverable_note: 'ERC-721 Koleksiyon Parçası + 250 Sinematik Prompt PDF',
    creator_name: 'AnatoliaAI',
    creator_wallet: '0x976EA74026E726554dB657fA54763abd0C3a0aa9',
    owner_wallet: '0x976EA74026E726554dB657fA54763abd0C3a0aa9',
    royalty_percent: 6.0,
    likes_count: 55,
    is_verified: true,
    is_sold: false,
    traits: [
      { trait_type: 'Atmosfer', value: 'Altın Tutulma' },
      { trait_type: 'Bonus İçerik', value: '250 Mimari Prompt' },
      { trait_type: 'Çözünürlük', value: '8K Upscaled' },
    ],
    created_at: '2026-12-03T07:30:00Z',
  },
];

export async function fetchMarketplaceSnapshot() {
  try {
    const [settingsRes, itemsRes, bidsRes, salesRes] = await Promise.all([
      supabase.from('marketplace_settings').select('*').eq('id', 1).maybeSingle(),
      supabase.from('marketplace_items').select('*').order('created_at', { ascending: false }),
      supabase.from('marketplace_bids').select('*').order('created_at', { ascending: false }),
      supabase.from('marketplace_sales').select('*').order('created_at', { ascending: false }),
    ]);

    if (itemsRes.error) throw itemsRes.error;

    return {
      connected: true,
      settings: settingsRes.data || FALLBACK_SETTINGS,
      items: itemsRes.data && itemsRes.data.length > 0 ? itemsRes.data : FALLBACK_ITEMS,
      bids: bidsRes.data || [],
      sales: salesRes.data || [],
    };
  } catch {
    return {
      connected: false,
      settings: FALLBACK_SETTINGS,
      items: FALLBACK_ITEMS,
      bids: [],
      sales: [],
    };
  }
}

export async function uploadArtworkToSupabase(file) {
  const safeExt = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
  const path = `drops/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${safeExt}`;

  const { error } = await supabase.storage.from('nft-media').upload(path, file, {
    cacheControl: '3600',
    upsert: false,
  });

  if (!error) {
    const { data } = supabase.storage.from('nft-media').getPublicUrl(path);
    if (data?.publicUrl) return data.publicUrl;
  }

  // Fallback: sıkıştırılmış Data URL döndür
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export async function createListingInSupabase(payload) {
  const { data, error } = await supabase
    .from('marketplace_items')
    .insert([payload])
    .select('*')
    .single();
  if (error) throw error;
  return data;
}

export async function insertBidInSupabase(bidPayload) {
  const { data, error } = await supabase
    .from('marketplace_bids')
    .insert([bidPayload])
    .select('*')
    .single();
  if (error) throw error;
  return data;
}

export async function recordSaleInSupabase({ item, salePayload, nextOwner }) {
  const { data: saleRow, error: saleErr } = await supabase
    .from('marketplace_sales')
    .insert([salePayload])
    .select('*')
    .single();
  if (saleErr) throw saleErr;

  if (item?.id) {
    await supabase
      .from('marketplace_items')
      .update({
        owner_wallet: nextOwner,
        is_sold: item.sale_type !== 'hybrid',
      })
      .eq('id', item.id);
  }
  return saleRow;
}

export async function incrementLikeInSupabase(item) {
  const nextLikes = Number(item.likes_count || 0) + 1;
  const { data, error } = await supabase
    .from('marketplace_items')
    .update({ likes_count: nextLikes })
    .eq('id', item.id)
    .select('*')
    .single();
  if (error) throw error;
  return data;
}

export async function saveSettingsInSupabase(settingsPayload) {
  const { data, error } = await supabase
    .from('marketplace_settings')
    .upsert([{ id: 1, ...settingsPayload, updated_at: new Date().toISOString() }])
    .select('*')
    .single();
  if (error) throw error;
  return data;
}
