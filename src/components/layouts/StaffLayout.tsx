import { useState, type ComponentType, type ReactNode } from 'react';
import {
  Bell,
  ChartNoAxesColumn,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  CreditCard,
  DollarSign,
  FileText,
  GraduationCap,
  History,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  MessageSquare,
  Receipt,
  Settings,
  Shield,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useOASIS, type StaffRole } from '../../context/OASISContext';
import { staffUsers } from '../../data/staffData';
import { staffQuery } from '../../hooks/useStaff';
import { cn } from '../../lib/format';
import { useQuery } from '../../lib/query';
import { Link, navigate, useLocation } from '../../lib/router';
import { LOGO_SRC } from '../ui/Brand';
import { IconButton } from '../ui/IconButton';

type Badge = 'inquiries' | 'applicants' | 'payments';

interface NavItem {
  to: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
  badge?: Badge;
}

interface RoleConfig {
  title: string;
  panel: string;
  accent: string; // sidebar role label
  header: string; // header panel label
  groups: { label: string; items: NavItem[] }[];
}

export const roleConfig: Record<StaffRole, RoleConfig> = {
  admin: {
    title: 'Administrator',
    panel: 'Administrator Panel',
    accent: 'text-accent',
    header: 'text-accent',
    groups: [
      { label: 'Overview', items: [{ to: '/admin', label: 'Dashboard', icon: LayoutDashboard }] },
      {
        label: 'Communication',
        items: [
          { to: '/admin/inquiries', label: 'Inquiries', icon: MessageSquare, badge: 'inquiries' },
          { to: '/admin/announcements', label: 'Announcements', icon: Megaphone },
        ],
      },
      {
        label: 'Administration',
        items: [
          { to: '/admin/staff', label: 'Staff Accounts', icon: Users },
          { to: '/admin/academic', label: 'Academic Mgmt.', icon: GraduationCap },
          { to: '/admin/fees', label: 'Fee Configuration', icon: DollarSign },
          { to: '/admin/config', label: 'System Config', icon: Settings },
        ],
      },
      { label: 'Analytics', items: [{ to: '/admin/reports', label: 'Reports & Analytics', icon: ChartNoAxesColumn }] },
      { label: 'Security', items: [{ to: '/admin/security', label: 'Security & Audit', icon: Shield }] },
    ],
  },
  registrar: {
    title: 'Registrar',
    panel: 'Registrar Panel',
    accent: 'text-[#4d9bf0]',
    header: 'text-link',
    groups: [
      { label: 'Overview', items: [{ to: '/registrar', label: 'Dashboard', icon: LayoutDashboard }] },
      { label: 'Admissions', items: [{ to: '/registrar/applicants', label: 'Applicants', icon: UserPlus, badge: 'applicants' }] },
      {
        label: 'Student Records',
        items: [
          { to: '/registrar/records', label: 'Student Records', icon: FileText },
          { to: '/registrar/enrollment', label: 'Enrollment', icon: ClipboardList },
          { to: '/registrar/requirements', label: 'Requirements', icon: ClipboardCheck },
        ],
      },
      {
        label: 'Communication',
        items: [
          { to: '/registrar/inquiries', label: 'Inquiries', icon: MessageSquare },
          { to: '/registrar/announcements', label: 'Announcements', icon: Megaphone },
        ],
      },
    ],
  },
  accounting: {
    title: 'Accounting',
    panel: 'Accounting Panel',
    accent: 'text-[#00d492]',
    header: 'text-[#00b07a]',
    groups: [
      { label: 'Overview', items: [{ to: '/accounting', label: 'Dashboard', icon: LayoutDashboard }] },
      {
        label: 'Finance',
        items: [
          { to: '/accounting/assessment', label: 'Fee Assessment', icon: FileText },
          { to: '/accounting/processing', label: 'Payment Processing', icon: CreditCard, badge: 'payments' },
          { to: '/accounting/history', label: 'Payment History', icon: History },
          { to: '/accounting/receipts', label: 'Official Receipts', icon: Receipt },
        ],
      },
    ],
  },
};

const ROLES: StaffRole[] = ['admin', 'registrar', 'accounting'];

/** Live counts for sidebar badges (non-suspending: the shell never waits on them). */
function useBadges(): Record<Badge, number> {
  const inquiries = useQuery(staffQuery('inquiries')).data;
  const applicants = useQuery(staffQuery('applicants')).data;
  const payments = useQuery(staffQuery('payments')).data;
  return {
    inquiries: inquiries?.filter((i) => i.status === 'Open').length ?? 0,
    applicants: applicants?.filter((a) => a.status === 'Pending' || a.status === 'Under Review').length ?? 0,
    payments: payments?.filter((p) => p.status === 'pending').length ?? 0,
  };
}

