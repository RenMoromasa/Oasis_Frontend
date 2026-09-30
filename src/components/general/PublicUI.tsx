import type { ComponentType, ReactNode } from 'react';
import { Award, BookOpen, CalendarDays, ChevronRight, Handshake } from 'lucide-react';
import { siteStats } from '../../data/siteData';
import { cn } from '../../lib/format';
import { Link } from '../../lib/router';

/* ─────────────────────────────────────────────────────────────
   Shared blocks for the public website (Figma: OASIS-Wireframes)
   ───────────────────────────────────────────────────────────── */

/** 1280px content column with the Figma 24px gutter. */
export function Wrap({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn('mx-auto w-full max-w-[1280px] px-4 sm:px-6', className)}>{children}</div>;
}

interface PageHeroProps {
  crumb: string;
  title: ReactNode;
  subtitle?: ReactNode;
  /** Optional strip pinned to the bottom of the hero (e.g. Events counts). */
  strip?: ReactNode;
}

/** Dark page header with the gold left rule, breadcrumb, and Fraunces Light title. */
export function PageHero({ crumb, title, subtitle, strip }: PageHeroProps) {
  return (
    <section className="relative overflow-hidden bg-primary">
      <span className="absolute inset-y-0 left-0 w-2 bg-accent" aria-hidden />
      <div className="mx-auto w-full max-w-[1280px] px-6 py-14 sm:min-h-[280px] sm:px-8 sm:py-16">
        <nav className="flex items-center gap-2 text-sm leading-5" aria-label="Breadcrumb">
          <Link to="/" className="text-white/50 hover:text-white/80">Home</Link>
          <ChevronRight className="size-3.5 text-white/50" />
          <span className="text-white">{crumb}</span>
        </nav>
        <h1 className="font-display pt-4 text-4xl leading-[1.1] font-light text-white sm:text-5xl sm:leading-[48px]">{title}</h1>
        {subtitle && <p className="max-w-[576px] pt-3 text-lg leading-7 text-white/60">{subtitle}</p>}
      </div>
      {strip && <div className="border-t border-white/10">{strip}</div>}
    </section>
  );
}

/** Italic accent inside hero titles, e.g. Academic <Em>Programs</Em>. */
export const Em = ({ children }: { children: ReactNode }) => <em className="italic">{children}</em>;

interface SectionTitleProps {
  children: ReactNode;
  bar?: 'accent' | 'blue';
  action?: { label: string; to: string };
  className?: string;
  size?: 'md' | 'sm';
}

/** Section heading with the short vertical color rule. */
export function SectionTitle({ children, bar = 'accent', action, className, size = 'md' }: SectionTitleProps) {
  return (
    <div className={cn('flex items-center justify-between gap-4', className)}>
      <div className="flex items-center gap-3">
        <span className={cn('h-6 w-1 rounded-full', bar === 'accent' ? 'bg-accent' : 'bg-link')} aria-hidden />
        <h2 className={cn('font-display text-primary', size === 'md' ? 'text-2xl leading-8 font-light' : 'text-xl leading-7 font-semibold')}>{children}</h2>
      </div>
      {action && (
        <Link to={action.to} className="flex shrink-0 items-center gap-1 text-sm leading-5 text-link hover:underline">
          {action.label} <ChevronRight className="size-3.5" />
        </Link>
      )}
    </div>
  );
}

/** Small uppercase eyebrow with the gold rule (e.g. "EST. 2024"). */
export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <span className="h-6 w-1 rounded-full bg-accent" aria-hidden />
      <p className="text-[11px] leading-[16.5px] font-semibold tracking-[1.1px] text-link uppercase">{children}</p>
    </div>
  );
}

const statIcons: Record<(typeof siteStats)[number]['key'], ComponentType<{ className?: string }>> = {
  programs: BookOpen,
  pass: Award,
  partners: Handshake,
  founded: CalendarDays,
};

/** Blue stats band under the hero (Home & About). */
export function StatsBand({ compact }: { compact?: boolean }) {
  return (
    <section className="bg-link">
      <div className="mx-auto grid max-w-[1280px] grid-cols-2 lg:grid-cols-4">
        {siteStats.map((s, i) => {
          const Icon = statIcons[s.key];
          return (
            <div
              key={s.key}
              className={cn(
                'flex items-center gap-3 border-white/20 px-6 sm:px-8',
                compact ? 'py-7' : 'py-8',
                // 2×2 on mobile, 4 across on desktop — dividers only between cells
                i % 2 === 0 && 'border-r',
                i === 1 && 'lg:border-r',
                i < 2 && 'border-b lg:border-b-0',
              )}
            >
              <span className={cn('grid shrink-0 place-items-center rounded bg-white/15 text-white', compact ? 'size-9' : 'size-10')}>
                <Icon className={compact ? 'size-[17px]' : 'size-[18px]'} />
              </span>
              <div>
                <p className={cn('font-display font-bold text-white', compact ? 'text-xl leading-7' : 'text-2xl leading-8')}>{s.value}</p>
                <p className="text-[11px] leading-[16.5px] tracking-[0.275px] text-white/70">{s.label}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/** Photo slot: uses the real training photo when available, else the Figma #e8eef6 tile with an icon. */
export function MediaTile({ src, alt, icon, className }: { src?: string; alt?: string; icon?: ReactNode; className?: string }) {
  if (src) return <img src={src} alt={alt ?? ''} className={cn('object-cover', className)} loading="lazy" />;
  return (
    <div className={cn('grid place-items-center bg-[#e8eef6] text-link/40', className)} aria-hidden>
      {icon}
    </div>
  );
}
