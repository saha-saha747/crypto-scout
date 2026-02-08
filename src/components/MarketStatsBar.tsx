import React from 'react';
import { TrendingUp, TrendingDown, Activity, BarChart3, Coins, PieChart } from 'lucide-react';
import { MarketStats } from '@/types/crypto';
import { formatNumber, formatCurrency } from '@/lib/formatters';

interface MarketStatsBarProps {
  stats: MarketStats;
}

export const MarketStatsBar: React.FC<MarketStatsBarProps> = ({ stats }) => {
  const isPositive = stats.marketCapChange24h >= 0;

  return (
    <div className="glass-card p-4 mb-6">
      <div className="flex flex-wrap items-center justify-between gap-4 text-sm">
        <div className="flex items-center gap-6 flex-wrap">
          <div className="flex items-center gap-2">
            <Coins className="h-4 w-4 text-primary" />
            <span className="text-muted-foreground">Криптовалют:</span>
            <span className="font-mono font-medium">{formatNumber(stats.totalCryptos)}</span>
          </div>

          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-primary" />
            <span className="text-muted-foreground">Рын. кап.:</span>
            <span className="font-mono font-medium">{formatCurrency(stats.totalMarketCap)}</span>
            <span className={`flex items-center gap-0.5 ${isPositive ? 'text-up' : 'text-down'}`}>
              {isPositive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
              <span className="font-mono text-xs">{Math.abs(stats.marketCapChange24h).toFixed(2)}%</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-primary" />
            <span className="text-muted-foreground">Объём 24ч:</span>
            <span className="font-mono font-medium">{formatCurrency(stats.totalVolume24h)}</span>
          </div>

          <div className="flex items-center gap-2">
            <PieChart className="h-4 w-4 text-primary" />
            <span className="text-muted-foreground">BTC:</span>
            <span className="font-mono font-medium">{stats.btcDominance.toFixed(1)}%</span>
            <span className="text-muted-foreground ml-2">ETH:</span>
            <span className="font-mono font-medium">{stats.ethDominance.toFixed(1)}%</span>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-success animate-pulse" />
          <span className="text-xs text-muted-foreground">Live</span>
        </div>
      </div>
    </div>
  );
};
