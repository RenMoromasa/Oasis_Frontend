import { useState, type ReactNode } from 'react';
import { AlertCircle, Banknote, Building2, CheckCircle2, Clock, CreditCard, Download, FileText, Info, Plus, Printer, Smartphone, TrendingUp, XCircle } from 'lucide-react';
import { QRPreview } from '../../../components/payments/QRPreview';
import { BarChart, HeroBanner, PageHead, Panel, PrimaryAction, SearchInput, StaffPage, StaffSelect, StatCard, shortDate } from '../../../components/staff/StaffUI';
import { LOGO_SRC } from '../../../components/ui/Brand';
import { Button } from '../../../components/ui/Button';
import { Field, Input, Select } from '../../../components/ui/FormField';
import { IconButton } from '../../../components/ui/IconButton';
import { Modal } from '../../../components/ui/Modal';
import { useOASIS } from '../../../context/OASISContext';
import { paymentAccounts } from '../../../data/mockData';
import { assessmentTotal, monthlyCollections, STAFF_TODAY, STAFF_TODAY_LABEL, staffUsers, type StaffPayment, type StaffPaymentMethod, type StaffPaymentStatus } from '../../../data/staffData';
import { useStaffEdit, useStaffList } from '../../../hooks/useStaff';
import { downloadCsv } from '../../../lib/csv';
import { cn, peso } from '../../../lib/format';
import { FeeCalculator } from '../admin/FeeConfigPage';
import { paymentStatusCls, paymentStatusLabel, useFinanceTotals } from '../admin/ReportsPage';

const METHODS: StaffPaymentMethod[] = ['GCash', 'Cash', 'Bank Transfer', 'Online'];
const sum = (list: StaffPayment[]) => list.reduce((s, p) => s + p.amount, 0);
const shortName = (full: string) => full.replace(/^(Mr|Ms|Mrs|Dr)\.\s+/, '').split(' ').slice(-2).map((w, i) => (i === 0 ? `${w[0]}.` : w)).join(' ');

/* ───────── Dashboard ───────── */

