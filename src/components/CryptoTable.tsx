import React, { useState, useMemo } from 'react';
import { CryptoAsset, SortField, SortDirection, FilterOptions, Timeframe } from '@/types/crypto';
import { CryptoTableHeader } from './CryptoTableHeader';
import { CryptoTableRow } from './CryptoTableRow';
import { TimeframeSelector } from './TimeframeSelector';

interface CryptoTableProps {
  assets: CryptoAsset[];
  filters: FilterOptions;
}

export const CryptoTable: React.FC<CryptoTableProps> = ({ assets, filters }) => {
  const [sortField, setSortField] = useState<SortField>('rank');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [timeframe, setTimeframe] = useState<Timeframe>('24h');

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const filteredAndSortedAssets = useMemo(() => {
    let result = [...assets];

    // Apply search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      result = result.filter(
        asset =>
          asset.name.toLowerCase().includes(searchLower) ||
          asset.symbol.toLowerCase().includes(searchLower)
      );
    }

    // Apply price change filter
    if (filters.priceChangeFilter === 'gainers') {
      result = result.filter(asset => asset.priceChange24h > 0);
    } else if (filters.priceChangeFilter === 'losers') {
      result = result.filter(asset => asset.priceChange24h < 0);
    }

    // Apply sorting
    result.sort((a, b) => {
      let comparison = 0;
      
      switch (sortField) {
        case 'rank':
          comparison = a.rank - b.rank;
          break;
        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
        case 'price':
          comparison = a.price - b.price;
          break;
        case 'priceChange1h':
          comparison = a.priceChange1h - b.priceChange1h;
          break;
        case 'priceChange24h':
          comparison = a.priceChange24h - b.priceChange24h;
          break;
        case 'priceChange7d':
          comparison = a.priceChange7d - b.priceChange7d;
          break;
        case 'marketCap':
          comparison = a.marketCap - b.marketCap;
          break;
        case 'volume24h':
          comparison = a.volume24h - b.volume24h;
          break;
      }

      return sortDirection === 'asc' ? comparison : -comparison;
    });

    return result;
  }, [assets, filters, sortField, sortDirection]);

  return (
    <div className="glass-card overflow-hidden">
      <div className="flex items-center justify-between p-4 border-b border-border/30">
        <h2 className="text-sm font-medium text-muted-foreground">
          Таймфрейм графика
        </h2>
        <TimeframeSelector 
          selectedTimeframe={timeframe} 
          onTimeframeChange={setTimeframe} 
        />
      </div>
      
      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full min-w-[900px]">
          <CryptoTableHeader
            sortField={sortField}
            sortDirection={sortDirection}
            onSort={handleSort}
          />
          <tbody>
            {filteredAndSortedAssets.map((asset, index) => (
              <CryptoTableRow 
                key={asset.id} 
                asset={asset} 
                index={index} 
                timeframe={timeframe}
              />
            ))}
          </tbody>
        </table>
      </div>
      
      {filteredAndSortedAssets.length === 0 && (
        <div className="py-12 text-center text-muted-foreground">
          Криптовалюты не найдены
        </div>
      )}
    </div>
  );
};
