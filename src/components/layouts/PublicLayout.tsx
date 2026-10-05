import { useEffect, useState, type ReactNode } from 'react';
import { ChevronDown, Facebook, LayoutGrid, Mail, MapPin, Menu, Phone, X } from 'lucide-react';
import { useOASIS } from '../../context/OASISContext';
import { institution } from '../../data/mockData';
import { cn } from '../../lib/format';
import { Link, navigate, useLocation } from '../../lib/router';
import { ChatbotWidget } from '../general/ChatbotWidget';
import { LOGO_SRC } from '../ui/Brand';
import { Modal } from '../ui/Modal';
import { Tooltip } from '../ui/Tooltip';

const aboutItems = [
  { to: '/about', label: 'About Orson' },
  { to: '/about/history', label: 'History' },
  { to: '/about/vision-mission', label: 'Vision & Mission' },
  { to: '/about/calendar', label: 'School Calendar' },
];

const navItems = [
  { to: '/programs', label: 'Programs' },
  { to: '/admissions', label: 'Admissions' },
  { to: '/announcements', label: 'Announcements' },
  { to: '/events', label: 'Events' },
  { to: '/faq', label: 'FAQ' },
  { to: '/contact', label: 'Contact Us' },
];

const quickLinks = [
  { to: '/about', label: 'About Orson' },
  { to: '/programs', label: 'Academic Programs' },
  { to: '/admissions', label: 'Admissions' },
  { to: '/about/history', label: 'History' },
  { to: '/about/vision-mission', label: 'Vision & Mission' },
  { to: '/about/calendar', label: 'School Calendar' },
  { to: '/licensure', label: 'Licensure Examination' },
];

const policies = {
  'Privacy Policy': `${institution.name} collects and processes personal data only for admission, enrollment, academic records, and licensure services, in accordance with Republic Act No. 10173 (Data Privacy Act of 2012). Requests to access or correct your data may be sent to ${institution.email}.`,
  Accessibility: 'We aim for this website and the OASIS portal to be usable by everyone, including keyboard and screen-reader users. If you encounter a barrier, please contact us and we will provide the information in an accessible format.',
  'Non-Discrimination Policy': `${institution.name} does not discriminate on the basis of sex, gender, religion, ethnicity, disability, or socioeconomic status in admissions, employment, or access to its programs and services.`,
} as const;

