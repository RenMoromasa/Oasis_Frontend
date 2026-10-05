import { Fragment, type ReactNode } from 'react';
import { ChevronRight, LogIn, ShieldCheck } from 'lucide-react';
import { Link } from '../../lib/router';
import { LOGO_SRC } from '../ui/Brand';

/** Applicant-facing shell (Figma: PortalNav + PortalFooter on the admission frames). */
export function ApplyLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <header className="no-print border-b border-white/10 bg-primary">
        <div className="flex h-14 items-center justify-between gap-4 px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <img src={LOGO_SRC} alt="Orson Aerospace College and Technology seal" className="size-8 rounded-full bg-white object-contain" />
            <span className="font-display text-base font-semibold text-white">My OASIS</span>
          </Link>
          <nav className="flex items-center gap-2" aria-label="Applicant">
            <Link to="/login" className="flex items-center gap-1.5 rounded-md px-4 py-1.5 text-sm font-medium text-white/80 hover:bg-white/10 hover:text-white">
              <LogIn className="size-3.5" /> Sign In
            </Link>
            <Link to="/apply" className="rounded-md bg-accent px-4 py-1.5 text-sm font-bold text-primary hover:bg-gold-300">Apply</Link>
          </nav>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="no-print bg-primary">
        <div className="mx-auto max-w-[1280px] space-y-4 px-4 py-6 sm:px-6">
          <p className="flex gap-3 rounded-[10px] border border-white/15 px-5 py-4 text-xs leading-5 text-white/60">
            <ShieldCheck className="mt-0.5 size-[15px] shrink-0 text-white/50" />
            <span>Your personal information is collected for admission purposes only, in accordance with <strong className="text-white">Republic Act No. 10173</strong> (Data Privacy Act of 2012).</span>
          </p>
          <p className="text-center text-[10px] text-white/30">OASIS — Orson Aerospace College and Technology Inc. · Student Information System · ver 1.0.0</p>
        </div>
      </footer>
    </div>
  );
}

/** Dark breadcrumb strip under the nav ("OASIS › Apply › Application Form"). */
export function ApplyCrumbs({ items }: { items: { label: string; to?: string }[] }) {
  return (
    <div className="border-b border-white/10 bg-primary">
      <nav className="mx-auto flex max-w-[768px] flex-wrap items-center gap-2 px-6 py-3 text-xs" aria-label="Breadcrumb">
        {items.map((c, i) => (
          <Fragment key={c.label}>
            {i > 0 && <ChevronRight className="size-3 text-white/30" />}
            {c.to ? <Link to={c.to} className="text-white/40 hover:text-white/80">{c.label}</Link> : <span className="text-white/70">{c.label}</span>}
          </Fragment>
        ))}
      </nav>
    </div>
  );
}
