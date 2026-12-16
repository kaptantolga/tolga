// Aralık 2026 referans kurları (gösterge niteliğinde TL / USD dönüşümü)
export const RATES_TO_TRY = {
  USDT: 51.28,
  ETH: 158400,
  POL: 14.6,
};

export const RATES_TO_USD = {
  USDT: 1.0,
  ETH: 3088.9,
  POL: 0.285,
};

export const SUPPORTED_CHAINS = {
  Polygon: {
    chainIdHex: '0x89',
    chainIdDec: 137,
    name: 'Polygon Mainnet',
    nativeSymbol: 'POL',
    gasLabel: '~0,002 $ Gas',
    rpcUrl: 'https://polygon-rpc.com',
    explorer: 'https://polygonscan.com',
    badgeClass: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
  },
  Base: {
    chainIdHex: '0x2105',
    chainIdDec: 8453,
    name: 'Base Mainnet',
    nativeSymbol: 'ETH',
    gasLabel: '~0,004 $ Gas',
    rpcUrl: 'https://mainnet.base.org',
    explorer: 'https://basescan.org',
    badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  },
  Ethereum: {
    chainIdHex: '0x1',
    chainIdDec: 1,
    name: 'Ethereum Mainnet',
    nativeSymbol: 'ETH',
    gasLabel: '~1,80 $ Gas',
    rpcUrl: 'https://eth.llamarpc.com',
    explorer: 'https://etherscan.io',
    badgeClass: 'bg-slate-500/20 text-slate-200 border-slate-500/35',
  },
};

export function shortenAddress(addr = '') {
  if (!addr) return '';
  if (!addr.startsWith('0x') || addr.length < 12) return addr;
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

export function resolveAssetUrl(url = '') {
  if (!url) return '';
  if (/^(https?:|data:|blob:)/i.test(url)) return url;
  const clean = url.replace(/^\.?\//, '');
  const base = import.meta.env.BASE_URL || './';
  return `${base.endsWith('/') ? base : `${base}/`}${clean}`;
}

export function formatCrypto(amount, currency = 'USDT') {
  const num = Number(amount || 0);
  if (currency === 'ETH') {
    return `${num.toFixed(num < 0.1 ? 4 : 3)} ETH`;
  }
  return `${num.toLocaleString('tr-TR', { maximumFractionDigits: 2 })} ${currency}`;
}

export function estimateTry(amount, currency = 'USDT') {
  const rate = RATES_TO_TRY[currency] || RATES_TO_TRY.USDT;
  const val = Number(amount || 0) * rate;
  return val.toLocaleString('tr-TR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
}

export function toUsdtEquivalent(amount, currency = 'USDT') {
  const rate = RATES_TO_USD[currency] || 1;
  return Number(amount || 0) * rate;
}

export function hasInjectedWallet() {
  return typeof window !== 'undefined' && Boolean(window.ethereum);
}

export async function connectBrowserWallet() {
  if (!hasInjectedWallet()) {
    throw new Error('NO_METAMASK');
  }
  const accounts = await window.ethereum.request({
    method: 'eth_requestAccounts',
  });
  const chainIdHex = await window.ethereum.request({
    method: 'eth_chainId',
  });
  if (!accounts || accounts.length === 0) {
    throw new Error('Cüzdan hesabı seçilmedi.');
  }
  return {
    address: accounts[0],
    chainIdHex,
    mode: 'metamask',
  };
}

export async function switchEvmChain(chainKey = 'Polygon') {
  const target = SUPPORTED_CHAINS[chainKey] || SUPPORTED_CHAINS.Polygon;
  if (!hasInjectedWallet()) return target.chainIdHex;

  try {
    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: target.chainIdHex }],
    });
  } catch (err) {
    if (err && err.code === 4902) {
      await window.ethereum.request({
        method: 'wallet_addEthereumChain',
        params: [
          {
            chainId: target.chainIdHex,
            chainName: target.name,
            nativeCurrency: {
              name: target.nativeSymbol,
              symbol: target.nativeSymbol,
              decimals: 18,
            },
            rpcUrls: [target.rpcUrl],
            blockExplorerUrls: [target.explorer],
          },
        ],
      });
    } else {
      throw err;
    }
  }
  return target.chainIdHex;
}

export async function signMarketplaceReceipt({ wallet, itemTitle, amount, currency }) {
  // Gerçek MetaMask bağlıysa gerçek kriptografik imza (personal_sign, 0 gas ücreti) alır;
  // demo cüzdandaysa simüle edilmiş zincir üstü işlem özeti üretir.
  const timestamp = new Date().toISOString();
  if (wallet?.mode === 'metamask' && hasInjectedWallet()) {
    const message = `TroiaMint Satın Alma Onayı\nEser: ${itemTitle}\nTutar: ${amount} ${currency}\nAlıcı: ${wallet.address}\nTarih: ${timestamp}`;
    const sig = await window.ethereum.request({
      method: 'personal_sign',
      params: [message, wallet.address],
    });
    return `0x${sig.replace(/^0x/, '').slice(0, 64)}`;
  }

  const randomHex = Array.from({ length: 64 }, () =>
    Math.floor(Math.random() * 16).toString(16),
  ).join('');
  return `0x${randomHex}`;
}
