import type { CSSProperties, ReactNode } from 'react';
import { cn } from '../../lib/format';

/* ─────────────────────────────────────────────────────────────
   Skeleton primitives. Sizes are given with the same Tailwind
   classes the real UI uses (height = the text's line-height), so
   a skeleton occupies exactly the space of the content it stands in for.
   ───────────────────────────────────────────────────────────── */

type Tone = 'light' | 'dark';

interface SkeletonProps {
  className?: string;
  /** `dark` for placeholders that sit on navy surfaces. */
  tone?: Tone;
  style?: CSSProperties;
}

/** Shimmering block. Give it a height and width with utility classes. */
export function Skeleton({ className, tone = 'light', style }: SkeletonProps) {
  return <span aria-hidden className={cn('skeleton block rounded', tone === 'dark' && 'skeleton-dark', className)} style={style} />;
}

/**
 * A text line: the outer box has the text's line-height, the bar inside is
 * slightly shorter, just like glyphs inside a line box.
 */
export function SkeletonLine({ lh = 'h-5', w = 'w-full', tone, className }: { lh?: string; w?: string; tone?: Tone; className?: string }) {
  return (
    <span aria-hidden className={cn('flex items-center', lh, w, className)}>
      <Skeleton tone={tone} className="h-[70%] w-full rounded-[4px]" />
    </span>
  );
}

/** Paragraph placeholder; the last line is shorter. */
export function SkeletonText({ lines = 3, lh = 'h-5', lastWidth = 'w-2/3', tone, className }: { lines?: number; lh?: string; lastWidth?: string; tone?: Tone; className?: string }) {
  return (
    <span aria-hidden className={cn('block', className)}>
      {Array.from({ length: lines }, (_, i) => (
        <SkeletonLine key={i} lh={lh} tone={tone} w={i === lines - 1 && lines > 1 ? lastWidth : 'w-full'} />
      ))}
    </span>
  );
}

export function SkeletonCircle({ className, tone }: { className?: string; tone?: Tone }) {
  return <Skeleton tone={tone} className={cn('rounded-full', className)} />;
}

/**
 * Table placeholder that keeps the real header row (static labels) and
 * draws `rows` body rows at the real row height.
 */
export function SkeletonTable({
  headers,
  rows,
  rowClass,
  headClass,
  tableClass,
  cellWidths,
  footer = true,
  footerClass = 'py-4',
}: {
  headers: { label: string; className?: string }[];
  rows: number;
  rowClass: string;
  headClass: string;
  tableClass: string;
  /** Width class for the bar in each column. */
  cellWidths?: string[];
  footer?: boolean;
  /** Vertical padding of the real footer row. */
  footerClass?: string;
}) {
  return (
    <div className="overflow-x-auto">
      <table className={tableClass} aria-hidden>
        <thead>
          <tr className={headClass}>
            {headers.map((h, i) => (
              <th key={i} className={h.className}>{h.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }, (_, r) => (
            <tr key={r} className={rowClass}>
              {headers.map((h, c) => (
                <td key={c} className={h.className}>
                  <SkeletonLine lh="h-4" w={cellWidths?.[c] ?? 'w-3/4'} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        {footer && (
          <tfoot>
            <tr className="bg-[#f8fafd]">
              <td colSpan={headers.length} className={cn('pl-6', footerClass)}><SkeletonLine lh="h-5" w="w-40" /></td>
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}

/** Wraps skeleton content so assistive tech hears one "Loading…" instead of nothing. */
export function SkeletonRegion({ label = 'Loading content', children, className }: { label?: string; children: ReactNode; className?: string }) {
  return (
    <div role="status" aria-busy="true" aria-live="polite" className={className}>
      <span className="sr-only">{label}…</span>
      {children}
    </div>
  );
}
