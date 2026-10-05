import { CheckCircle2, Clock, Download } from 'lucide-react';
import { CardSection, InfoNote, OutlineAction, Pill, PortalCard, PortalPage, SectionLabel } from '../../components/portal/PortalUI';
import { useOASIS } from '../../context/OASISContext';
import { portalStudent, type PortalPaymentMethod } from '../../data/portalData';
import { useAssessmentSummary, useFees } from '../../hooks/useData';
import { cn, peso } from '../../lib/format';

const methodTone: Record<PortalPaymentMethod, 'blue' | 'teal' | 'purple'> = { GCash: 'blue', Cash: 'teal', 'Bank Transfer': 'purple' };

export function PaymentHistoryPage() {
  const { pushToast } = useOASIS();
  const { payments: portalPayments } = useFees();
  const { total, paid, balance } = useAssessmentSummary();
  const confirmed = portalPayments.filter((p) => p.status === 'Confirmed');
  const pending = portalPayments.filter((p) => p.status === 'Pending');

  const exportCsv = () => {
    const header = ['Ref. No.', 'Date', 'Description', 'Method', 'Amount', 'Receipt No.', 'Status'];
    const rows = portalPayments.map((p) => [p.ref, p.date, p.description, p.method, p.amount.toFixed(2), p.receiptNo ?? '', p.status]);
    const csv = [header, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${portalStudent.studentId}-payment-history.csv`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast({ tone: 'success', title: 'Payment history exported', message: a.download });
  };

  const stats = [
    { value: peso(total), label: 'Total Assessment', hint: 'For this semester', cls: 'bg-primary text-white', hintCls: 'text-white/60' },
    { value: peso(paid), label: 'Total Paid', hint: `${confirmed.length} confirmed payments`, cls: 'bg-emerald-500 text-white', hintCls: 'text-white/70' },
    { value: peso(balance), label: 'Balance Due', hint: balance > 0 ? 'Please settle soon' : 'Fully settled', cls: 'border border-red-200 bg-red-50 text-primary', hintCls: 'text-muted-foreground' },
  ];

  return (
    <PortalPage
      title="Payment History"
      subtitle={`${portalStudent.semester} · ${portalStudent.academicYear}`}
      action={<OutlineAction icon={<Download className="size-[13px]" />} onClick={exportCsv}>Export</OutlineAction>}
    >
      <div className="mb-6 grid gap-4 md:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className={cn('rounded-2xl px-6 py-6', s.cls)}>
            <p className="font-display text-[26px] leading-8 font-bold">{s.value}</p>
            <p className="mt-2 text-[10px] leading-[15px] font-semibold tracking-[1px] uppercase opacity-80">{s.label}</p>
            <p className={cn('text-xs leading-4', s.hintCls)}>{s.hint}</p>
          </div>
        ))}
      </div>

      <PortalCard className="mb-6">
        <CardSection label="Payment Records" />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left">
            <thead>
              <tr className="bg-[#f8fafd] text-[10px] leading-[15px] font-bold tracking-[0.5px] text-hint uppercase">
                <th className="py-3 pr-4 pl-6">Ref. No.</th>
                <th className="py-3 pr-4">Date</th>
                <th className="py-3 pr-4">Description</th>
                <th className="py-3 pr-4">Method</th>
                <th className="py-3 pr-4">Amount</th>
                <th className="py-3 pr-4">Receipt No.</th>
                <th className="py-3 pr-6">Status</th>
              </tr>
            </thead>
            <tbody>
              {portalPayments.map((p) => (
                <tr key={p.ref} className="h-[57px] border-b border-primary/5">
                  <td className="py-2 pr-4 pl-6 font-mono text-xs leading-4 font-bold text-link">{p.ref}</td>
                  <td className="py-2 pr-4 text-xs leading-4 text-primary">{p.date}</td>
                  <td className="py-2 pr-4 text-sm leading-5 text-primary">{p.description}</td>
                  <td className="py-2 pr-4"><Pill tone={methodTone[p.method]} bordered={false}>{p.method}</Pill></td>
                  <td className={cn('py-2 pr-4 text-sm leading-5 font-bold', p.status === 'Pending' ? 'text-hint' : 'text-primary')}>{peso(p.amount)}</td>
                  <td className="py-2 pr-4 font-mono text-xs leading-4 text-muted-foreground">{p.receiptNo ?? '—'}</td>
                  <td className="py-2 pr-6">
                    {p.status === 'Confirmed' ? (
                      <Pill tone="emerald" icon={<CheckCircle2 className="size-[9px]" />}>Confirmed</Pill>
                    ) : (
                      <Pill tone="amber" icon={<Clock className="size-[9px]" />}>Pending</Pill>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-primary/[0.08] bg-[#f8fafd] font-bold">
                <td className="py-4 pl-6 text-xs leading-4 text-primary" colSpan={4}>Confirmed Total</td>
                <td className="py-4 pr-4 text-sm leading-5 text-emerald-600">{peso(paid)}</td>
                <td colSpan={2} />
              </tr>
            </tfoot>
          </table>
        </div>
      </PortalCard>

      {pending.length > 0 && (
        <div className="mb-6 overflow-hidden rounded-2xl border border-amber-200 bg-white shadow-sm">
          <div className="border-b border-amber-100 bg-amber-50 px-6 py-3.5">
            <SectionLabel className="text-amber-700">Upcoming / Pending Payment</SectionLabel>
          </div>
          {pending.map((p) => (
            <div key={p.ref} className="flex items-center justify-between gap-4 px-6 py-4">
              <div>
                <p className="text-sm leading-5 font-semibold text-primary">{p.description}</p>
                <p className="text-xs leading-4 text-hint">{p.date}</p>
              </div>
              <p className="text-sm leading-5 font-bold text-amber-700">{peso(p.amount)}</p>
            </div>
          ))}
        </div>
      )}

      <InfoNote>
        If you believe there is a discrepancy in your payment records, please contact the Finance Office with your official receipts. Office hours: Monday–Friday, 8:00 AM – 4:00 PM.
      </InfoNote>
    </PortalPage>
  );
}
