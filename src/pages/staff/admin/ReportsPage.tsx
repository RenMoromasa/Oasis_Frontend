import { BookOpen, CreditCard, Download, Printer, TrendingUp, Users } from 'lucide-react';
import { Donut, HBars, LineChart, PageHead, Panel, shortDate } from '../../../components/staff/StaffUI';
import { assessmentTotal, enrollmentSplit, enrollmentTrend, type StaffPaymentStatus } from '../../../data/staffData';
import { useStaffList } from '../../../hooks/useStaff';
import { downloadCsv } from '../../../lib/csv';
import { cn, peso } from '../../../lib/format';

export const paymentStatusCls: Record<StaffPaymentStatus, string> = {
  confirmed: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  pending: 'border-amber-200 bg-amber-50 text-amber-700',
  rejected: 'border-red-200 bg-red-50 text-red-700',
};
export const paymentStatusLabel: Record<StaffPaymentStatus, string> = { confirmed: 'confirmed', pending: 'pending verification', rejected: 'rejected' };

/** Totals shared by the Admin reports and Accounting dashboard. */
export function useFinanceTotals() {
  const payments = useStaffList('payments');
  const accounts = useStaffList('studentAccounts');
  const fees = useStaffList('fees');
  const collected = payments.filter((p) => p.status === 'confirmed').reduce((s, p) => s + p.amount, 0);
  const outstanding = accounts.reduce((s, a) => s + Math.max(assessmentTotal(fees, a.units, a.program) - a.paid, 0), 0);
  return { payments, accounts, fees, collected, outstanding };
}

