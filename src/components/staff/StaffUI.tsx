import type { ComponentType, ReactNode, SelectHTMLAttributes } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { cn } from '../../lib/format';

/* ─────────────────────────────────────────────────────────────
   Shared blocks for the staff panels (Figma: OASIS-Wireframes,
   Admin / Registrar / Accounting frames).
   ───────────────────────────────────────────────────────────── */

/** 1280px page column used by every staff screen. */
export function StaffPage({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('mx-auto w-full max-w-[1280px] space-y-6 px-4 py-6 sm:px-6', className)}>{children}</div>;
}

/** Navy banner at the top of each dashboard. */
export function HeroBanner({ title, subtitle, right }: { title: ReactNode; subtitle: ReactNode; right?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-primary px-6 py-5 sm:px-8">
      <div>
        <h1 className="font-display text-xl leading-7 font-bold text-white">{title}</h1>
        <p className="pt-0.5 text-sm leading-[22px] text-white/50">{subtitle}</p>
      </div>
      {right}
    </div>
  );
}

/** Title row for list pages ("Inquiries · 4 open · 7 total" + primary action). */
export function PageHead({ title, subtitle, action }: { title: ReactNode; subtitle?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="font-display text-lg leading-7 font-bold text-primary">{title}</h1>
        {subtitle && <p className="text-xs leading-4 text-hint">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

/** White rounded panel with the hairline border. */
export function Panel({ className, children, title, right, flush }: { className?: string; children: ReactNode; title?: ReactNode; right?: ReactNode; flush?: boolean }) {
  return (
    <section className={cn('rounded-[10px] border border-primary/[0.08] bg-white', !flush && 'p-5', className)}>
      {title && (
        <div className={cn('flex items-center justify-between gap-3', flush ? 'border-b border-primary/[0.06] px-5 py-4' : 'pb-4')}>
          <h2 className="text-sm leading-5 font-bold text-primary">{title}</h2>
          {right}
        </div>
      )}
      {children}
    </section>
  );
}

const iconTones = {
  navy: 'bg-primary/[0.08] text-primary',
  blue: 'bg-blue-50 text-link',
  amber: 'bg-amber-50 text-amber-600',
  emerald: 'bg-emerald-50 text-emerald-600',
  red: 'bg-red-50 text-red-600',
  purple: 'bg-purple-50 text-purple-600',
} as const;
export type IconTone = keyof typeof iconTones;

/** Stat tile with an icon box (dashboard top row). */
export function StatCard({ icon: Icon, tone, value, label, hint, size = 'md' }: { icon: ComponentType<{ className?: string }>; tone: IconTone; value: ReactNode; label: string; hint?: ReactNode; size?: 'md' | 'sm' }) {
  return (
    <div className={cn('flex items-center rounded-[10px] border border-primary/[0.08] bg-white', size === 'md' ? 'gap-4 p-5' : 'gap-3 p-4')}>
      <span className={cn('grid shrink-0 place-items-center rounded-[10px]', size === 'md' ? 'size-10' : 'size-9', iconTones[tone])}>
        <Icon className={size === 'md' ? 'size-[18px]' : 'size-4'} />
      </span>
      <div className="min-w-0">
        <p className={cn('font-display font-bold text-primary', size === 'md' ? 'text-2xl leading-8' : 'text-xl leading-7')}>{value}</p>
        <p className="pt-0.5 text-[9px] leading-[13.5px] font-bold tracking-[0.9px] text-hint uppercase">{label}</p>
        {hint && <p className="pt-0.5 text-[11px] leading-4 text-muted-foreground">{hint}</p>}
      </div>
    </div>
  );
}

const tileTones = {
  emerald: 'bg-emerald-50 text-emerald-700',
  amber: 'bg-amber-50 text-amber-700',
  slate: 'bg-slate-100 text-slate-500',
  blue: 'bg-blue-50 text-link',
  red: 'bg-red-50 text-red-700',
  purple: 'bg-purple-50 text-purple-700',
  navy: 'bg-chip text-primary',
} as const;
export type TileTone = keyof typeof tileTones;

/** Small coloured count tile ("5 PUBLISHED"). */
export function CountTile({ value, label, tone, className }: { value: ReactNode; label: string; tone: TileTone; className?: string }) {
  return (
    <div className={cn('rounded-[10px] px-4 py-3', tileTones[tone], className)}>
      <p className="font-display text-xl leading-7 font-bold">{value}</p>
      <p className="text-[9px] leading-[13.5px] font-bold tracking-[0.9px] uppercase">{label}</p>
    </div>
  );
}

/** Search box used above staff lists. */
export function SearchInput({ value, onChange, placeholder, className }: { value: string; onChange: (v: string) => void; placeholder: string; className?: string }) {
  return (
    <label className={cn('relative block w-full sm:w-56', className)}>
      <Search className="pointer-events-none absolute top-1/2 left-3 size-[13px] -translate-y-1/2 text-hint" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-9 w-full rounded-md border border-primary/10 bg-white pr-3 pl-8 text-xs text-primary placeholder:text-primary/50 focus:border-link focus:ring-3 focus:ring-link/15 focus:outline-none"
      />
    </label>
  );
}

/** Segmented filter buttons ("all · online · student"). */
export function FilterButtons<T extends string>({ options, value, onChange, label }: { options: readonly T[]; value: T; onChange: (v: T) => void; label: string }) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
      {options.map((o) => (
        <button
          key={o}
          type="button"
          aria-pressed={value === o}
          onClick={() => onChange(o)}
          className={cn('h-9 rounded-md border px-3 text-xs font-medium capitalize', value === o ? 'border-primary bg-primary text-white' : 'border-primary/10 bg-white text-muted-foreground hover:border-primary/25')}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

/** Native select styled like the Figma dropdown. */
export function StaffSelect({ className, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <span className={cn('relative inline-block', className)}>
      <select {...rest} className="h-9 w-full appearance-none rounded-md border border-primary/10 bg-white pr-8 pl-3 text-xs text-primary focus:border-link focus:outline-none">
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-hint" />
    </span>
  );
}

/** Dark primary action ("+ New Announcement"). */
export function PrimaryAction({ icon: Icon, children, onClick, className, disabled }: { icon?: ComponentType<{ className?: string }>; children: ReactNode; onClick?: () => void; className?: string; disabled?: boolean }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} className={cn('inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-xs leading-4 font-semibold text-white hover:bg-navy-900 disabled:opacity-50', className)}>
      {Icon && <Icon className="size-[13px]" />}
      {children}
    </button>
  );
}

/** Labelled progress row (CPU usage, Male/Female split). */
export function MeterRow({ label, value, color, className }: { label: string; value: number; color: string; className?: string }) {
  return (
    <div className={className}>
      <div className="flex items-center justify-between text-[11px] leading-[17px]">
        <span className="font-medium text-muted-foreground">{label}</span>
        <span className="font-bold text-primary">{value}%</span>
      </div>
      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-chip" role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
        <div className={cn('h-full rounded-full', color)} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

export interface BarSeries {
  label: string;
  color: string;
  values: number[];
}

/** Lightweight bar chart (grouped bars, gridlines, y-axis labels) — CSS only. */
export function BarChart({ labels, series, max, ticks = 4, format = (v: number) => String(v), height = 180 }: { labels: string[]; series: BarSeries[]; max: number; ticks?: number; format?: (v: number) => string; height?: number }) {
  const steps = Array.from({ length: ticks + 1 }, (_, i) => (max / ticks) * (ticks - i));
  return (
    <figure>
      <div className="flex gap-2" style={{ height }}>
        <div className="flex flex-col justify-between pb-0 text-right text-[10px] leading-none text-hint">
          {steps.map((s) => <span key={s} className="-translate-y-1/2 first:translate-y-0 last:translate-y-0">{format(s)}</span>)}
        </div>
        <div className="relative flex-1 border-b border-l border-primary/10">
          {steps.slice(0, -1).map((s, i) => (
            <span key={s} className="absolute inset-x-0 border-t border-dashed border-primary/[0.07]" style={{ top: `${(i / ticks) * 100}%` }} />
          ))}
          <div className="absolute inset-0 flex items-end justify-around px-2">
            {labels.map((l, i) => (
              <div key={l} className="flex h-full items-end gap-1">
                {series.map((s) => (
                  <div
                    key={s.label}
                    title={`${s.label} ${l}: ${format(s.values[i])}`}
                    className={cn('w-5 rounded-t-[3px] transition-[height] duration-500 sm:w-6', s.color)}
                    style={{ height: `${(s.values[i] / max) * 100}%` }}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="flex justify-around pl-9 pt-1.5 text-[10px] text-hint">{labels.map((l) => <span key={l}>{l}</span>)}</div>
      {series.length > 1 && (
        <figcaption className="flex justify-center gap-4 pt-2 text-[10px]">
          {series.map((s) => (
            <span key={s.label} className="flex items-center gap-1.5 text-muted-foreground"><span className={cn('size-2.5 rounded-sm', s.color)} />{s.label}</span>
          ))}
        </figcaption>
      )}
    </figure>
  );
}

/** Line/area chart for one or more series (SVG, scales to its container). */
export function LineChart({ labels, series, max, ticks = 4, height = 200 }: { labels: string[]; series: { label: string; stroke: string; fill?: string; values: number[] }[]; max: number; ticks?: number; height?: number }) {
  const W = 1000;
  const x = (i: number) => (labels.length === 1 ? W / 2 : (i / (labels.length - 1)) * W);
  const y = (v: number) => height - (v / max) * height;
  const steps = Array.from({ length: ticks + 1 }, (_, i) => (max / ticks) * (ticks - i));
  return (
    <figure>
      <div className="flex gap-2">
        <div className="flex flex-col justify-between text-right text-[10px] leading-none text-hint" style={{ height }}>
          {steps.map((s) => <span key={s}>{Math.round(s)}</span>)}
        </div>
        <svg viewBox={`0 0 ${W} ${height}`} preserveAspectRatio="none" className="w-full min-w-0 flex-1 overflow-visible border-b border-l border-primary/10" style={{ height }} role="img" aria-label={series.map((s) => `${s.label}: ${s.values.join(', ')}`).join('; ')}>
          {steps.slice(0, -1).map((s, i) => <line key={s} x1={0} x2={W} y1={(i / ticks) * height} y2={(i / ticks) * height} stroke="currentColor" className="text-primary/[0.07]" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />)}
          {series.map((s) => {
            const pts = s.values.map((v, i) => `${x(i)},${y(v)}`).join(' ');
            return (
              <g key={s.label}>
                {s.fill && <polygon points={`0,${height} ${pts} ${W},${height}`} fill={s.fill} />}
                <polyline points={pts} fill="none" stroke={s.stroke} strokeWidth={2} vectorEffect="non-scaling-stroke" />
              </g>
            );
          })}
        </svg>
      </div>
      <div className="flex justify-between pl-8 pt-1.5 text-[10px] text-hint">{labels.map((l) => <span key={l}>{l}</span>)}</div>
      <figcaption className="flex justify-center gap-4 pt-2 text-[10px]">
        {series.map((s) => <span key={s.label} className="flex items-center gap-1.5 text-muted-foreground"><span className="h-0.5 w-3 rounded" style={{ background: s.stroke }} />{s.label}</span>)}
      </figcaption>
    </figure>
  );
}

/** Donut chart via conic-gradient, with legend. */
export function Donut({ parts, size = 120 }: { parts: { label: string; value: number; color: string }[]; size?: number }) {
  const total = parts.reduce((s, p) => s + p.value, 0) || 1;
  let acc = 0;
  const stops = parts.map((p) => {
    const from = (acc / total) * 360;
    acc += p.value;
    return `${p.color} ${from}deg ${(acc / total) * 360}deg`;
  });
  return (
    <figure className="flex flex-col items-center gap-3">
      <div className="relative rounded-full" style={{ width: size, height: size, background: `conic-gradient(${stops.join(',')})` }} role="img" aria-label={parts.map((p) => `${p.label} ${Math.round((p.value / total) * 100)}%`).join(', ')}>
        <div className="absolute inset-[22%] rounded-full bg-white" />
      </div>
      <figcaption className="flex flex-wrap justify-center gap-x-3 gap-y-1 text-[10px] text-muted-foreground">
        {parts.map((p) => <span key={p.label} className="flex items-center gap-1"><span className="size-2.5 rounded-sm" style={{ background: p.color }} />{p.label} · {Math.round((p.value / total) * 100)}%</span>)}
      </figcaption>
    </figure>
  );
}

/** Horizontal bar list ("Payment Methods"). */
export function HBars({ rows, color = 'bg-link', format = (v: number) => String(v) }: { rows: { label: string; value: number }[]; color?: string; format?: (v: number) => string }) {
  const max = Math.max(...rows.map((r) => r.value), 1);
  return (
    <ul className="space-y-3">
      {rows.map((r) => (
        <li key={r.label} className="grid grid-cols-[90px_1fr_auto] items-center gap-3 text-xs">
          <span className="text-right text-muted-foreground">{r.label}</span>
          <span className="h-3 overflow-hidden rounded-r bg-chip"><span className={cn('block h-full rounded-r', color)} style={{ width: `${(r.value / max) * 100}%` }} /></span>
          <span className="w-6 font-bold text-primary">{format(r.value)}</span>
        </li>
      ))}
    </ul>
  );
}

/** Accessible on/off switch. */
export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)} className={cn('relative h-5 w-10 shrink-0 rounded-full transition-colors', checked ? 'bg-[#00bc7d]' : 'bg-[#cad5e2]')}>
      <span className={cn('absolute top-0.5 size-4 rounded-full bg-white shadow transition-[left]', checked ? 'left-[22px]' : 'left-0.5')} />
    </button>
  );
}

/** Two-letter initials avatar. */
export const initialsOf = (name: string) =>
  name.replace(/^(Dr|Mr|Ms|Mrs|Engr|Capt|Prof)\.\s+/, '').split(/\s+/).filter((w) => /^[A-Z]/.test(w) && !w.endsWith('.')).slice(0, 2).map((w) => w[0]).join('');

export function Avatar({ name, className }: { name: string; className?: string }) {
  return <span className={cn('grid size-7 shrink-0 place-items-center rounded-full bg-primary/[0.08] text-[10px] font-bold text-primary', className)}>{initialsOf(name)}</span>;
}

/** "Jul 24, 2026" from an ISO date. */
export const shortDate = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
