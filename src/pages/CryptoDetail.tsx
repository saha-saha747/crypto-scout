import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, TrendingUp, TrendingDown, Activity, DollarSign, BarChart3, Coins, CandlestickChart as CandleIcon, LineChart as LineIcon } from 'lucide-react';
import { mockCryptoAssets } from '@/data/mockCryptoData';
import { formatPrice, formatCurrency, formatPercentage } from '@/lib/formatters';
import { Timeframe } from '@/types/crypto';
import { TimeframeSelector } from '@/components/TimeframeSelector';
import { InteractiveChart } from '@/components/InteractiveChart';
import { CandlestickChart } from '@/components/CandlestickChart';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const CryptoDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [timeframe, setTimeframe] = useState<Timeframe>('24h');
  const [chartType, setChartType] = useState<'line' | 'candle'>('candle');

  const asset = mockCryptoAssets.find(a => a.id === id);

  if (!asset) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground mb-4">Криптовалюта не найдена</h1>
          <Button onClick={() => navigate('/')} variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Вернуться к списку
          </Button>
        </div>
      </div>
    );
  }

  const sparklineData = asset.sparklineData[timeframe];
  const isPositive = sparklineData[sparklineData.length - 1] >= sparklineData[0];

  const stats = [
    { 
      label: 'Рыночная капитализация', 
      value: formatCurrency(asset.marketCap), 
      icon: DollarSign,
      color: 'text-primary'
    },
    { 
      label: 'Объём за 24ч', 
      value: formatCurrency(asset.volume24h), 
      icon: BarChart3,
      color: 'text-muted-foreground'
    },
    { 
      label: 'В обращении', 
      value: `${(asset.circulatingSupply / 1e6).toFixed(2)}M ${asset.symbol}`, 
      icon: Coins,
      color: 'text-muted-foreground'
    },
    { 
      label: 'Изменение 24ч', 
      value: formatPercentage(asset.priceChange24h), 
      icon: Activity,
      color: asset.priceChange24h >= 0 ? 'text-up' : 'text-down'
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/30 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/')}
            className="mb-4"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Назад к списку
          </Button>
          
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <div className="h-14 w-14 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-3xl border border-border/50">
                {asset.icon}
              </div>
              <div>
                <div className="flex items-center gap-3">
                  <h1 className="text-2xl font-bold text-foreground">{asset.name}</h1>
                  <span className="text-sm font-mono text-muted-foreground bg-muted/50 px-2 py-1 rounded">
                    {asset.symbol}
                  </span>
                  <span className="text-xs font-mono text-muted-foreground">
                    #{asset.rank}
                  </span>
                </div>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-3xl font-mono font-bold text-foreground">
                    {formatPrice(asset.price)}
                  </span>
                  <span className={`flex items-center gap-1 font-mono text-lg ${isPositive ? 'text-up' : 'text-down'}`}>
                    {isPositive ? <TrendingUp className="h-5 w-5" /> : <TrendingDown className="h-5 w-5" />}
                    {formatPercentage(asset.priceChange24h)}
                  </span>
                </div>
              </div>
            </div>
            
            <TimeframeSelector 
              selectedTimeframe={timeframe} 
              onTimeframeChange={setTimeframe} 
            />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        {/* Chart */}
        <Card className="mb-6 glass-card">
          <CardHeader className="pb-2 flex-row items-center justify-between space-y-0">
            <CardTitle className="text-lg font-medium">График цены</CardTitle>
            <div className="inline-flex items-center rounded-md border border-border/50 bg-muted/30 p-0.5">
              <button
                onClick={() => setChartType('line')}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded transition-colors ${
                  chartType === 'line'
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <LineIcon className="h-3.5 w-3.5" />
                Линия
              </button>
              <button
                onClick={() => setChartType('candle')}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded transition-colors ${
                  chartType === 'candle'
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <CandleIcon className="h-3.5 w-3.5" />
                Свечи
              </button>
            </div>
          </CardHeader>
          <CardContent>
            {chartType === 'line' ? (
              <InteractiveChart
                data={sparklineData}
                isPositive={isPositive}
                symbol={asset.symbol}
                basePrice={asset.price}
              />
            ) : (
              <CandlestickChart
                data={sparklineData}
                symbol={asset.symbol}
                basePrice={asset.price}
                timeframe={timeframe}
              />
            )}
          </CardContent>
        </Card>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {stats.map((stat, index) => (
            <Card key={index} className="glass-card">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-muted/50 flex items-center justify-center">
                    <stat.icon className={`h-5 w-5 ${stat.color}`} />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">{stat.label}</p>
                    <p className={`text-lg font-mono font-semibold ${stat.color}`}>
                      {stat.value}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Price Changes */}
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="text-lg font-medium">Изменение цены</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-4 rounded-lg bg-muted/30">
                <p className="text-sm text-muted-foreground mb-1">1 час</p>
                <p className={`text-xl font-mono font-bold ${asset.priceChange1h >= 0 ? 'text-up' : 'text-down'}`}>
                  {formatPercentage(asset.priceChange1h)}
                </p>
              </div>
              <div className="text-center p-4 rounded-lg bg-muted/30">
                <p className="text-sm text-muted-foreground mb-1">24 часа</p>
                <p className={`text-xl font-mono font-bold ${asset.priceChange24h >= 0 ? 'text-up' : 'text-down'}`}>
                  {formatPercentage(asset.priceChange24h)}
                </p>
              </div>
              <div className="text-center p-4 rounded-lg bg-muted/30">
                <p className="text-sm text-muted-foreground mb-1">7 дней</p>
                <p className={`text-xl font-mono font-bold ${asset.priceChange7d >= 0 ? 'text-up' : 'text-down'}`}>
                  {formatPercentage(asset.priceChange7d)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default CryptoDetail;
