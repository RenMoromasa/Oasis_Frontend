import { Activity, Clock, CreditCard, FileUp, MessageSquare, Server, TrendingUp, Users } from 'lucide-react';
import { BarChart, HeroBanner, MeterRow, Panel, StaffPage, StatCard } from '../../../components/staff/StaffUI';
import { adminActivity, CURRENT_TERM, enrollmentTrend, STAFF_TODAY_LABEL } from '../../../data/staffData';
import { useStaffList } from '../../../hooks/useStaff';
import { cn } from '../../../lib/format';

const breakdown = [
  { value: 248, label: 'BSAMT', cls: 'bg-link/10 text-link' },
  { value: 164, label: 'BSAVT', cls: 'bg-accent/15 text-[#c98200]' },
  { value: 118, label: 'New', cls: 'bg-emerald-50 text-emerald-700' },
  { value: 14, label: 'Transfer', cls: 'bg-purple-50 text-purple-700' },
];

const health = [
  { label: 'Active Users', value: '17' },
  { label: 'API Response', value: '142 ms' },
  { label: 'Last Backup', value: '3:00 AM' },
  { label: 'DB Status', value: 'Healthy' },
];

export function AdminDashboard() {
  const inquiries = useStaffList('inquiries');
  const open = inquiries.filter((i) => i.status === 'Open' || i.status === 'Pending').length;

  return (
    <StaffPage>
      <HeroBanner
        title="Administrator Dashboard"
        subtitle={`${STAFF_TODAY_LABEL} · ${CURRENT_TERM}`}
        right={
          <span className="flex items-center gap-2 rounded-[10px] border border-accent/25 bg-accent/15 px-4 py-2 text-xs font-bold text-accent">
            <Activity className="size-3.5" /> System Operational
          </span>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Users} tone="navy" value="412" label="Total Enrolled" hint="+5.9% vs last AY" />
        <StatCard icon={MessageSquare} tone="blue" value={open} label="Open Inquiries" hint="Awaiting response" />
        <StatCard icon={FileUp} tone="amber" value="5" label="Pending Applicants" hint="Needs review/approval" />
        <StatCard icon={CreditCard} tone="emerald" value="2" label="Pending Payments" hint="Awaiting verification" />
      </div>

      <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <Panel>
          <div className="flex items-start justify-between gap-3 pb-4">
            <div>
              <h2 className="text-sm leading-5 font-bold text-primary">5-Year Enrollment Trend</h2>
              <p className="text-[10px] leading-4 text-hint">BSAMT vs BSAVT enrollment per academic year</p>
            </div>
            <span className="flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
              <TrendingUp className="size-2.5" /> +5.9% YoY
            </span>
          </div>
          <BarChart
            labels={enrollmentTrend.map((t) => t.year)}
            series={[
              { label: 'BSAMT', color: 'bg-link', values: enrollmentTrend.map((t) => t.amt) },
              { label: 'BSAVT', color: 'bg-accent', values: enrollmentTrend.map((t) => t.avt) },
            ]}
            max={260}
          />
        </Panel>

        <Panel title="Enrollment Breakdown">
          <div className="grid grid-cols-2 gap-2">
            {breakdown.map((b) => (
              <div key={b.label} className={cn('rounded-[10px] p-3 text-center', b.cls)}>
                <p className="font-display text-xl leading-7 font-bold">{b.value}</p>
                <p className="text-[9px] leading-[14px] font-bold tracking-[0.9px] uppercase">{b.label}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 space-y-2.5 border-t border-primary/[0.06] pt-3">
            <MeterRow label="Male" value={72} color="bg-link" />
            <MeterRow label="Female" value={28} color="bg-[#fb64b6]" />
          </div>
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel
          title={<span className="flex items-center gap-2"><Server className="size-[15px] text-link" /> System Health</span>}
          right={<span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-600">99.87% uptime</span>}
        >
          <div className="space-y-3">
            <MeterRow label="CPU Usage" value={34} color="bg-[#51a2ff]" />
            <MeterRow label="Memory" value={58} color="bg-[#ffb900]" />
            <MeterRow label="Disk" value={42} color="bg-[#c27aff]" />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            {health.map((h) => (
              <div key={h.label} className="rounded-md bg-[#f8fafd] px-3 py-2">
                <p className="text-[9px] leading-[14px] font-bold tracking-[0.9px] text-hint uppercase">{h.label}</p>
                <p className="pt-0.5 text-[11px] font-bold text-primary">{h.value}</p>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title={<span className="flex items-center gap-2"><Clock className="size-[15px] text-link" /> Recent Activity</span>}>
          <ul className="space-y-3">
            {adminActivity.map((a) => (
              <li key={a.text} className="flex gap-2.5">
                <span className={cn('mt-1.5 size-1.5 shrink-0 rounded-full', a.ok ? 'bg-[#00d492]' : 'bg-[#ff6467]')} />
                <div>
                  <p className="text-xs leading-[17px] text-primary">{a.text}</p>
                  <p className="pt-0.5 text-[10px] leading-4 text-hint">{a.by}</p>
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </StaffPage>
  );
}
