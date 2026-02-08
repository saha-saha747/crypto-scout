import React from 'react';
import { Search, TrendingUp, TrendingDown, Filter } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { FilterOptions } from '@/types/crypto';

interface SearchAndFiltersProps {
  filters: FilterOptions;
  onFiltersChange: (filters: FilterOptions) => void;
}

export const SearchAndFilters: React.FC<SearchAndFiltersProps> = ({
  filters,
  onFiltersChange,
}) => {
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFiltersChange({ ...filters, search: e.target.value });
  };

  const handlePriceFilterChange = (filter: 'all' | 'gainers' | 'losers') => {
    onFiltersChange({ ...filters, priceChangeFilter: filter });
  };

  return (
    <div className="glass-card p-4 mb-6">
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Поиск криптовалюты..."
            value={filters.search}
            onChange={handleSearchChange}
            className="pl-10 bg-background/50 border-border/50 focus:border-primary"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground flex items-center gap-1">
            <Filter className="h-4 w-4" />
            Фильтр:
          </span>
          <div className="flex gap-1">
            <Button
              variant={filters.priceChangeFilter === 'all' ? 'default' : 'outline'}
              size="sm"
              onClick={() => handlePriceFilterChange('all')}
              className="text-xs"
            >
              Все
            </Button>
            <Button
              variant={filters.priceChangeFilter === 'gainers' ? 'default' : 'outline'}
              size="sm"
              onClick={() => handlePriceFilterChange('gainers')}
              className="text-xs gap-1"
            >
              <TrendingUp className="h-3 w-3" />
              Рост
            </Button>
            <Button
              variant={filters.priceChangeFilter === 'losers' ? 'default' : 'outline'}
              size="sm"
              onClick={() => handlePriceFilterChange('losers')}
              className="text-xs gap-1"
            >
              <TrendingDown className="h-3 w-3" />
              Падение
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
