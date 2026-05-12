import React, { useMemo } from 'react';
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

interface CandlestickChartProps {
  data: number[];
  symbol: string;
  basePrice: number;
}

interface Candle {
  time: string;
  open: number;
  close: number;
  high: number;
  low: number;
  // for rendering
  bodyBase: number; // min(open, close)
  bodyHeight: number; // |close - open|
  wickRange: [number, number]; // [low, high]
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

// Custom shape: draws the wick (high-low line) and uses default Bar rect for body
const CandleShape = (props: any) => {
  const { x, y, width, height, payload, yAxis } = props;
  const candle: Candle = payload;
  const color = candle.isUp ? UP_COLOR : DOWN_COLOR;

  // Compute wick pixel positions using yAxis scale
  const scale = yAxis?.scale;
  let wickTop = y;
  let wickBottom = y + height;
  if (scale) {
    wickTop = scale(candle.high);
    wickBottom = scale(candle.low);
  }
  const centerX = x + width / 2;

  const bodyHeight = Math.max(height, 1);

  return (
    <g>
      <line
        x1={centerX}
        x2={centerX}
        y1={wickTop}
        y2={wickBottom}
        stroke={color}
        strokeWidth={1}
      />
      <rect
        x={x}
        y={y}
        width={width}
        height={bodyHeight}
        fill={color}
        stroke={color}
      />
    </g>
  );
};

export const CandlestickChart: React.FC<CandlestickChartProps> = ({
  data,
  symbol,
  basePrice,
}) => {
  const candles = useMemo<Candle[]>(() => {
    if (!data.length) return [];
    const minVal = Math.min(...data);
    const maxVal = Math.max(...data);
    const range = maxVal - minVal || 1;
    const priceRange = basePrice * 0.05;
    const toPrice = (v: number) =>
      basePrice - priceRange / 2 + ((v - minVal) / range) * priceRange;

    const result: Candle[] = [];
    for (let i = 0; i < data.length; i++) {
      const open = i === 0 ? toPrice(data[i]) : toPrice(data[i - 1]);
      const close = toPrice(data[i]);
      // Synthesize realistic wick around open/close
      const wickAmp = basePrice * 0.004 * (0.5 + Math.random());
      const high = Math.max(open, close) + wickAmp;
      const low = Math.min(open, close) - wickAmp;
      const isUp = close >= open;
      result.push({
        time: `${i}`,
        open,
        close,
        high,
        low,
        bodyBase: Math.min(open, close),
        bodyHeight: Math.abs(close - open) || basePrice * 0.0005,
        wickRange: [low, high],
        isUp,
      });
    }
    return result;
  }, [data, basePrice]);

  const yDomain = useMemo<[number, number]>(() => {
    if (!candles.length) return [0, 1];
    const lows = candles.map((c) => c.low);
    const highs = candles.map((c) => c.high);
    const min = Math.min(...lows);
    const max = Math.max(...highs);
    const pad = (max - min) * 0.1 || max * 0.01;
    return [min - pad, max + pad];
  }, [candles]);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const c: Candle = payload[0].payload;
      const color = c.isUp ? 'text-up' : 'text-down';
      return (
        <div className="bg-card border border-border rounded-lg p-3 shadow-lg space-y-1 text-xs font-mono">
          <div className="flex justify-between gap-6">
            <span className="text-muted-foreground">O</span>
            <span className="text-foreground">{formatPrice(c.open)}</span>
          </div>
          <div className="flex justify-between gap-6">
            <span className="text-muted-foreground">H</span>
            <span className="text-foreground">{formatPrice(c.high)}</span>
          </div>
          <div className="flex justify-between gap-6">
            <span className="text-muted-foreground">L</span>
            <span className="text-foreground">{formatPrice(c.low)}</span>
          </div>
          <div className="flex justify-between gap-6">
            <span className="text-muted-foreground">C</span>
            <span className={color}>{formatPrice(c.close)}</span>
          </div>
          <div className="text-muted-foreground pt-1 border-t border-border/50">
            {symbol}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full h-[400px]">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={candles}
          margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="hsl(var(--border))"
            opacity={0.3}
            vertical={false}
          />
          <XAxis
            dataKey="time"
            axisLine={false}
            tickLine={false}
            tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
            tickFormatter={(value) => {
              const idx = parseInt(value);
              if (idx % Math.ceil(candles.length / 6) === 0) return `${idx}`;
              return '';
            }}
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
          {/* Invisible spacer to push the body up to bodyBase */}
          <Bar
            dataKey="bodyBase"
            stackId="candle"
            fill="transparent"
            isAnimationActive={false}
          />
          <Bar
            dataKey="bodyHeight"
            stackId="candle"
            shape={<CandleShape />}
            isAnimationActive={false}
          >
            {candles.map((c, i) => (
              <Cell key={i} fill={c.isUp ? UP_COLOR : DOWN_COLOR} />
            ))}
          </Bar>
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
};