export function AccountingDashboard() {
  const { payments, collected, outstanding } = useFinanceTotals();
  const by = (s: StaffPaymentStatus) => payments.filter((p) => p.status === s);
  const today = payments.filter((p) => p.date === STAFF_TODAY);

  return (
    <StaffPage>
      <HeroBanner
        title="Accounting Dashboard"
        subtitle={STAFF_TODAY_LABEL}
        right={<span className="flex items-center gap-2 rounded-[10px] border border-[#00bc7d]/30 bg-[#00bc7d]/20 px-3 py-2 text-xs font-bold text-[#00d492]"><TrendingUp className="size-[13px]" /> Finance Overview</span>}
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard size="sm" icon={CheckCircle2} tone="emerald" value={peso(collected)} label="Total Collected" hint="Confirmed payments" />
        <StatCard size="sm" icon={Clock} tone="amber" value={peso(sum(by('pending')))} label="Pending Verification" hint={`${by('pending').length} payments`} />
        <StatCard size="sm" icon={AlertCircle} tone="red" value={peso(outstanding)} label="Total Outstanding" hint="Across all students" />
        <StatCard size="sm" icon={CreditCard} tone="blue" value={today.length} label="Transactions Today" hint="Payments processed" />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Monthly Collections (AY 2026–2027)">
          <BarChart labels={monthlyCollections.map((m) => m.month)} series={[{ label: 'Collections', color: 'bg-[#34d399]', values: monthlyCollections.map((m) => m.amount) }]} max={100000} format={(v) => `₱${Math.round(v / 1000)}k`} />
        </Panel>
        <Panel flush title="Recent Payments">
          <ul>
            {payments.slice(0, 5).map((p) => (
              <li key={p.id} className="flex items-center gap-3 border-b border-primary/[0.04] px-5 py-3 last:border-0">
                <span className={cn('size-2 shrink-0 rounded-full', p.status === 'confirmed' ? 'bg-[#00d492]' : p.status === 'pending' ? 'bg-[#ffb900]' : 'bg-[#ff6467]')} />
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-semibold text-primary">{p.student}</span>
                  <span className="block truncate text-[10px] text-hint">{p.description}</span>
                </span>
                <span className="text-right">
                  <span className="block text-sm font-bold text-primary">{peso(p.amount)}</span>
                  <span className="block text-[10px] text-hint">{p.method}</span>
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {([
          ['confirmed', 'Confirmed Payments', 'border-emerald-200 bg-emerald-50'],
          ['pending', 'Pending Payments', 'border-amber-200 bg-amber-50'],
          ['rejected', 'Rejected Payments', 'border-red-200 bg-red-50'],
        ] as const).map(([s, label, cls]) => (
          <div key={s} className={cn('rounded-[10px] border px-4 py-3', cls)}>
            <p className="text-[10px] font-bold tracking-[0.9px] text-hint uppercase">{label}</p>
            <p className="font-display text-xl leading-7 font-bold text-primary">{by(s).length}</p>
            <p className="text-xs text-muted-foreground">{peso(sum(by(s)))}</p>
          </div>
        ))}
      </div>
    </StaffPage>
  );
}

/* ───────── Fee assessment ───────── */

export function FeeAssessmentPage() {
  const { accounts, fees, outstanding } = useFinanceTotals();
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const rows = accounts
    .map((a) => {
      const assessment = assessmentTotal(fees, a.units, a.program);
      return { ...a, assessment, balance: Math.max(assessment - a.paid, 0) };
    })
    .filter((a) => !q || `${a.name} ${a.id}`.toLowerCase().includes(q));
  const withBalance = rows.filter((r) => r.balance > 0).length;

  return (
    <StaffPage>
      <PageHead title="Fee Assessment" subtitle="Tuition and miscellaneous fee breakdown per student" />
      <div className="grid gap-4 lg:grid-cols-[1fr_2fr]">
        <FeeCalculator fees={fees} title="Assessment Calculator" detailed />
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-[1fr_2fr]">
            <div className="rounded-[10px] border border-red-200 bg-red-50 p-4 text-center">
              <p className="font-display text-2xl font-bold text-red-700">{withBalance}</p>
              <p className="text-[9px] font-bold tracking-[0.9px] text-red-600 uppercase">With Balance</p>
            </div>
            <div className="rounded-[10px] border border-amber-200 bg-amber-50 p-4 text-center">
              <p className="font-display text-2xl font-bold text-amber-700">{peso(outstanding)}</p>
              <p className="text-[9px] font-bold tracking-[0.9px] text-amber-600 uppercase">Total Outstanding Balance</p>
            </div>
          </div>
          <p className="flex gap-3 rounded-[10px] border border-blue-200 bg-blue-50 px-4 py-3 text-xs leading-5 text-link">
            <Info className="mt-0.5 size-[13px] shrink-0" />
            <span>Standard assessment is based on <strong>20 units</strong>. Adjust the unit count to recalculate. Assessment applies uniformly to all enrolled students unless individual adjustments are made.</span>
          </p>
        </div>
      </div>
      <Panel flush className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-primary/[0.06] px-5 py-4">
          <h2 className="text-sm font-bold text-primary">Student Assessment &amp; Balance</h2>
          <SearchInput value={query} onChange={setQuery} placeholder="Search…" className="sm:w-44" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left">
            <thead>
              <tr className="bg-[#f8fafd] text-[10px] font-bold tracking-[0.5px] text-hint uppercase">
                {['Student', 'Program', 'Year', 'Units', 'Assessment', 'Paid', 'Balance', 'Status'].map((h, i) => <th key={h} className={cn('py-3', i === 0 ? 'pl-5' : 'px-3', i === 3 && 'text-center')}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="h-14 border-b border-primary/[0.04] text-xs last:border-0">
                  <td className="pl-5"><p className="font-semibold text-primary">{r.name}</p><p className="font-mono text-[10px] text-hint">{r.id}</p></td>
                  <td className="px-3 text-muted-foreground">{r.program}</td>
                  <td className="px-3 text-muted-foreground">{r.year}</td>
                  <td className="px-3 text-center text-muted-foreground">{r.units}</td>
                  <td className="px-3 text-sm font-bold text-primary">{peso(r.assessment)}</td>
                  <td className="px-3 text-sm font-semibold text-emerald-600">{peso(r.paid)}</td>
                  <td className={cn('px-3 text-sm font-bold', r.balance > 0 ? 'text-red-600' : 'text-emerald-600')}>{peso(r.balance)}</td>
                  <td className="px-3"><span className={cn('rounded-full px-2 py-0.5 text-[9px] font-bold', r.balance > 0 ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700')}>{r.balance > 0 ? 'With Balance' : 'Fully Paid'}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </StaffPage>
  );
}

/* ───────── Payment processing ───────── */

function usePaymentFilters(payments: StaffPayment[]) {
  const [query, setQuery] = useState('');
  const [method, setMethod] = useState<StaffPaymentMethod | 'all'>('all');
  const [status, setStatus] = useState<StaffPaymentStatus | 'all'>('all');
  const q = query.trim().toLowerCase();
  const rows = payments.filter((p) => (method === 'all' || p.method === method) && (status === 'all' || p.status === status) && (!q || `${p.id} ${p.student} ${p.studentId} ${p.reference} ${p.description}`.toLowerCase().includes(q)));
  const controls = (placeholder: string) => (
    <div className="flex flex-wrap gap-2">
      <SearchInput value={query} onChange={setQuery} placeholder={placeholder} />
      <StaffSelect aria-label="Filter by method" value={method} onChange={(e) => setMethod(e.target.value as typeof method)} className="w-32">
        <option value="all">All methods</option>
        {METHODS.map((m) => <option key={m}>{m}</option>)}
      </StaffSelect>
      <StaffSelect aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className="w-36">
        <option value="all">All statuses</option>
        <option value="confirmed">Confirmed</option><option value="pending">Pending</option><option value="rejected">Rejected</option>
      </StaffSelect>
    </div>
  );
  return { rows, controls };
}

/** Next official receipt number in the OR-2026-0xxxx series. */
const nextOr = (payments: StaffPayment[]) => {
  const max = Math.max(...payments.map((p) => Number(p.orNumber?.split('-')[2] ?? 0)));
  return `OR-2026-${String(max + 1).padStart(5, '0')}`;
};

type NewPayment = { studentId: string; description: string; amount: number; method: StaffPaymentMethod; reference: string };

export function PaymentProcessingPage() {
  const { staffRole } = useOASIS();
  const payments = useStaffList('payments');
  const accounts = useStaffList('studentAccounts');
  const payEdit = useStaffEdit('payments');
  const acctEdit = useStaffEdit('studentAccounts');
  const { rows, controls } = usePaymentFilters(payments);
  const [form, setForm] = useState<NewPayment | null>(null);
  const [rejecting, setRejecting] = useState<StaffPayment | null>(null);
  const me = staffUsers[staffRole ?? 'accounting'].fullName;
  const pending = payments.filter((p) => p.status === 'pending').length;

  const credit = (studentId: string, amount: number) => {
    const acct = accounts.find((a) => a.id === studentId);
    if (acct) acctEdit.update(acct.id, { paid: acct.paid + amount });
  };
  const confirm = (p: StaffPayment) => {
    const or = nextOr(payments);
    payEdit.update(p.id, { status: 'confirmed', verifiedBy: me, orNumber: or }, `${p.id} confirmed — ${or} issued`);
    credit(p.studentId, p.amount);
  };
  const record = () => {
    if (!form) return;
    const acct = accounts.find((a) => a.id === form.studentId);
    if (!acct) return;
    const isCash = form.method === 'Cash';
    const id = `PAY-${String(payments.length + 1).padStart(3, '0')}`;
    const or = isCash ? nextOr(payments) : undefined;
    payEdit.add(
      { id, date: STAFF_TODAY, student: acct.name, studentId: acct.id, description: form.description.trim(), amount: form.amount, method: form.method, reference: form.reference.trim() || `CASH-${id.slice(4)}`, proof: !isCash, status: isCash ? 'confirmed' : 'pending', verifiedBy: isCash ? me : undefined, orNumber: or },
      isCash ? `Cash payment recorded — ${or} issued` : 'Payment recorded — awaiting verification',
    );
    if (isCash) credit(acct.id, form.amount);
    setForm(null);
  };
  const valid = form && form.studentId && form.description.trim().length > 3 && form.amount > 0 && (form.method === 'Cash' || form.reference.trim().length > 3);

  return (
    <StaffPage>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-lg leading-7 font-bold text-primary">Payment Processing</h1>
          <p className={cn('text-xs font-semibold', pending ? 'text-[#e17100]' : 'text-emerald-600')}>{pending ? `${pending} payment${pending > 1 ? 's' : ''} awaiting verification` : 'All payments verified'}</p>
        </div>
        <PrimaryAction icon={Plus} onClick={() => setForm({ studentId: accounts[0]?.id ?? '', description: '', amount: 0, method: 'Cash', reference: '' })}>Submit Payment</PrimaryAction>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel className="flex items-center gap-4 p-4">
          <span className="grid size-14 shrink-0 place-items-center rounded-[10px] bg-[#00b14f]/10 text-[#00b14f]"><Smartphone className="size-6" /></span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-primary">GCash Payment</p>
            <p className="text-xs text-muted-foreground">{paymentAccounts.gcash.number} · {paymentAccounts.gcash.name}</p>
            <p className="text-[10px] text-hint">Scan QR or send to number above. Screenshot required.</p>
          </div>
          <QRPreview size={56} payload={`gcash:${paymentAccounts.gcash.number}`} />
        </Panel>
        <Panel className="flex items-center gap-4 p-4">
          <span className="grid size-14 shrink-0 place-items-center rounded-[10px] bg-link/10 text-link"><Building2 className="size-6" /></span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-primary">Bank Transfer ({paymentAccounts.bank.bank.split(' ')[0]})</p>
            <p className="text-xs text-muted-foreground">{paymentAccounts.bank.bank} · Acct No. {paymentAccounts.bank.number}</p>
            <p className="text-[10px] text-hint">Transfer to the account above. Deposit slip required.</p>
          </div>
        </Panel>
      </div>

      {controls('Search payments…')}

      <Panel flush className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1080px] text-left">
            <thead>
              <tr className="border-b border-primary/[0.06] bg-[#f8fafd] text-[10px] font-bold tracking-[0.5px] text-hint uppercase">
                {['ID', 'Date', 'Student', 'Description', 'Amount', 'Method', 'Reference No.', 'Proof', 'Status', 'Actions'].map((h, i) => <th key={h} className={cn('py-3', i === 0 ? 'pl-5' : 'px-3', i === 9 && 'pr-5')}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id} className="h-[52px] border-b border-primary/[0.04] text-xs last:border-0">
                  <td className="pl-5 font-mono text-[10px] text-hint">{p.id}</td>
                  <td className="px-3 text-muted-foreground">{shortDate(p.date)}</td>
                  <td className="px-3"><p className="font-semibold text-primary">{p.student}</p><p className="font-mono text-[10px] text-hint">{p.studentId}</p></td>
                  <td className="max-w-[220px] truncate px-3 text-muted-foreground" title={p.description}>{p.description}</td>
                  <td className="px-3 text-sm font-bold text-primary">{peso(p.amount)}</td>
                  <td className="px-3 text-muted-foreground">{p.method}</td>
                  <td className="px-3 font-mono text-[10px] text-hint">{p.reference}</td>
                  <td className="px-3"><span className={cn('rounded-full border px-2 py-0.5 text-[9px] font-bold', p.proof ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-slate-200 bg-slate-100 text-slate-500')}>{p.proof ? '✓ Yes' : 'No'}</span></td>
                  <td className="px-3"><span className={cn('rounded-full border px-2 py-0.5 text-[9px] font-bold capitalize', paymentStatusCls[p.status])}>{p.status}</span></td>
                  <td className="pr-5">
                    {p.status === 'pending' ? (
                      <div className="flex gap-1">
                        <IconButton label={`Confirm ${p.id}`} icon={<CheckCircle2 className="size-3.5 text-emerald-600" />} onClick={() => confirm(p)} className="bg-emerald-50" />
                        <IconButton label={`Reject ${p.id}`} tone="danger" icon={<XCircle className="size-3.5 text-red-500" />} onClick={() => setRejecting(p)} className="bg-red-50" />
                      </div>
                    ) : (
                      <span className="font-mono text-[10px] text-hint">{p.orNumber ?? ''}</span>
                    )}
                  </td>
                </tr>
              ))}
              {rows.length === 0 && <tr><td colSpan={10} className="py-10 text-center text-sm text-hint">No payments match.</td></tr>}
            </tbody>
          </table>
        </div>
      </Panel>

      <Modal
        open={form !== null}
        onClose={() => setForm(null)}
        icon={<Banknote className="size-5" />}
        title="Submit payment"
        description="Cash payments are confirmed and receipted immediately; GCash, bank and online payments wait for verification."
        footer={
          <>
            <Button variant="outline" onClick={() => setForm(null)}>Cancel</Button>
            <Button disabled={!valid} onClick={record}>Record payment</Button>
          </>
        }
      >
        {form && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Student" htmlFor="np-st" className="sm:col-span-2">
              <Select id="np-st" value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })}>
                {accounts.map((a) => <option key={a.id} value={a.id}>{a.name} — {a.id}</option>)}
              </Select>
            </Field>
            <Field label="Description" htmlFor="np-desc" className="sm:col-span-2"><Input id="np-desc" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="1st Semester Tuition — 2nd Installment" /></Field>
            <Field label="Amount (₱)" htmlFor="np-amt"><Input id="np-amt" type="number" min={0} value={form.amount || ''} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} /></Field>
            <Field label="Method" htmlFor="np-meth"><Select id="np-meth" value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value as StaffPaymentMethod })}>{METHODS.map((m) => <option key={m}>{m}</option>)}</Select></Field>
            {form.method !== 'Cash' && <Field label="Reference No." htmlFor="np-ref" className="sm:col-span-2"><Input id="np-ref" value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} placeholder="GC2026…" /></Field>}
          </div>
        )}
      </Modal>

      <Modal
        open={rejecting !== null}
        onClose={() => setRejecting(null)}
        size="sm"
        icon={<XCircle className="size-5" />}
        title={`Reject ${rejecting?.id ?? ''}?`}
        description={rejecting ? `${rejecting.student} · ${peso(rejecting.amount)} · ${rejecting.reference}` : ''}
        footer={
          <>
            <Button variant="outline" onClick={() => setRejecting(null)}>Cancel</Button>
            <Button variant="danger" onClick={() => { if (rejecting) payEdit.update(rejecting.id, { status: 'rejected', verifiedBy: me }, `${rejecting.id} rejected`); setRejecting(null); }}>Reject payment</Button>
          </>
        }
      >
        <p className="text-sm text-muted-foreground">The student will be notified to resubmit a valid proof of payment.</p>
      </Modal>
    </StaffPage>
  );
}

