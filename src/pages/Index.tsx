import React, { useState } from 'react';
import { Header } from '@/components/Header';
import { MarketStatsBar } from '@/components/MarketStatsBar';
import { SearchAndFilters } from '@/components/SearchAndFilters';
import { CryptoTable } from '@/components/CryptoTable';
import { mockCryptoAssets, mockMarketStats } from '@/data/mockCryptoData';
import { FilterOptions } from '@/types/crypto';

const Index = () => {
  const [filters, setFilters] = useState<FilterOptions>({
    search: '',
    minPrice: null,
    maxPrice: null,
    minMarketCap: null,
    priceChangeFilter: 'all',
  });

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-6">
        <MarketStatsBar stats={mockMarketStats} />
        <SearchAndFilters filters={filters} onFiltersChange={setFilters} />
        <CryptoTable assets={mockCryptoAssets} filters={filters} />
      </main>

      <footer className="border-t border-border/50 py-6 mt-12">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>© 2024 CryptoScreener. Данные представлены для демонстрации.</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
