export interface CryptoAsset {
  id: string;
  rank: number;
  symbol: string;
  name: string;
  price: number;
  priceChange1h: number;
  priceChange24h: number;
  priceChange7d: number;
  marketCap: number;
  volume24h: number;
  circulatingSupply: number;
  sparklineData: number[];
  icon: string;
}

export interface MarketStats {
  totalMarketCap: number;
  totalVolume24h: number;
  btcDominance: number;
  ethDominance: number;
  totalCryptos: number;
  marketCapChange24h: number;
}

export type SortField = 'rank' | 'name' | 'price' | 'priceChange1h' | 'priceChange24h' | 'priceChange7d' | 'marketCap' | 'volume24h';
export type SortDirection = 'asc' | 'desc';

export interface FilterOptions {
  search: string;
  minPrice: number | null;
  maxPrice: number | null;
  minMarketCap: number | null;
  priceChangeFilter: 'all' | 'gainers' | 'losers';
}
