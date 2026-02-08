import React from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';
import { SortField, SortDirection } from '@/types/crypto';

interface CryptoTableHeaderProps {
  sortField: SortField;
  sortDirection: SortDirection;
  onSort: (field: SortField) => void;
}

interface HeaderCellProps {
  field: SortField;
  label: string;
  sortField: SortField;
  sortDirection: SortDirection;
  onSort: (field: SortField) => void;
  align?: 'left' | 'right';
  className?: string;
}

const HeaderCell: React.FC<HeaderCellProps> = ({ 
  field, 
  label, 
  sortField, 
  sortDirection, 
  onSort,
  align = 'right',
  className = ''
}) => {
  const isActive = sortField === field;
  
  return (
    <th 
      className={`px-4 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider cursor-pointer hover:text-foreground transition-colors ${align === 'left' ? 'text-left' : 'text-right'} ${className}`}
      onClick={() => onSort(field)}
    >
      <div className={`flex items-center gap-1 ${align === 'right' ? 'justify-end' : ''}`}>
        <span>{label}</span>
        <div className="flex flex-col">
          <ChevronUp 
            className={`h-3 w-3 -mb-1 ${isActive && sortDirection === 'asc' ? 'text-primary' : 'text-muted-foreground/30'}`} 
          />
          <ChevronDown 
            className={`h-3 w-3 ${isActive && sortDirection === 'desc' ? 'text-primary' : 'text-muted-foreground/30'}`} 
          />
        </div>
      </div>
    </th>
  );
};

export const CryptoTableHeader: React.FC<CryptoTableHeaderProps> = ({
  sortField,
  sortDirection,
  onSort
}) => {
  return (
    <thead className="border-b border-border/50 bg-card/50 sticky top-0 z-10">
      <tr>
        <HeaderCell 
          field="rank" 
          label="#" 
          sortField={sortField} 
          sortDirection={sortDirection} 
          onSort={onSort}
          align="left"
          className="w-16"
        />
        <HeaderCell 
          field="name" 
          label="Монета" 
          sortField={sortField} 
          sortDirection={sortDirection} 
          onSort={onSort}
          align="left"
          className="min-w-[200px]"
        />
        <HeaderCell 
          field="price" 
          label="Цена" 
          sortField={sortField} 
          sortDirection={sortDirection} 
          onSort={onSort}
        />
        <HeaderCell 
          field="priceChange1h" 
          label="1ч" 
          sortField={sortField} 
          sortDirection={sortDirection} 
          onSort={onSort}
        />
        <HeaderCell 
          field="priceChange24h" 
          label="24ч" 
          sortField={sortField} 
          sortDirection={sortDirection} 
          onSort={onSort}
        />
        <HeaderCell 
          field="priceChange7d" 
          label="7д" 
          sortField={sortField} 
          sortDirection={sortDirection} 
          onSort={onSort}
        />
        <HeaderCell 
          field="marketCap" 
          label="Рын. кап." 
          sortField={sortField} 
          sortDirection={sortDirection} 
          onSort={onSort}
        />
        <HeaderCell 
          field="volume24h" 
          label="Объём 24ч" 
          sortField={sortField} 
          sortDirection={sortDirection} 
          onSort={onSort}
        />
        <th className="px-4 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider text-right">
          7д График
        </th>
      </tr>
    </thead>
  );
};
