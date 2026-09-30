import { Building2, CreditCard, Printer, Smartphone } from 'lucide-react';
import { CardSection, InfoNote, OutlineAction, PortalCard, PortalPage, WarningNote } from '../../components/portal/PortalUI';
import { feeGroups, paymentOptions, portalPayments, portalStudent, type FeeGroup } from '../../data/portalData';
import { cn, peso } from '../../lib/format';

const groupChip: Record<FeeGroup['category'], string> = {
  'Tuition Fees': 'bg-primary/10 text-primary',
  'Laboratory Fees': 'bg-teal-50 text-teal-700',
  'Miscellaneous Fees': 'bg-blue-50 text-blue-700',
  'Other Fees': 'bg-slate-100 text-slate-600',
};

const optionIcon = { 'Over-the-Counter': CreditCard, GCash: Smartphone, 'Bank Transfer': Building2 } as const;

/** Assessment totals derived from the fee breakdown and confirmed payments. */
export function useAssessmentSummary() {
  const total = feeGroups.flatMap((g) => g.items).reduce((s, i) => s + i.amount, 0);
  const paid = portalPayments.filter((p) => p.status === 'Confirmed').reduce((s, p) => s + p.amount, 0);
  const balance = Math.max(total - paid, 0);
  return { total, paid, balance, pct: Math.round((paid / total) * 100) };
}

export function BalancePage() {
  const { total, paid, balance, pct } = useAssessmentSummary();

  return (
    <PortalPage
      title="Assessment & Balance"
      subtitle={`${portalStudent.semester} · ${portalStudent.academicYear}`}
      action={<OutlineAction icon={<Printer className="size-[13px]" />} onClick={() => window.print()}>Print SOA</OutlineAction>}
    >
      <div id="print-area" className="space-y-6">
        {/* Balance hero */}
        <div className="flex flex-wrap items-center justify-between gap-5 rounded-2xl bg-primary px-7 py-6">
          <div>
            <p className="text-[10px] leading-[15px] font-bold tracking-[1px] text-white/50 uppercase">Balance Due</p>
            <p className="mt-1 font-display text-4xl leading-10 font-bold text-white">{peso(balance)}</p>
            <p className="mt-1.5 text-xs leading-4 text-white/60">{peso(paid)} paid of {peso(total)} total assessment</p>
          </div>
          <div className="w-40 rounded-[10px] bg-white/10 px-5 py-4">
            <p className="text-[10px] leading-[15px] font-bold tracking-[1px] text-white/60 uppercase">Progress</p>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/20" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
              <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
            </div>
            <p className="mt-1.5 text-xs leading-4 font-semibold text-white">{pct}% settled</p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {/* Breakdown */}
          <PortalCard>
            <CardSection label="Assessment Breakdown" right={<span className="text-xs leading-4 font-bold text-primary">{peso(total)}</span>} />
            {feeGroups.map((g) => {
              const subtotal = g.items.reduce((s, i) => s + i.amount, 0);
              return (
                <div key={g.category}>
                  <div className="flex items-center justify-between border-b border-primary/[0.04] bg-[#f8fafd] px-5 py-2.5">
                    <span className={cn('rounded-full px-2 py-0.5 text-[10px] leading-[15px] font-bold', groupChip[g.category])}>{g.category}</span>
                    <span className="text-xs leading-4 font-bold text-muted-foreground">{peso(subtotal)}</span>
                  </div>
                  {g.items.map((item) => (
                    <div key={item.label} className="flex items-center justify-between gap-4 border-b border-primary/[0.04] px-5 py-3">
                      <span className="text-xs leading-4 text-muted-foreground">{item.label}</span>
                      <span className="text-xs leading-4 font-semibold text-primary">{peso(item.amount)}</span>
                    </div>
                  ))}
                </div>
              );
            })}
            <div className="flex items-center justify-between bg-primary px-5 py-4">
              <span className="text-xs leading-4 font-bold text-white">Total Assessment</span>
              <span className="text-sm leading-5 font-bold text-accent">{peso(total)}</span>
            </div>
          </PortalCard>

          <div className="space-y-5">
            <PortalCard>
              <CardSection label="Payment Summary" />
              <dl className="px-6 py-3">
                <div className="flex items-center justify-between border-b border-primary/5 py-3.5">
                  <dt className="text-xs leading-4 text-muted-foreground">Total Assessment</dt>
                  <dd className="text-sm leading-5 font-semibold text-primary">{peso(total)}</dd>
                </div>
                <div className="flex items-center justify-between border-b border-primary/5 py-3.5">
                  <dt className="text-xs leading-4 text-muted-foreground">Total Payments Made</dt>
                  <dd className="text-sm leading-5 font-semibold text-emerald-600">{peso(paid)}</dd>
                </div>
                <div className="flex items-center justify-between py-3.5">
                  <dt className="text-xs leading-4 text-muted-foreground">Balance Due</dt>
                  <dd className={cn('text-sm leading-5 font-bold', balance > 0 ? 'text-red-600' : 'text-emerald-600')}>{peso(balance)}</dd>
                </div>
              </dl>
            </PortalCard>

            {balance > 0 && (
              <WarningNote>
                You have a balance of <strong>{peso(balance)}</strong>. Please settle this at the Finance Office before the payment deadline to avoid penalties.
              </WarningNote>
            )}

            <PortalCard>
              <CardSection label="Payment Options" />
              <ul className="space-y-4 px-6 py-5">
                {paymentOptions.map((o) => {
                  const Icon = optionIcon[o.name as keyof typeof optionIcon];
                  return (
                    <li key={o.name} className="flex items-start gap-3">
                      <span className="grid size-7 shrink-0 place-items-center rounded-md bg-chip text-link"><Icon className="size-3.5" /></span>
                      <span>
                        <span className="block text-xs leading-4 font-semibold text-primary">{o.name}</span>
                        <span className="block text-[10px] leading-[15px] text-hint">{o.detail}</span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </PortalCard>
          </div>
        </div>

        <InfoNote>
          Always request an official receipt (OR) for every payment. Keep all receipts for your records. The Finance Office is located at the Administration Building, Ground Floor.
        </InfoNote>
      </div>
    </PortalPage>
  );
}