export function ReportsPage() {
  const { payments, collected, outstanding } = useFinanceTotals();
  const latest = enrollmentTrend[enrollmentTrend.length - 1];
  const prev = enrollmentTrend[enrollmentTrend.length - 2];
  const total = latest.amt + latest.avt;
  const growth = ((total - (prev.amt + prev.avt)) / (prev.amt + prev.avt)) * 100;
  const methods = (['GCash', 'Cash', 'Bank Transfer', 'Online'] as const).map((m) => ({ label: m, value: payments.filter((p) => p.method === m).length }));

  const exportCsv = () =>
    downloadCsv(
      'oasis-payment-report.csv',
      ['ID', 'Date', 'Student', 'Student No.', 'Description', 'Amount', 'Method', 'Status'],
      payments.map((p) => [p.id, p.date, p.student, p.studentId, p.description, p.amount.toFixed(2), p.method, p.status]),
    );

  const tiles = [
    { icon: Users, value: total, label: 'Total Enrolled', hint: 'AY 2026–2027', cls: 'bg-primary text-white' },
    { icon: TrendingUp, value: `+${growth.toFixed(1)}%`, label: 'Enrollment Growth', hint: 'vs last AY', cls: 'bg-emerald-50 text-emerald-700' },
    { icon: CreditCard, value: peso(collected), label: 'Total Collected', hint: 'Confirmed payments', cls: 'bg-blue-50 text-link' },
    { icon: BookOpen, value: peso(outstanding), label: 'Outstanding Balance', hint: 'Across all students', cls: 'bg-amber-50 text-amber-700' },
  ];

  return (
    <div id="print-area" className="mx-auto w-full max-w-[1280px] space-y-5 px-4 py-6 sm:px-6">
      <PageHead
        title="Reports & Analytics"
        subtitle="Enrollment statistics, payment reports, and visual dashboards"
        action={
          <div className="no-print flex gap-2">
            <button type="button" onClick={exportCsv} className="inline-flex items-center gap-1.5 rounded-md border border-primary/10 bg-white px-4 py-2 text-xs font-semibold text-muted-foreground hover:bg-chip"><Download className="size-[13px]" /> Export CSV</button>
            <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-navy-900"><Printer className="size-[13px]" /> Print Report</button>
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.label} className={cn('flex items-start gap-3 rounded-[10px] px-5 py-4', t.cls)}>
            <t.icon className="mt-1 size-[18px] shrink-0 opacity-80" />
            <div>
              <p className="font-display text-xl leading-7 font-bold">{t.value}</p>
              <p className="text-[9px] leading-[14px] font-bold tracking-[0.9px] uppercase">{t.label}</p>
              <p className="text-[11px] leading-4 opacity-80">{t.hint}</p>
            </div>
          </div>
        ))}
      </div>

      <Panel title="5-Year Enrollment Trend (BSAMT + BSAVT)">
        <LineChart
          labels={enrollmentTrend.map((t) => t.year)}
          max={260}
          series={[
            { label: 'BSAMT', stroke: '#1a5cad', fill: 'rgba(26,92,173,0.08)', values: enrollmentTrend.map((t) => t.amt) },
            { label: 'BSAVT', stroke: '#f5a520', fill: 'rgba(245,165,32,0.10)', values: enrollmentTrend.map((t) => t.avt) },
          ]}
        />
      </Panel>

      <div className="grid gap-4 md:grid-cols-3">
        <Panel title="By Program"><Donut parts={[{ label: 'BSAMT', value: latest.amt, color: '#1a5cad' }, { label: 'BSAVT', value: latest.avt, color: '#f5a520' }]} /></Panel>
        <Panel title="By Year Level"><Donut parts={enrollmentSplit.byYear.map((p, i) => ({ ...p, color: ['#1a5cad', '#3d5a80'][i] }))} /></Panel>
        <Panel title="By Gender"><Donut parts={enrollmentSplit.byGender.map((p, i) => ({ ...p, color: ['#4d9bf0', '#fb64b6'][i] }))} /></Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Payment Methods"><HBars rows={methods} /></Panel>
        <Panel title="Enrollment History Table">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[420px] text-left text-xs">
              <thead>
                <tr className="border-b border-primary/[0.06] text-[10px] font-bold tracking-[0.5px] text-hint uppercase">
                  {['Academic Year', 'BSAMT', 'BSAVT', 'Total', 'Change'].map((h) => <th key={h} className="py-2 pr-3">{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {enrollmentTrend.map((t, i) => {
                  const sum = t.amt + t.avt;
                  const prevSum = i ? enrollmentTrend[i - 1].amt + enrollmentTrend[i - 1].avt : null;
                  return (
                    <tr key={t.year} className="h-[33px] border-b border-primary/[0.04] last:border-0">
                      <td className="pr-3 font-medium text-primary">{t.year}</td>
                      <td className="pr-3 text-muted-foreground">{t.amt}</td>
                      <td className="pr-3 text-muted-foreground">{t.avt}</td>
                      <td className="pr-3 font-bold text-primary">{sum}</td>
                      <td className={cn('pr-3', prevSum === null ? 'text-primary' : 'font-semibold text-emerald-600')}>{prevSum === null ? '—' : `+${sum - prevSum}`}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>

      <Panel flush title="Recent Payment Summary" className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left">
            <thead>
              <tr className="bg-[#f8fafd] text-[10px] font-bold tracking-[0.5px] text-hint uppercase">
                {['ID', 'Date', 'Student', 'Description', 'Amount', 'Method', 'Status'].map((h, i) => <th key={h} className={cn('py-3', i === 0 ? 'pl-5' : 'px-3')}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {payments.slice(0, 8).map((p) => (
                <tr key={p.id} className="h-[45px] border-b border-primary/[0.04] text-xs last:border-0">
                  <td className="pl-5 font-mono text-[10px] text-hint">{p.id}</td>
                  <td className="px-3 text-muted-foreground">{shortDate(p.date)}</td>
                  <td className="px-3 text-primary">{p.student}</td>
                  <td className="px-3 text-muted-foreground">{p.description}</td>
                  <td className="px-3 text-sm font-bold text-primary">{peso(p.amount)}</td>
                  <td className="px-3 text-muted-foreground">{p.method}</td>
                  <td className="px-3"><span className={cn('rounded-full border px-2 py-0.5 text-[9px] font-bold', paymentStatusCls[p.status])}>{paymentStatusLabel[p.status]}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
