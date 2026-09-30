import type { ReactNode } from 'react';
import { cn } from '../../lib/format';

export interface TabItem<T extends string> {
  value: T;
  label: ReactNode;
  count?: number;
  icon?: ReactNode;
}

interface TabsProps<T extends string> {
  items: TabItem<T>[];
  value: T;
  onChange: (value: T) => void;
  variant?: 'pill' | 'underline';
  className?: string;
}

export function Tabs<T extends string>({ items, value, onChange, variant = 'pill', className }: TabsProps<T>) {
  if (variant === 'underline') {
    return (
      <div role="tablist" className={cn('flex gap-6 overflow-x-auto border-b border-slate-200', className)}>
        {items.map((t) => (
          <button
            key={t.value}
            role="tab"
            aria-selected={value === t.value}
            onClick={() => onChange(t.value)}
            className={cn(
              '-mb-px inline-flex items-center gap-2 whitespace-nowrap border-b-2 px-1 pb-3 text-sm font-semibold transition-colors',
              value === t.value ? 'border-gold-400 text-navy-900' : 'border-transparent text-slate-500 hover:text-slate-800',
            )}
          >
            {t.icon}
            {t.label}
            {t.count !== undefined && <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600">{t.count}</span>}
          </button>
        ))}
      </div>
    );
  }
  return (
    <div role="tablist" className={cn('inline-flex flex-wrap gap-1 rounded-2xl bg-slate-100 p-1', className)}>
      {items.map((t) => (
        <button
          key={t.value}
          role="tab"
          aria-selected={value === t.value}
          onClick={() => onChange(t.value)}
          className={cn(
            'inline-flex items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-sm font-semibold transition-all',
            value === t.value ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-500 hover:text-slate-800',
          )}
        >
          {t.icon}
          {t.label}
          {t.count !== undefined && (
            <span className={cn('rounded-full px-1.5 text-[11px]', value === t.value ? 'bg-navy-100 text-navy-700' : 'bg-slate-200 text-slate-600')}>
              {t.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
