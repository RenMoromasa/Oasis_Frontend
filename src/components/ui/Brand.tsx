import { cn } from '../../lib/format';

export const LOGO_SRC = '/oacti-logo.png';

/** Official OACTI seal. Rendered on a white disc so it reads on both light and navy surfaces. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <img
      src={LOGO_SRC}
      alt="Orson Aerospace College and Technology Inc. seal"
      className={cn('size-11 shrink-0 rounded-full bg-white object-contain shadow-md shadow-navy-950/20 ring-1 ring-slate-200', className)}
    />
  );
}

export function Brand({ dark = false, subtitle }: { dark?: boolean; subtitle?: string }) {
  return (
    <div className="flex items-center gap-3">
      <BrandMark className={dark ? 'ring-white/30' : undefined} />
      <div className="leading-tight">
        <p className={cn('text-sm font-extrabold tracking-tight', dark ? 'text-white' : 'text-navy-950')}>
          Orson Aerospace College
          <span className="block">and Technology, Inc.</span>
        </p>
        {subtitle && (
          <p className={cn('mt-0.5 text-[10px] font-semibold uppercase tracking-wider', dark ? 'text-gold-300' : 'text-slate-500')}>{subtitle}</p>
        )}
      </div>
    </div>
  );
}