/* ───────── Payment history ───────── */

export function PaymentHistoryStaffPage() {
  const payments = useStaffList('payments');
  const { rows, controls } = usePaymentFilters(payments);
  const confirmedTotal = sum(payments.filter((p) => p.status === 'confirmed'));
  const shownConfirmed = sum(rows.filter((p) => p.status === 'confirmed'));

  const exportCsv = () =>
    downloadCsv(
      'oasis-payment-history.csv',
      ['ID', 'Date', 'Student', 'Student No.', 'Description', 'Amount', 'Method', 'Reference', 'Verified By', 'Receipt', 'Status'],
      rows.map((p) => [p.id, p.date, p.student, p.studentId, p.description, p.amount.toFixed(2), p.method, p.reference, p.verifiedBy ?? '', p.orNumber ?? '', p.status]),
    );

  return (
    <StaffPage>
      <PageHead
        title="Payment History"
        subtitle={`${payments.length} transactions · Confirmed total: ${peso(confirmedTotal)}`}
        action={<button type="button" onClick={exportCsv} className="inline-flex items-center gap-1.5 rounded-md border border-primary/10 bg-white px-4 py-2 text-xs font-semibold text-muted-foreground hover:bg-chip"><Download className="size-[13px]" /> Export CSV</button>}
      />
      {controls('Search history…')}
      <Panel flush className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1080px] text-left">
            <thead>
              <tr className="border-b border-primary/[0.06] bg-[#f8fafd] text-[10px] font-bold tracking-[0.5px] text-hint uppercase">
                {['ID', 'Date', 'Student', 'Description', 'Amount', 'Method', 'Reference', 'Verified By', 'Receipt', 'Status'].map((h, i) => <th key={h} className={cn('py-3', i === 0 ? 'pl-5' : 'px-3')}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id} className="h-[52px] border-b border-primary/[0.04] text-xs">
                  <td className="pl-5 font-mono text-[10px] text-hint">{p.id}</td>
                  <td className="px-3 text-muted-foreground">{shortDate(p.date)}</td>
                  <td className="px-3"><p className="font-semibold text-primary">{p.student}</p><p className="font-mono text-[10px] text-hint">{p.studentId}</p></td>
                  <td className="max-w-[200px] truncate px-3 text-muted-foreground" title={p.description}>{p.description}</td>
                  <td className="px-3 text-sm font-bold text-primary">{peso(p.amount)}</td>
                  <td className="px-3 text-muted-foreground">{p.method}</td>
                  <td className="px-3 font-mono text-[10px] text-hint">{p.reference}</td>
                  <td className="px-3 text-muted-foreground">{p.verifiedBy ? shortName(p.verifiedBy) : '—'}</td>
                  <td className="px-3 font-mono text-[10px] text-hint">{p.orNumber ?? '—'}</td>
                  <td className="px-3"><span className={cn('rounded-full border px-2 py-0.5 text-[9px] font-bold', paymentStatusCls[p.status])}>{paymentStatusLabel[p.status]}</span></td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-[#f8fafd] text-xs">
                <td colSpan={4} className="py-3.5 pl-5 font-bold text-primary">Showing {rows.length} of {payments.length} transactions</td>
                <td className="px-3 text-sm font-bold text-primary">{peso(shownConfirmed)}</td>
                <td colSpan={5} className="pr-5 text-right text-hint">Confirmed payments only</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </Panel>
    </StaffPage>
  );
}

/* ───────── Official receipts ───────── */

export function OfficialReceiptsPage() {
  const payments = useStaffList('payments');
  const [settings] = useStaffList('settings');
  const receipts = payments.filter((p) => p.orNumber && p.status === 'confirmed');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const q = query.trim().toLowerCase();
  const shown = receipts.filter((r) => !q || `${r.student} ${r.orNumber} ${r.studentId}`.toLowerCase().includes(q));
  const r = receipts.find((x) => x.id === selectedId) ?? shown[0];

  return (
    <StaffPage>
      <PageHead title="Official Receipts" subtitle={`${receipts.length} issued receipts`} />
      <SearchInput value={query} onChange={setQuery} placeholder="Search receipts…" />
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel flush title="Issued Receipts" className="self-start overflow-hidden">
          <ul>
            {shown.map((p) => (
              <li key={p.id}>
                <button type="button" onClick={() => setSelectedId(p.id)} aria-current={r?.id === p.id} className={cn('flex w-full items-center gap-3 border-b border-primary/[0.04] px-5 py-3 text-left hover:bg-chip/60', r?.id === p.id && 'bg-chip')}>
                  <span className="grid size-8 shrink-0 place-items-center rounded-md bg-link/10 text-link"><FileText className="size-3.5" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-semibold text-primary">{p.student}</span>
                    <span className="block font-mono text-[10px] text-hint">{p.orNumber} · {shortDate(p.date)}</span>
                  </span>
                  <span className="text-sm font-bold text-primary">{peso(p.amount)}</span>
                </button>
              </li>
            ))}
            {shown.length === 0 && <li className="px-5 py-10 text-center text-sm text-hint">No receipts match.</li>}
          </ul>
        </Panel>

        <Panel flush title="Receipt Preview" right={r && <Button size="sm" variant="outline" icon={<Printer className="size-3" />} onClick={() => window.print()}>Print</Button>} className="self-start">
          {r ? (
            <div className="p-5">
              <div id="print-area" className="overflow-hidden rounded-[10px] border-2 border-primary">
                <div className="flex items-center gap-4 bg-primary px-6 py-4">
                  <img src={LOGO_SRC} alt="" className="size-12 rounded-full border border-white/20 bg-white object-contain" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm leading-5 font-bold text-white">{settings.schoolName}</p>
                    <p className="text-[10px] text-white/60">{settings.address}</p>
                    <p className="text-xs font-bold tracking-wide text-accent">OFFICIAL RECEIPT</p>
                  </div>
                  <div className="text-right">
                    <p className="font-display text-lg leading-6 font-bold break-all text-white">{r.orNumber}</p>
                    <p className="text-[10px] text-white/60">Receipt No.</p>
                  </div>
                </div>
                <div className="space-y-4 p-5">
                  <div className="grid grid-cols-2 gap-4">
                    <ReceiptField label="Date" value={shortDate(r.date)} />
                    <ReceiptField label="Payment Method" value={r.method} />
                  </div>
                  <div>
                    <p className="text-[9px] font-bold tracking-[0.9px] text-hint uppercase">Received From</p>
                    <p className="text-sm font-bold text-primary">{r.student}</p>
                    <p className="font-mono text-[10px] text-hint">{r.studentId}</p>
                  </div>
                  <ReceiptField label="Description" value={r.description} />
                  <ReceiptField label="Reference No." value={<span className="font-mono">{r.reference}</span>} />
                  <div className="flex items-center justify-between rounded-[10px] border border-primary/[0.08] bg-[#f8fafd] px-4 py-3">
                    <span className="text-sm font-bold text-primary">Total Amount Paid</span>
                    <span className="font-display text-2xl font-bold text-primary">{peso(r.amount)}</span>
                  </div>
                  <div className="border-t border-primary/[0.08] pt-3 text-[10px]">
                    <p className="flex justify-between text-hint"><span>Verified by: <strong className="text-primary">{r.verifiedBy}</strong></span><span>OASIS · AY 2026–2027</span></p>
                    <p className="pt-1 text-center text-[9px] text-hint">This is a computer-generated official receipt. Valid without signature.</p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <p className="px-5 py-10 text-center text-sm text-hint">Select a receipt to preview it.</p>
          )}
        </Panel>
      </div>
    </StaffPage>
  );
}

function ReceiptField({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <p className="text-[9px] font-bold tracking-[0.9px] text-hint uppercase">{label}</p>
      <p className="text-sm font-medium text-primary">{value}</p>
    </div>
  );
}
