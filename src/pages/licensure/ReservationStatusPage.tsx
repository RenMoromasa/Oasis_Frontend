import { useMemo, useState } from 'react';
import { Check, Clock, FileText, FlaskConical, Lock, Plus, Printer, Search, Ticket } from 'lucide-react';
import { ExamPermit } from '../../components/licensure/ExamPermit';
import { StatusBadge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card, EmptyState, PageHeader } from '../../components/ui/Card';
import { Input } from '../../components/ui/FormField';
import { useOASIS } from '../../context/OASISContext';
import { cn, formatDate, formatDateTime, formatFileSize, peso } from '../../lib/format';
import { navigate, useLocation } from '../../lib/router';
import type { ReservationStatus } from '../../types/oasis';

const PIPELINE: { status: ReservationStatus; label: string; hint: string }[] = [
  { status: 'Pending Verification', label: 'Pending Verification', hint: 'Payment & documents submitted' },
  { status: 'Payment Verified', label: 'Payment Verified', hint: 'Accounting confirmed payment' },
  { status: 'Confirmed', label: 'Confirmed', hint: 'Permit released' },
];

export function ReservationStatusPage({ inPortal = false }: { inPortal?: boolean }) {
  const { registrations, advanceRegistration } = useOASIS();
  const { query, path } = useLocation();
  const [search, setSearch] = useState('');

  const list = useMemo(() => {
    const q = search.trim().toLowerCase();
    return registrations.filter((r) => !q || r.serialId.toLowerCase().includes(q) || r.examineeName.toLowerCase().includes(q));
  }, [registrations, search]);

  const selectedId = query.get('id') ?? list[0]?.id;
  const reg = registrations.find((r) => r.id === selectedId) ?? list[0];
  const select = (id: string) => navigate(`${path}?id=${id}`);
  const stageIndex = reg ? PIPELINE.findIndex((p) => p.status === reg.status) : -1;

  return (
    <div className={cn(!inPortal && 'mx-auto max-w-7xl px-6 py-12')}>
      <PageHeader
        eyebrow={inPortal ? undefined : 'Licensure Examination'}
        title="Reservation Status & Permit"
        subtitle="Track your reservation from submission to confirmation, then print your examination permit."
        action={<Button icon={<Plus className="size-4" />} onClick={() => navigate('/licensure/register')}>New Reservation</Button>}
      />

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        {/* List */}
        <div className="no-print space-y-3">
          <Input leading={<Search className="size-4" />} placeholder="Search serial ID or name…" value={search} onChange={(e) => setSearch(e.target.value)} />
          {list.length === 0 && (
            <Card><EmptyState icon={<Ticket className="size-5" />} title="No reservations" message="Reservations you submit will appear here." /></Card>
          )}
          {list.map((r) => (
            <button
              key={r.id}
              onClick={() => select(r.id)}
              className={cn('w-full rounded-2xl border bg-white p-4 text-left shadow-sm transition-colors', reg?.id === r.id ? 'border-navy-500 ring-2 ring-navy-100' : 'border-slate-200 hover:border-slate-300')}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono text-xs font-bold text-navy-800">{r.serialId}</p>
                <StatusBadge status={r.status} short />
              </div>
              <p className="mt-2 text-sm font-semibold text-slate-800">{r.program} · {r.examType}</p>
              <p className="text-xs text-slate-500">{formatDate(r.slot.date, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })} · {r.slot.session}</p>
            </button>
          ))}
        </div>

        {/* Detail */}
        {reg ? (
          <div className="min-w-0 space-y-6">
            <Card className="no-print p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-sm font-bold text-navy-700">{reg.serialId}</p>
                  <h2 className="text-xl font-extrabold text-navy-950">{reg.examineeName}</h2>
                  <p className="text-sm text-slate-500">Submitted {formatDateTime(reg.submittedAt)}</p>
                </div>
                <StatusBadge status={reg.status} short />
              </div>

              {/* Pipeline */}
              <ol className="mt-6 grid grid-cols-3">
                {PIPELINE.map((p, i) => {
                  const done = i <= stageIndex;
                  const complete = i < stageIndex || (i === stageIndex && reg.status === 'Confirmed');
                  const current = i === stageIndex && !complete;
                  return (
                    <li key={p.status} className="relative flex flex-col items-center text-center">
                      {i > 0 && <span className={cn('absolute right-1/2 top-5 h-1 w-full -translate-y-1/2', i <= stageIndex ? 'bg-emerald-500' : 'bg-slate-200')} />}
                      <span
                        className={cn(
                          'relative z-10 grid size-10 place-items-center rounded-full ring-4 ring-white',
                          complete ? 'bg-emerald-500 text-white' : current ? 'bg-amber-400 text-white' : 'bg-slate-200 text-slate-400',
                        )}
                      >
                        {complete ? <Check className="size-5" /> : <Clock className="size-5" />}
                      </span>
                      <p className={cn('mt-2 text-xs font-bold', done ? 'text-navy-950' : 'text-slate-400')}>{p.label}</p>
                      <p className="hidden text-[11px] text-slate-400 sm:block">{p.hint}</p>
                    </li>
                  );
                })}
              </ol>

              {reg.status !== 'Confirmed' && reg.status !== 'Rejected' && (
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4">
                  <p className="text-xs text-slate-500">Prototype control — simulate the Accounting/Licensure Unit processing this reservation.</p>
                  <Button size="sm" variant="success" icon={<FlaskConical className="size-3.5" />} onClick={() => advanceRegistration(reg.id)}>
                    {reg.status === 'Pending Verification' ? 'Verify payment' : 'Approve & release permit'}
                  </Button>
                </div>
              )}

              <div className="mt-6 grid gap-6 md:grid-cols-2">
                <div>
                  <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">Activity log</p>
                  <ol className="space-y-3 border-l-2 border-slate-100 pl-4">
                    {[...reg.history].reverse().map((h) => (
                      <li key={h.date + h.status} className="relative">
                        <span className="absolute -left-[21px] top-1.5 size-2.5 rounded-full bg-navy-500 ring-2 ring-white" />
                        <p className="text-sm font-semibold text-slate-800">{h.status}</p>
                        <p className="text-xs text-slate-500">{h.note}</p>
                        <p className="text-[11px] text-slate-400">{formatDateTime(h.date)}</p>
                      </li>
                    ))}
                  </ol>
                </div>
                <div className="space-y-4">
                  <div>
                    <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">Payment</p>
                    <div className="rounded-2xl bg-slate-50 p-4 text-sm">
                      {reg.fees.map((f) => (
                        <p key={f.label} className="flex justify-between gap-2"><span className="text-slate-600">{f.label}</span><span className="font-mono">{peso(f.amount)}</span></p>
                      ))}
                      <p className="mt-2 flex justify-between border-t border-slate-200 pt-2 font-bold"><span>Total paid</span><span className="font-mono">{peso(reg.totalFee)}</span></p>
                      <p className="mt-1 text-xs text-slate-500">{reg.payment.channel} · Ref <span className="font-mono">{reg.payment.referenceNumber}</span></p>
                    </div>
                  </div>
                  <div>
                    <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">Documents</p>
                    <ul className="space-y-1.5 text-sm">
                      {[
                        ['Transcript of Records', reg.documents.tor],
                        ['Graduation Cert. / S.O.', reg.documents.graduationCert],
                        ['ID Photo', reg.documents.idPhoto],
                      ].map(([label, file]) => (
                        <li key={label as string} className="flex items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 ring-1 ring-slate-100">
                          <span className="flex items-center gap-2 text-slate-700"><FileText className="size-4 text-slate-400" /> {label as string}</span>
                          <span className="text-xs text-slate-400">{file && typeof file === 'object' ? formatFileSize(file.size) : '—'}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </Card>

            {/* Permit */}
            {reg.status === 'Confirmed' ? (
              <div>
                <div className="no-print mb-3 flex flex-wrap items-center justify-between gap-3">
                  <p className="font-bold text-navy-950">Examination Permit</p>
                  <Button variant="accent" icon={<Printer className="size-4" />} onClick={() => window.print()}>Print Permit</Button>
                </div>
                <div id="print-area">
                  <ExamPermit registration={reg} />
                </div>
              </div>
            ) : (
              <Card className="no-print">
                <EmptyState
                  icon={<Lock className="size-5" />}
                  title="Permit not yet available"
                  message="Your printable examination permit will be released once the Licensure Unit confirms your reservation."
                />
              </Card>
            )}
          </div>
        ) : (
          <Card>
            <EmptyState icon={<Ticket className="size-5" />} title="Select a reservation" message="Choose a reservation from the list or create a new one." action={<Button onClick={() => navigate('/licensure/register')}>Reserve a slot</Button>} />
          </Card>
        )}
      </div>
    </div>
  );
}
