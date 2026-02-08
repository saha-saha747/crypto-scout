import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CryptoAsset, Timeframe } from '@/types/crypto';
import { Sparkline } from './Sparkline';
import { formatPrice, formatCurrency, formatPercentage } from '@/lib/formatters';

interface CryptoTableRowProps {
  asset: CryptoAsset;
  index: number;
  timeframe: Timeframe;
}

const PriceChange: React.FC<{ value: number }> = ({ value }) => {
  const isPositive = value >= 0;
  return (
    <span className={`font-mono text-sm ${isPositive ? 'text-up' : 'text-down'}`}>
      {formatPercentage(value)}
    </span>
  );
};

export const CryptoTableRow: React.FC<CryptoTableRowProps> = ({ asset, index, timeframe }) => {
  const navigate = useNavigate();
  const sparklineData = asset.sparklineData[timeframe];
  const isPositive = sparklineData[sparklineData.length - 1] >= sparklineData[0];

  const handleClick = () => {
    navigate(`/crypto/${asset.id}`);
  };

  return (
    <tr 
      className="table-row-hover border-b border-border/30 animate-fade-in cursor-pointer"
      style={{ animationDelay: `${index * 30}ms` }}
      onClick={handleClick}
    >
      <td className="px-4 py-4 text-sm text-muted-foreground font-mono">
        {asset.rank}
      </td>
      <td className="px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-lg border border-border/50">
            {asset.icon}
          </div>
          <div>
            <div className="font-medium text-foreground">{asset.name}</div>
            <div className="text-xs text-muted-foreground font-mono">{asset.symbol}</div>
          </div>
        </div>
      </td>
      <td className="px-4 py-4 text-right">
        <span className="font-mono font-medium">{formatPrice(asset.price)}</span>
      </td>
      <td className="px-4 py-4 text-right">
        <PriceChange value={asset.priceChange1h} />
      </td>
      <td className="px-4 py-4 text-right">
        <PriceChange value={asset.priceChange24h} />
      </td>
      <td className="px-4 py-4 text-right">
        <PriceChange value={asset.priceChange7d} />
      </td>
      <td className="px-4 py-4 text-right">
        <span className="font-mono text-sm">{formatCurrency(asset.marketCap)}</span>
      </td>
      <td className="px-4 py-4 text-right">
        <span className="font-mono text-sm text-muted-foreground">{formatCurrency(asset.volume24h)}</span>
      </td>
      <td className="px-4 py-4 text-right">
        <div className="flex justify-end">
          <Sparkline 
            data={sparklineData} 
            width={100} 
            height={32} 
            isPositive={isPositive}
          />
        </div>
      </td>
    </tr>
  );
};
