import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock, Server, ShieldCheck, XCircle } from 'lucide-react';
import { MeterRow, PageHead, Panel, SearchInput, StaffSelect } from '../../../components/staff/StaffUI';
import type { AuditStatus, StaffAccountRole } from '../../../data/staffData';
import { useStaffList } from '../../../hooks/useStaff';
import { cn } from '../../../lib/format';
import { RolePill } from './StaffAccountsPage';

const statusStyle: Record<AuditStatus, { cls: string; icon: typeof CheckCircle2 }> = {
  success: { cls: 'bg-emerald-50 text-emerald-600', icon: CheckCircle2 },
  failed: { cls: 'bg-red-50 text-red-600', icon: XCircle },
  warning: { cls: 'bg-amber-50 text-amber-600', icon: AlertTriangle },
};

const metrics = [
  ['Active Users', '17'],
  ['API Response', '142 ms'],
  ['DB Status', 'Healthy'],
  ['Pending Errors', '2'],
  ['Version', 'OASIS v1.0.0'],
  ['Last Backup', '3:00 AM'],
  ['Uptime Days', '41 days'],
  ['DB Connections', '8 / 100'],
];

export function SecurityPage() {
  const log = useStaffList('auditLog');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<AuditStatus | 'all'>('all');
  const [role, setRole] = useState<StaffAccountRole | 'all'>('all');

  const q = query.trim().toLowerCase();
  const rows = log.filter((e) => (status === 'all' || e.status === status) && (role === 'all' || e.role === role) && (!q || `${e.user} ${e.action} ${e.module} ${e.ip}`.toLowerCase().includes(q)));
  const count = (s: AuditStatus) => log.filter((e) => e.status === s).length;
  const summary = [
    { s: 'success' as const, label: 'Successful Actions', cls: 'bg-emerald-50 text-emerald-700' },
    { s: 'failed' as const, label: 'Failed Attempts', cls: 'bg-red-50 text-red-700' },
    { s: 'warning' as const, label: 'Warnings', cls: 'bg-amber-50 text-amber-700' },
  ];

  return (
    <div className="mx-auto w-full max-w-[1280px] space-y-5 px-4 py-6 sm:px-6">
      <PageHead title="Security & Audit" subtitle="Authentication logs, system monitoring, and error tracking" />

      <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <Panel
          title={<span className="flex items-center gap-2"><Server className="size-[15px] text-link" /> System Health Monitoring</span>}
          right={<span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-600">99.87% Uptime</span>}
        >
          <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
            <MeterRow label="CPU Usage" value={34} color="bg-[#51a2ff]" />
            <MeterRow label="Memory" value={58} color="bg-[#ffb900]" />
            <MeterRow label="Disk Usage" value={42} color="bg-[#c27aff]" />
            <MeterRow label="System Load" value={42} color="bg-[#00d5be]" />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {metrics.map(([label, value]) => (
              <div key={label} className="rounded-md bg-[#f8fafd] px-3 py-2">
                <p className="text-[9px] leading-[14px] font-bold tracking-[0.9px] text-hint uppercase">{label}</p>
                <p className="pt-0.5 text-xs font-bold text-primary">{value}</p>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title={<span className="flex items-center gap-2"><ShieldCheck className="size-[15px] text-link" /> Audit Summary</span>}>
          <div className="space-y-2">
            {summary.map(({ s, label, cls }) => {
              const Icon = statusStyle[s].icon;
              return (
                <button key={s} type="button" onClick={() => setStatus(status === s ? 'all' : s)} aria-pressed={status === s} className={cn('flex w-full items-center gap-3 rounded-[10px] px-4 py-3 text-left ring-primary/20 hover:ring-2', cls, status === s && 'ring-2')}>
                  <Icon className="size-4" />
                  <span>
                    <span className="block font-display text-lg leading-6 font-bold">{count(s)}</span>
                    <span className="block text-[9px] font-bold tracking-[0.9px] uppercase">{label}</span>
                  </span>
                </button>
              );
            })}
          </div>
          {count('failed') > 0 && (
            <p className="mt-3 flex gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-xs leading-5 text-red-800">
              <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
              <span><strong>{count('failed')} failed login attempts</strong> detected. Review IP addresses in the audit log.</span>
            </p>
          )}
        </Panel>
      </div>

      <Panel flush className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 border-b border-primary/[0.06] px-5 py-4">
          <h2 className="text-sm font-bold text-primary">Audit Log</h2>
          <span className="text-[10px] font-medium text-hint">{rows.length} entries</span>
          <div className="ml-auto flex flex-wrap gap-2">
            <SearchInput value={query} onChange={setQuery} placeholder="Search logs…" className="sm:w-44" />
            <StaffSelect aria-label="Filter by role" value={role} onChange={(e) => setRole(e.target.value as typeof role)} className="w-32">
              <option value="all">All roles</option><option value="admin">admin</option><option value="registrar">registrar</option><option value="accounting">accounting</option>
            </StaffSelect>
            <StaffSelect aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className="w-28">
              <option value="all">All status</option><option value="success">success</option><option value="failed">failed</option><option value="warning">warning</option>
            </StaffSelect>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-left">
            <thead>
              <tr className="bg-[#f8fafd] text-[10px] font-bold tracking-[0.5px] text-hint uppercase">
                {['Timestamp', 'User', 'Role', 'Action', 'Module', 'IP', 'Status'].map((h, i) => <th key={h} className={cn('py-3', i === 0 ? 'pl-5' : 'px-3')}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map((e) => {
                const st = statusStyle[e.status];
                return (
                  <tr key={e.id} className="h-[45px] border-b border-primary/[0.04] text-xs last:border-0">
                    <td className="pl-5"><span className="flex items-center gap-1 font-mono text-[10px] text-hint"><Clock className="size-[9px]" /> {e.at}</span></td>
                    <td className={cn('px-3', e.user === 'UNKNOWN' ? 'font-bold text-[#fb2c36]' : 'font-medium text-primary')}>{e.user}</td>
                    <td className="px-3">{e.role && <RolePill role={e.role} className="text-[9px]" />}</td>
                    <td className="px-3 text-muted-foreground">{e.action}</td>
                    <td className="px-3 text-hint">{e.module}</td>
                    <td className="px-3 font-mono text-[10px] text-hint">{e.ip}</td>
                    <td className="px-3"><span className={cn('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-bold', st.cls)}><st.icon className="size-[9px]" /> {e.status}</span></td>
                  </tr>
                );
              })}
              {rows.length === 0 && <tr><td colSpan={7} className="py-10 text-center text-sm text-hint">No log entries match.</td></tr>}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
