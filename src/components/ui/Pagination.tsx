import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../../lib/format';
import { Tooltip } from './Tooltip';

interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
  onChange: (page: number) => void;
}

export function Pagination({ page, pageSize, total, onChange }: PaginationProps) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (total === 0) return null;
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
      <p className="text-slate-500">
        Showing <span className="font-semibold text-slate-700">{from}–{to}</span> of <span className="font-semibold text-slate-700">{total}</span>
      </p>
      <div className="flex items-center gap-1">
        <Tooltip content="Previous page" labelOnly>
          <button
            onClick={() => onChange(page - 1)}
            disabled={page === 1}
            className="grid size-9 place-items-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40"
            aria-label="Previous page"
          >
            <ChevronLeft className="size-4" />
          </button>
        </Tooltip>
        {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
          <button
            key={p}
            onClick={() => onChange(p)}
            aria-current={p === page ? 'page' : undefined}
            className={cn(
              'grid size-9 place-items-center rounded-lg text-sm font-semibold',
              p === page ? 'bg-navy-800 text-white' : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50',
            )}
          >
            {p}
          </button>
        ))}
        <Tooltip content="Next page" labelOnly>
          <button
            onClick={() => onChange(page + 1)}
            disabled={page === pages}
            className="grid size-9 place-items-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40"
            aria-label="Next page"
          >
            <ChevronRight className="size-4" />
          </button>
        </Tooltip>
      </div>
    </div>
  );
}
