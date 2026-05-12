import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ComposedChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { Timeframe } from '@/types/crypto';
import { Loader2, WifiOff } from 'lucide-react';

interface CandlestickChartProps {
  data?: number[];
  symbol: string;
  basePrice?: number;
  timeframe?: Timeframe;
}

interface Candle {
  time: string;
  ts: number;
  open: number;
  close: number;
  high: number;
  low: number;
  bodyBase: number;
  bodyHeight: number;
  wickRange: [number, number];
  isUp: boolean;
}

const UP_COLOR = 'hsl(142, 76%, 45%)';
const DOWN_COLOR = 'hsl(0, 84%, 60%)';

const formatPrice = (value: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: value < 1 ? 6 : 2,
  }).format(value);

const CandleShape = (props: any) => {
  const { x, width, payload, yAxis } = props;
  const candle: Candle = payload;
  if (!candle) return null;
  const color = candle.isUp ? UP_COLOR : DOWN_COLOR;
  const scale = yAxis?.scale;
  if (!scale) return null;
  const wickTop = scale(candle.high);
  const wickBottom = scale(candle.low);
  const bodyTop = scale(Math.max(candle.open, candle.close));
  const bodyBottom = scale(Math.min(candle.open, candle.close));
  const bodyHeight = Math.max(bodyBottom - bodyTop, 1);
  const centerX = x + width / 2;
  return (
    <g>
      <line x1={centerX} x2={centerX} y1={wickTop} y2={wickBottom} stroke={color} strokeWidth={1.5} />
      <rect x={x} y={bodyTop} width={width} height={bodyHeight} fill={color} stroke={color} rx={1} />
    </g>
  );
};

const TF_TO_INTERVAL: Record<Timeframe, string> = {
  '1m': '1m',
  '15m': '15m',
  '30m': '30m',
  '1h': '1h',
  '4h': '4h',
  '24h': '1d',
};

const BINANCE_SYMBOLS = new Set([
  'BTC','ETH','BNB','SOL','XRP','ADA','DOGE','AVAX','DOT','MATIC',
  'LINK','LTC','BCH','ATOM','ETC','XLM','UNI','NEAR','APT','ARB',
  'OP','FIL','ICP','TRX','SHIB','PEPE','WIF','SUI','TON','INJ',
  'TIA','SEI','RNDR','IMX','HBAR','VET','ALGO','FTM','SAND','MANA',
]);

const toBinanceSymbol = (symbol: string) =>
  BINANCE_SYMBOLS.has(symbol.toUpperCase()) ? `${symbol.toUpperCase()}USDT` : null;

const KLINE_LIMIT = 60;

const klineArrayToCandle = (k: any[]): Candle => {
  const open = parseFloat(k[1]);
  const high = parseFloat(k[2]);
  const low = parseFloat(k[3]);
  const close = parseFloat(k[4]);
  const ts = k[0];
  return {
    time: String(ts),
    ts,
    open,
    close,
    high,
    low,
    bodyBase: Math.min(open, close),
    bodyHeight: Math.abs(close - open) || close * 0.0001,
    wickRange: [low, high],
    isUp: close >= open,
  };
};

