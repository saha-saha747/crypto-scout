import React from 'react';
import { Timeframe } from '@/types/crypto';

interface TimeframeSelectorProps {
  selectedTimeframe: Timeframe;
  onTimeframeChange: (timeframe: Timeframe) => void;
}

const timeframes: { value: Timeframe; label: string }[] = [
  { value: '1m', label: '1м' },
  { value: '15m', label: '15м' },
  { value: '30m', label: '30м' },
  { value: '1h', label: '1ч' },
  { value: '4h', label: '4ч' },
  { value: '24h', label: '24ч' },
];

export const TimeframeSelector: React.FC<TimeframeSelectorProps> = ({
  selectedTimeframe,
  onTimeframeChange,
}) => {
  return (
    <div className="flex items-center gap-1 p-1 bg-card/50 rounded-lg border border-border/50">
      {timeframes.map(({ value, label }) => (
        <button
          key={value}
          onClick={() => onTimeframeChange(value)}
          className={`
            px-3 py-1.5 text-xs font-medium rounded-md transition-all duration-200
            ${selectedTimeframe === value
              ? 'bg-primary text-primary-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
            }
          `}
        >
          {label}
        </button>
      ))}
    </div>
  );
};