export function StaffLayout({ role, children }: { role: StaffRole; children: ReactNode }) {
  const { path } = useLocation();
  const { signInStaff, signOutStaff } = useOASIS();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [switching, setSwitching] = useState(false);
  const badges = useBadges();
  const config = roleConfig[role];
  const user = staffUsers[role];
  const home = `/${role}`;

  const isActive = (to: string) => (to === home ? path === home : path.startsWith(to));
  const switchTo = (r: StaffRole) => {
    setSwitching(false);
    setDrawerOpen(false);
    signInStaff(r);
    navigate(`/${r}`);
  };
  const signOut = () => {
    signOutStaff();
    navigate('/login');
  };

  const sidebar = (
    <div className="flex h-full flex-col bg-primary">
      <div className="flex shrink-0 items-center justify-between gap-2.5 border-b border-white/[0.08] p-4">
        <Link to={home} className="flex items-center gap-2.5">
          <img src={LOGO_SRC} alt="Orson Aerospace College and Technology seal" className="size-8 rounded-full bg-white object-contain" />
          <span>
            <span className="block text-[11px] leading-[14px] font-bold text-white">OASIS Admin</span>
            <span className={cn('block pt-0.5 text-[9px] leading-[13.5px] font-semibold', config.accent)}>{config.title}</span>
          </span>
        </Link>
        <IconButton label="Close menu" tone="dark" tooltipSide="bottom" icon={<X className="size-5" />} onClick={() => setDrawerOpen(false)} className="lg:hidden" />
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 [scrollbar-color:rgba(255,255,255,0.12)_transparent] [scrollbar-width:thin]" aria-label={`${config.title} navigation`}>
        {config.groups.map((group, gi) => (
          <div key={group.label} className={gi > 0 ? 'pt-5' : ''}>
            <p className="px-2 pb-1.5 text-[9px] leading-[13.5px] font-bold tracking-[0.9px] text-white/25 uppercase">{group.label}</p>
            <ul className="space-y-0.5">
              {group.items.map(({ to, label, icon: Icon, badge }) => {
                const active = isActive(to);
                const count = badge ? badges[badge] : 0;
                return (
                  <li key={to}>
                    <Link
                      to={to}
                      onClick={() => setDrawerOpen(false)}
                      aria-current={active ? 'page' : undefined}
                      className={cn('flex items-center gap-2.5 rounded-md px-3 py-2 text-[13px] leading-[19px] transition-colors', active ? 'bg-white/[0.12] font-semibold text-white' : 'text-white/50 hover:bg-white/[0.06] hover:text-white')}
                    >
                      <Icon className="size-3.5 shrink-0" />
                      <span className="flex-1">{label}</span>
                      {count > 0 && <span className="rounded-full bg-accent px-1.5 py-0.5 text-[9px] leading-[9px] font-bold text-primary">{count}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="shrink-0 border-t border-white/[0.08] px-3 pt-3 pb-4">
        <button type="button" onClick={() => setSwitching((s) => !s)} aria-expanded={switching} className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-[11px] text-white/35 hover:bg-white/[0.06] hover:text-white/70">
          <ChevronRight className={cn('size-3 transition-transform', switching && 'rotate-90')} /> Switch Role
        </button>
        {switching && (
          <ul className="mb-1 animate-fade-in space-y-0.5 pl-6">
            {ROLES.filter((r) => r !== role).map((r) => (
              <li key={r}>
                <button type="button" onClick={() => switchTo(r)} className="w-full rounded px-2 py-1.5 text-left text-[11px] text-white/60 hover:bg-white/[0.06] hover:text-white">
                  {roleConfig[r].title}
                </button>
              </li>
            ))}
          </ul>
        )}
        <button type="button" onClick={signOut} className="mt-1 flex w-full items-center gap-2 rounded-md px-3 py-2 text-[11px] font-medium text-[#ff6467]/60 hover:bg-white/[0.06] hover:text-[#ff6467]">
          <LogOut className="size-3" /> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-chip">
      <aside className="no-print fixed inset-y-0 left-0 z-30 hidden w-[220px] lg:block">{sidebar}</aside>
      {drawerOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 animate-fade-in bg-primary/60" onClick={() => setDrawerOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-[220px] animate-slide-in-right">{sidebar}</aside>
        </div>
      )}

      <div className="lg:pl-[220px]">
        <header className="no-print sticky top-0 z-20 flex h-12 items-center gap-3 border-b border-primary/[0.08] bg-white px-4">
          <IconButton label="Open menu" tone="primary" tooltipSide="bottom" icon={<Menu className="size-5" />} onClick={() => setDrawerOpen(true)} className="-ml-1 lg:hidden" />
          <p className={cn('flex-1 text-xs leading-4 font-bold', config.header)}>{config.panel}</p>
          <IconButton label="Notifications" tone="primary" tooltipSide="bottom" icon={<span className="relative"><Bell className="size-[15px]" /><span className="absolute -top-0.5 -right-0.5 size-2 rounded-full bg-[#fb2c36]" /></span>} />
          <div className="flex items-center gap-2 border-l border-primary/[0.08] pl-2">
            <span className="grid size-7 place-items-center rounded-full bg-primary text-[10px] font-bold text-white">{user.initials}</span>
            <span className="hidden text-xs leading-4 font-medium text-primary sm:block">{user.name}</span>
          </div>
        </header>
        <main>{children}</main>
      </div>
    </div>
  );
}