export const CandlestickChart: React.FC<CandlestickChartProps> = ({
  data,
  symbol,
  basePrice = 0,
  timeframe = '1h',
}) => {
  const binanceSymbol = useMemo(() => toBinanceSymbol(symbol), [symbol]);
  const interval = TF_TO_INTERVAL[timeframe];

  const [candles, setCandles] = useState<Candle[]>([]);
  const [status, setStatus] = useState<'connecting' | 'live' | 'offline' | 'unsupported'>(
    binanceSymbol ? 'connecting' : 'unsupported'
  );

  const fallbackCandles = useMemo<Candle[]>(() => {
    if (!data || !data.length || !basePrice) return [];
    const minVal = Math.min(...data);
    const maxVal = Math.max(...data);
    const range = maxVal - minVal || 1;
    const priceRange = basePrice * 0.08;
    const toPrice = (v: number) =>
      basePrice - priceRange / 2 + ((v - minVal) / range) * priceRange;
    const result: Candle[] = [];
    for (let i = 0; i < data.length; i++) {
      const open = i === 0 ? toPrice(data[i]) : toPrice(data[i - 1]);
      const close = toPrice(data[i]);
      const wickAmp = basePrice * 0.005 * (0.5 + Math.random());
      const high = Math.max(open, close) + wickAmp;
      const low = Math.min(open, close) - wickAmp;
      result.push({
        time: `${i}`,
        ts: i,
        open, close, high, low,
        bodyBase: Math.min(open, close),
        bodyHeight: Math.abs(close - open) || basePrice * 0.0005,
        wickRange: [low, high],
        isUp: close >= open,
      });
    }
    return result;
  }, [data, basePrice]);

  useEffect(() => {
    if (!binanceSymbol) {
      setCandles(fallbackCandles);
      setStatus('unsupported');
      return;
    }
    let cancelled = false;
    setStatus('connecting');
    setCandles([]);

    (async () => {
      try {
        const res = await fetch(
          `https://api.binance.com/api/v3/klines?symbol=${binanceSymbol}&interval=${interval}&limit=${KLINE_LIMIT}`
        );
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = (await res.json()) as any[][];
        if (cancelled) return;
        setCandles(json.map(klineArrayToCandle));
      } catch (e) {
        console.error('Binance klines failed', e);
        if (!cancelled) {
          setCandles(fallbackCandles);
          setStatus('offline');
        }
      }
    })();

    const wsUrl = `wss://stream.binance.com:9443/ws/${binanceSymbol.toLowerCase()}@kline_${interval}`;
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => { if (!cancelled) setStatus('live'); };
    ws.onerror = () => { if (!cancelled) setStatus('offline'); };
    ws.onclose = () => { if (!cancelled) setStatus((s) => (s === 'live' ? 'offline' : s)); };
    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        const k = msg.k;
        if (!k) return;
        const o = parseFloat(k.o), c = parseFloat(k.c), h = parseFloat(k.h), l = parseFloat(k.l);
        const candle: Candle = {
          time: String(k.t),
          ts: k.t,
          open: o, close: c, high: h, low: l,
          bodyBase: Math.min(o, c),
          bodyHeight: Math.abs(c - o) || c * 0.0001,
          wickRange: [l, h],
          isUp: c >= o,
        };
        setCandles((prev) => {
          if (!prev.length) return [candle];
          const last = prev[prev.length - 1];
          if (last.ts === candle.ts) {
            const next = prev.slice();
            next[next.length - 1] = candle;
            return next;
          }
          const next = [...prev, candle];
          if (next.length > KLINE_LIMIT) next.shift();
          return next;
        });
      } catch (e) {
        console.error('WS parse error', e);
      }
    };

    return () => {
      cancelled = true;
      try { ws.close(); } catch {}
    };
  }, [binanceSymbol, interval, fallbackCandles]);

  const yDomain = useMemo<[number, number]>(() => {
    if (!candles.length) return [0, 1];
    const lows = candles.map((c) => c.low);
    const highs = candles.map((c) => c.high);
    const min = Math.min(...lows);
    const max = Math.max(...highs);
    const pad = (max - min) * 0.1 || max * 0.01;
    return [min - pad, max + pad];
  }, [candles]);

  const formatTime = (ts: number) => {
    const d = new Date(ts);
    if (interval === '1d') return `${d.getDate()}/${d.getMonth() + 1}`;
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const c: Candle = payload[0].payload;
      const colorCls = c.isUp ? 'text-up' : 'text-down';
      return (
        <div className="bg-card border border-border rounded-lg p-3 shadow-lg space-y-1 text-xs font-mono">
          {c.ts > 1e9 && (
            <div className="text-muted-foreground pb-1 border-b border-border/50">
              {new Date(c.ts).toLocaleString()}
            </div>
          )}
          <div className="flex justify-between gap-6"><span className="text-muted-foreground">O</span><span>{formatPrice(c.open)}</span></div>
          <div className="flex justify-between gap-6"><span className="text-muted-foreground">H</span><span>{formatPrice(c.high)}</span></div>
          <div className="flex justify-between gap-6"><span className="text-muted-foreground">L</span><span>{formatPrice(c.low)}</span></div>
          <div className="flex justify-between gap-6"><span className="text-muted-foreground">C</span><span className={colorCls}>{formatPrice(c.close)}</span></div>
          <div className="text-muted-foreground pt-1 border-t border-border/50">{symbol}</div>
        </div>
      );
    }
    return null;
  };

  const StatusBadge = () => {
    if (status === 'live') {
      return (
        <div className="flex items-center gap-1.5 text-xs text-up font-mono">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-up opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-up" />
          </span>
          LIVE · Binance
        </div>
      );
    }
    if (status === 'connecting') {
      return (
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-mono">
          <Loader2 className="h-3 w-3 animate-spin" /> Подключение к Binance…
        </div>
      );
    }
    if (status === 'offline') {
      return (
        <div className="flex items-center gap-1.5 text-xs text-down font-mono">
          <WifiOff className="h-3 w-3" /> Нет связи с Binance
        </div>
      );
    }
    return (
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-mono">
        <WifiOff className="h-3 w-3" /> Демо-данные ({symbol} нет на Binance)
      </div>
    );
  };

  return (
    <div className="w-full">
      <div className="flex justify-end mb-2">
        <StatusBadge />
      </div>
      <div className="w-full h-[380px]">
        {!candles.length ? (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin mr-2" />
            Загрузка данных…
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={candles} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} vertical={false} />
              <XAxis
                dataKey="time"
                axisLine={false}
                tickLine={false}
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                tickFormatter={(value) => {
                  const ts = parseInt(value);
                  if (!ts || ts < 1e9) return '';
                  return formatTime(ts);
                }}
                minTickGap={40}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                domain={yDomain}
                tickFormatter={(value) =>
                  value >= 1000 ? `$${(value / 1000).toFixed(1)}K` : `$${value.toFixed(2)}`
                }
                width={70}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(var(--muted) / 0.3)' }} />
              <Bar dataKey="wickRange" shape={<CandleShape />} isAnimationActive={false}>
                {candles.map((c, i) => (
                  <Cell key={i} fill={c.isUp ? UP_COLOR : DOWN_COLOR} />
                ))}
              </Bar>
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};
