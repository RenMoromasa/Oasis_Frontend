import { useState, type ComponentType, type ReactNode } from 'react';
import {
  Bell,
  BookOpen,
  CalendarDays,
  ChartNoAxesColumn,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  Clock,
  CreditCard,
  FileText,
  Globe,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  Upload,
  UserRound,
  Wallet,
  X,
} from 'lucide-react';
import { useOASIS } from '../../context/OASISContext';
import { portalStudent } from '../../data/portalData';
import { useUnreadAnnouncementCount } from '../../hooks/useData';
import { cn, formatDateTime } from '../../lib/format';
import { Link, navigate, useLocation } from '../../lib/router';
import { ChatbotWidget } from '../general/ChatbotWidget';
import { LOGO_SRC } from '../ui/Brand';
import { Dropdown } from '../ui/Dropdown';
import { IconButton } from '../ui/IconButton';
import { Tooltip } from '../ui/Tooltip';

interface NavItem {
  to: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
}

const navGroups: { label: string; items: NavItem[] }[] = [
  {
    label: 'General',
    items: [
      { to: '/portal', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/portal/profile', label: 'Student Profile', icon: UserRound },
      { to: '/portal/announcements', label: 'Announcements', icon: Megaphone },
    ],
  },
  {
    label: 'Academic',
    items: [
      { to: '/portal/study-load', label: 'Study Load', icon: BookOpen },
      { to: '/portal/schedule', label: 'Schedule', icon: Clock },
      { to: '/portal/grades', label: 'Grades', icon: ChartNoAxesColumn },
      { to: '/portal/assessments', label: 'Assessments', icon: ClipboardList },
      { to: '/portal/records', label: 'Academic Records', icon: FileText },
      { to: '/portal/prospectus', label: 'Prospectus', icon: GraduationCap },
      { to: '/portal/calendar', label: 'Calendar', icon: CalendarDays },
    ],
  },
  {
    label: 'Enrollment & Finance',
    items: [
      { to: '/portal/enrollment', label: 'Enrollment', icon: ClipboardCheck },
      { to: '/portal/balance', label: 'Balance & Fees', icon: Wallet },
      { to: '/portal/payments', label: 'Payment History', icon: CreditCard },
      { to: '/portal/requirements', label: 'Requirements', icon: Upload },
    ],
  },
];

const toneDot = { info: 'bg-sky-500', success: 'bg-emerald-500', warning: 'bg-amber-500', danger: 'bg-rose-500' };

export function StudentPortalLayout({ children }: { children: ReactNode }) {
  const { path } = useLocation();
  const { student, logout, notifications, unreadCount, markAllNotificationsRead, markNotificationRead } = useOASIS();
  const unreadAnnouncements = useUnreadAnnouncementCount();
  const [drawerOpen, setDrawerOpen] = useState(false);

  if (!student) return null;

  const isActive = (to: string) => (to === '/portal' ? path === '/portal' : path.startsWith(to));
  const signOut = () => {
    logout();
    navigate('/login');
  };

  const sidebar = (
    <div className="flex h-full flex-col bg-primary">
      {/* Brand */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/10 px-5">
        <Link to="/portal" className="flex items-center gap-2.5">
          <img src={LOGO_SRC} alt="Orson Aerospace College and Technology seal" className="size-7 rounded-full bg-white object-contain" />
          <span>
            <span className="block font-display text-sm leading-[14px] font-semibold text-white">My OASIS</span>
            <span className="mt-0.5 block text-[10px] leading-[10px] tracking-[0.25px] text-white/40">Student Portal</span>
          </span>
        </Link>
        <IconButton label="Close menu" tone="dark" tooltipSide="bottom" icon={<X className="size-5" />} onClick={() => setDrawerOpen(false)} className="lg:hidden" />
      </div>

      {/* Student */}
      <div className="flex shrink-0 items-center gap-3 border-b border-white/[0.08] px-4 py-4">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-xs leading-4 font-bold text-primary">{portalStudent.initials}</span>
        <span className="min-w-0">
          <span className="block truncate text-xs leading-[16.5px] font-semibold text-white">{portalStudent.firstName}</span>
          <span className="block truncate font-mono text-[10px] leading-[13.75px] text-white/40">{portalStudent.studentId}</span>
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 pb-2 [scrollbar-color:rgba(255,255,255,0.12)_transparent] [scrollbar-width:thin]" aria-label="Student portal">
        {navGroups.map((group, gi) => (
          <div key={group.label}>
            <p className={cn('px-3 pb-2 text-[9px] leading-[13.5px] font-bold tracking-[0.9px] text-white/25 uppercase', gi === 0 ? 'pt-5' : 'pt-4')}>
              {group.label}
            </p>
            <ul className="space-y-0.5">
              {group.items.map(({ to, label, icon: Icon }) => {
                const active = isActive(to);
                const badge = to === '/portal/announcements' ? unreadAnnouncements : 0;
                return (
                  <li key={to}>
                    <Link
                      to={to}
                      onClick={() => setDrawerOpen(false)}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'flex items-center gap-3 rounded-md px-3 py-2.5 text-sm leading-5 transition-colors',
                        active ? 'bg-white/15 text-white' : 'text-white/60 hover:bg-white/[0.07] hover:text-white',
                      )}
                    >
                      <Icon className="size-[15px] shrink-0" />
                      <span className="flex-1">{label}</span>
                      {badge > 0 && <span className="grid size-4 animate-fade-in place-items-center rounded-full bg-accent text-[9px] font-bold text-primary" aria-label={`${badge} unread`}>{badge}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        <div className="mt-3 border-t border-white/[0.08] pt-2">
          <button onClick={signOut} className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm leading-5 text-white/60 transition-colors hover:bg-white/[0.07] hover:text-white">
            <LogOut className="size-[15px]" /> Sign Out
          </button>
        </div>
      </nav>

      {/* Current semester */}
      <div className="shrink-0 border-t border-white/[0.08] p-4">
        <div className="rounded-md bg-white/[0.06] px-3 py-2.5">
          <p className="text-[9px] leading-[13.5px] font-bold tracking-[0.9px] text-white/30 uppercase">Current Semester</p>
          <p className="mt-1 text-xs leading-[16.5px] text-white/80">{portalStudent.semester}</p>
          <p className="text-[10px] leading-[15px] text-white/40">{portalStudent.academicYear}</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-surface">
      <aside className="no-print fixed inset-y-0 left-0 z-30 hidden w-60 lg:block">{sidebar}</aside>

      {drawerOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 animate-fade-in bg-primary/60" onClick={() => setDrawerOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-60 animate-slide-in-right">{sidebar}</aside>
        </div>
      )}

      <div className="lg:pl-60">
        {/* Header */}
        <header className="no-print sticky top-0 z-20 flex h-16 items-center gap-4 border-b border-primary/[0.08] bg-white px-5 drop-shadow-[0_1px_1px_rgba(0,0,0,0.06)]">
          <IconButton label="Open menu" tooltipSide="bottom" tone="primary" icon={<Menu className="size-5" />} onClick={() => setDrawerOpen(true)} className="-ml-1 lg:hidden" />
          <nav className="flex min-w-0 flex-1 items-center gap-1.5 text-xs leading-4 font-medium" aria-label="Breadcrumb">
            <Link to="/portal" className="text-link hover:underline">OASIS</Link>
            <ChevronRight className="size-3 text-hint" />
            <span className="truncate text-primary">Student Portal</span>
          </nav>

          <div className="flex items-center gap-2">
            <Dropdown
              width="w-[340px]"
              trigger={({ toggle, open }) => (
                <Tooltip content={unreadCount > 0 ? `Notifications · ${unreadCount} unread` : 'Notifications'} side="bottom" disabled={open} labelOnly>
                  <button onClick={toggle} aria-expanded={open} className={cn('relative rounded-md p-2 text-primary hover:bg-chip', open && 'bg-chip')} aria-label={`Notifications (${unreadCount} unread)`}>
                    <Bell className="size-[17px]" />
                    {unreadCount > 0 && <span className="absolute top-1.5 left-[21px] size-1.5 rounded-full bg-accent" />}
                  </button>
                </Tooltip>
              )}
            >
              {() => (
                <div>
                  <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                    <p className="text-sm font-bold text-primary">Notifications</p>
                    <button onClick={markAllNotificationsRead} disabled={unreadCount === 0} className="text-xs font-semibold text-link hover:underline disabled:opacity-40">
                      Mark all as read
                    </button>
                  </div>
                  <ul className="max-h-96 overflow-y-auto">
                    {notifications.map((n) => (
                      <li key={n.id}>
                        <button onClick={() => markNotificationRead(n.id)} className={cn('flex w-full gap-3 border-b border-slate-50 px-4 py-3 text-left hover:bg-slate-50', !n.read && 'bg-chip/60')}>
                          <span className={cn('mt-1.5 size-2 shrink-0 rounded-full', n.read ? 'bg-slate-200' : toneDot[n.tone])} />
                          <span className="min-w-0">
                            <span className="block text-sm font-semibold text-primary">{n.title}</span>
                            <span className="block text-xs text-muted-foreground">{n.message}</span>
                            <span className="mt-1 block text-[10px] text-hint">{formatDateTime(n.date)}</span>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </Dropdown>

            <Dropdown
              width="w-56"
              trigger={({ toggle }) => (
                <button onClick={toggle} className="flex items-center gap-2 rounded-md border-l border-primary/10 py-1 pl-[9px] text-left hover:bg-chip/60">
                  <span className="grid size-8 place-items-center rounded-full bg-primary text-[10px] leading-[15px] font-bold text-accent">{portalStudent.initials}</span>
                  <span className="hidden sm:block">
                    <span className="block text-xs leading-3 font-semibold text-primary">{portalStudent.firstName}</span>
                    <span className="block pt-0.5 text-[10px] leading-[10px] text-muted-foreground">{portalStudent.yearLevel}</span>
                  </span>
                </button>
              )}
            >
              {(close) => (
                <div className="p-1.5">
                  <button onClick={() => { close(); navigate('/portal/profile'); }} className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-primary hover:bg-chip">
                    <UserRound className="size-4" /> Student Profile
                  </button>
                  <button onClick={() => { close(); navigate('/'); }} className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-primary hover:bg-chip">
                    <Globe className="size-4" /> Public Website
                  </button>
                  <button onClick={() => { close(); signOut(); }} className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-red-700 hover:bg-red-50">
                    <LogOut className="size-4" /> Sign Out
                  </button>
                </div>
              )}
            </Dropdown>
          </div>
        </header>

        <main>{children}</main>
      </div>

      <ChatbotWidget />
    </div>
  );
}