export function PublicLayout({ children }: { children: ReactNode }) {
  const { path } = useLocation();
  const { isAuthenticated } = useOASIS();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [policy, setPolicy] = useState<keyof typeof policies | null>(null);

  const portalTarget = isAuthenticated ? '/portal' : '/login';
  const isActive = (to: string) => path === to || path.startsWith(`${to}/`);
  const aboutActive = path.startsWith('/about');

  // Close menus on navigation
  useEffect(() => {
    setMobileOpen(false);
    setAboutOpen(false);
  }, [path]);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      {/* Header */}
      <header className="no-print sticky top-0 z-40 border-b border-primary/12 bg-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.06)]">
        <div className="mx-auto flex h-[72px] max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6">
          <Link to="/" className="flex shrink-0 items-center gap-2.5" aria-label={`${institution.name} — Home`}>
            <img src={LOGO_SRC} alt="" className="size-11 rounded-full object-contain" />
            <span className="w-[180px] font-display text-base leading-5 font-semibold text-primary">{institution.name}</span>
          </Link>

          <nav className="hidden items-center xl:flex" aria-label="Primary">
            <Link to="/" className={cn('px-3 py-2 text-[15px] leading-[22.5px]', path === '/' ? 'text-link underline underline-offset-4' : 'text-primary hover:text-link')}>
              Home
            </Link>
            <div className="relative" onMouseLeave={() => setAboutOpen(false)}>
              <button
                onClick={() => setAboutOpen((o) => !o)}
                onMouseEnter={() => setAboutOpen(true)}
                aria-expanded={aboutOpen}
                aria-haspopup="menu"
                className={cn('flex items-center gap-1 px-3 py-2 text-[15px] leading-[22.5px] font-medium', aboutActive ? 'text-link underline underline-offset-4' : 'text-primary hover:text-link')}
              >
                About Us <ChevronDown className={cn('size-3 transition-transform', aboutOpen && 'rotate-180')} />
              </button>
              {aboutOpen && (
                <div className="absolute top-full left-0 z-50 pt-1" role="menu">
                  <div className="w-52 animate-slide-up overflow-hidden rounded-md border border-primary/10 bg-white py-1 shadow-lg">
                    {aboutItems.map((a) => (
                      <Link
                        key={a.to}
                        to={a.to}
                        role="menuitem"
                        className={cn('block px-4 py-2.5 text-sm', path === a.to ? 'bg-chip font-semibold text-link' : 'text-primary hover:bg-chip')}
                      >
                        {a.label}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
            {navItems.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                className={cn('px-3 py-2 text-[15px] leading-[22.5px] whitespace-nowrap', isActive(n.to) ? 'text-link underline underline-offset-4' : 'text-primary hover:text-link')}
              >
                {n.label}
              </Link>
            ))}
          </nav>

          <button
            onClick={() => navigate(portalTarget)}
            className="hidden items-center gap-1.5 rounded border border-link px-5 py-2 text-[15px] leading-[22.5px] text-primary transition-colors hover:bg-link hover:text-white xl:flex"
          >
            <LayoutGrid className="size-3.5" /> Student Portal
          </button>

          <Tooltip content={mobileOpen ? 'Close menu' : 'Open menu'} side="bottom">
            <button onClick={() => setMobileOpen((o) => !o)} className="rounded-md p-2 text-primary hover:bg-chip xl:hidden" aria-label="Toggle menu" aria-expanded={mobileOpen}>
              {mobileOpen ? <X className="size-6" /> : <Menu className="size-6" />}
            </button>
          </Tooltip>
        </div>

        {mobileOpen && (
          <div className="animate-slide-up border-t border-primary/10 bg-white px-4 pb-4 xl:hidden">
            <nav className="grid gap-0.5 py-3" aria-label="Mobile">
              <Link to="/" className={cn('rounded-md px-3 py-2.5 text-sm', path === '/' ? 'bg-chip font-semibold text-link' : 'text-primary')}>Home</Link>
              <p className="px-3 pt-2 pb-1 text-[10px] font-bold tracking-[1px] text-hint uppercase">About Us</p>
              {aboutItems.map((a) => (
                <Link key={a.to} to={a.to} className={cn('rounded-md px-5 py-2 text-sm', path === a.to ? 'bg-chip font-semibold text-link' : 'text-primary')}>{a.label}</Link>
              ))}
              {navItems.map((n) => (
                <Link key={n.to} to={n.to} className={cn('rounded-md px-3 py-2.5 text-sm', isActive(n.to) ? 'bg-chip font-semibold text-link' : 'text-primary')}>{n.label}</Link>
              ))}
            </nav>
            <button onClick={() => navigate(portalTarget)} className="flex w-full items-center justify-center gap-2 rounded border border-link py-2.5 text-sm text-primary">
              <LayoutGrid className="size-3.5" /> Student Portal
            </button>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="no-print bg-primary">
        <div className="mx-auto max-w-[1280px] px-6 pt-14 pb-8">
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr]">
            <div>
              <Link to="/" className="flex items-center gap-2.5">
                <img src={LOGO_SRC} alt="" className="size-8 rounded-full bg-white object-contain" />
                <span className="w-[236px] font-display text-base leading-6 font-semibold text-white">{institution.name}</span>
              </Link>
              <p className="mt-4 max-w-sm text-sm leading-[22.75px] text-white/55">
                {institution.systemFull} To empower future aviation maintenance professionals through high standards and hands-on training, fostering technical excellence and equipping graduates with the knowledge needed to succeed in the aviation industry.
              </p>
              <div className="mt-5 flex h-2 w-24 overflow-hidden rounded" aria-hidden>
                <span className="flex-1 bg-white" />
                <span className="flex-1 bg-accent" />
                <span className="flex-1 bg-link" />
                <span className="flex-1 bg-[#0d2e62]" />
                <span className="flex-1 bg-primary ring-1 ring-white/10 ring-inset" />
              </div>
            </div>

            <div>
              <p className="mb-4 text-[10px] leading-[15px] tracking-[1px] text-white/40 uppercase">Quick Links</p>
              <ul className="space-y-2.5">
                {quickLinks.map((q) => (
                  <li key={q.to}><Link to={q.to} className="text-sm leading-5 text-white/65 hover:text-accent">{q.label}</Link></li>
                ))}
              </ul>
            </div>

            <div>
              <p className="mb-4 text-[10px] leading-[15px] tracking-[1px] text-white/40 uppercase">Contact</p>
              <ul className="space-y-3 text-sm leading-5 text-white/65">
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 size-3.5 shrink-0 text-accent" />
                  <a href={institution.mapUrl} target="_blank" rel="noopener noreferrer" className="hover:text-accent hover:underline">{institution.address}</a>
                </li>
                <li className="flex items-start gap-2.5"><Phone className="mt-0.5 size-3.5 shrink-0 text-accent" /> {institution.phone} · {institution.mobile}</li>
                <li className="flex items-start gap-2.5">
                  <Mail className="mt-0.5 size-3.5 shrink-0 text-accent" />
                  <a href={`mailto:${institution.email}`} className="hover:text-accent hover:underline">{institution.email}</a>
                </li>
                <li className="flex items-start gap-2.5">
                  <Facebook className="mt-0.5 size-3.5 shrink-0 text-accent" />
                  <a href="https://www.facebook.com/orsonaerospacecebu" target="_blank" rel="noopener noreferrer" className="hover:text-accent hover:underline">facebook.com/orsonaerospacecebu</a>
                </li>
              </ul>
              <p className="mt-6 text-[10px] leading-[15px] tracking-[1px] text-white/40 uppercase">Office Hours</p>
              <p className="mt-2 text-sm leading-5 text-white/55">{institution.officeHours}</p>
            </div>
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs leading-4 text-white/35">
            <p>© 2026 {institution.name} All rights reserved.</p>
            <div className="flex flex-wrap gap-5">
              {(Object.keys(policies) as (keyof typeof policies)[]).map((p) => (
                <button key={p} onClick={() => setPolicy(p)} className="hover:text-white/70">{p}</button>
              ))}
            </div>
          </div>
        </div>
      </footer>

      <Modal open={policy !== null} onClose={() => setPolicy(null)} title={policy ?? ''}>
        <p className="text-sm leading-6 text-muted-foreground">{policy && policies[policy]}</p>
      </Modal>

      <ChatbotWidget />
    </div>
  );
}
