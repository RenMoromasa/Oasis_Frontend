import { useMemo, useRef, useState, type ComponentType, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Building2, CalendarDays, Check, CheckCircle2, ClipboardCheck, Clock, CreditCard, Info, Mail, MapPin, Phone, Printer, Smartphone, Upload } from 'lucide-react';
import { QRPreview } from '../../components/payments/QRPreview';
import { LOGO_SRC } from '../../components/ui/Brand';
import { useOASIS } from '../../context/OASISContext';
import { feeSchedules, licensurePrograms, paymentAccounts, SITE_TODAY } from '../../data/mockData';
import { cn, formatFileSize, peso, toUploadedFile } from '../../lib/format';
import { Link, navigate } from '../../lib/router';
import type { ExamProgram, ExamType, LicensureRegistration, UploadedFile } from '../../types/oasis';

const STEPS = ['Choose Exam', 'Examinee Details', 'Payment', 'Confirmation'];
const TYPE_LABEL: Record<ExamType, string> = { Theoretical: 'Theoretical (Written)', Practical: 'Practical (Hands-On)' };
const longDate = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
const hours = (min: number) => `${min % 60 ? (min / 60).toFixed(1) : min / 60} hours`;

/** Exam fee and duration for a program + exam type, from the CAAP fee schedule and subject list. */
function examTerms(program: ExamProgram, type: ExamType) {
  const fee = feeSchedules.find((f) => f.program === program && f.examType === type);
  const subjects = licensurePrograms.find((p) => p.code === program)?.subjects[type] ?? [];
  const lines = fee ? [{ label: `Examination fee (${subjects.length} subjects)`, amount: fee.perSubject * subjects.length }, { label: 'Orientation fee', amount: fee.orientationFee }, { label: 'Processing fee', amount: fee.processingFee }] : [];
  return { subjects, lines, total: lines.reduce((s, l) => s + l.amount, 0), minutes: subjects.reduce((s, x) => s + x.durationMinutes, 0) };
}

export function ExamReservationPage() {
  const { student, slots, createRegistration } = useOASIS();
  const [step, setStep] = useState(0);
  const [program, setProgram] = useState<ExamProgram>(student?.program ?? 'AMT');
  const open = useMemo(() => slots.filter((s) => s.date > SITE_TODAY && s.booked < s.capacity && s.programs.includes(program)).sort((a, b) => a.date.localeCompare(b.date)), [slots, program]);
  const [slotId, setSlotId] = useState<string | null>(null);
  const slot = open.find((s) => s.id === slotId) ?? open[0];
  const terms = slot ? examTerms(program, slot.examType) : null;

  const [details, setDetails] = useState({ last: student?.lastName ?? '', first: student?.firstName ?? '', middle: student?.middleName ?? '', email: student?.email ?? '', mobile: student?.contactNumber ?? '' });
  const [channel, setChannel] = useState<'GCash' | 'Bank Transfer'>('GCash');
  const [reference, setReference] = useState('');
  const [receipt, setReceipt] = useState<UploadedFile>();
  const [done, setDone] = useState<LicensureRegistration | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const detailsOk = details.last.trim() && details.first.trim() && /^\S+@\S+\.\S+$/.test(details.email) && /^(\+63|0)9\d{9}$/.test(details.mobile.replace(/[\s-]/g, ''));
  const paymentOk = reference.trim().length >= 6 && receipt;
  const canNext = step === 0 ? !!slot : step === 1 ? !!detailsOk : step === 2 ? !!paymentOk : false;

  const submit = () => {
    if (!slot || !terms || !receipt) return;
    const name = [details.first, details.middle, details.last].map((s) => s.trim()).filter(Boolean).join(' ');
    const reg = createRegistration({
      examineeName: name,
      examType: slot.examType,
      program,
      subjects: terms.subjects,
      slot,
      documents: {},
      payment: { channel, referenceNumber: reference.trim(), amount: terms.total, receipt },
      fees: terms.lines,
      totalFee: terms.total,
    });
    setDone(reg);
    setStep(3);
    window.scrollTo({ top: 0 });
  };

  const next = () => {
    if (!canNext) return;
    if (step === 2) submit();
    else setStep(step + 1);
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6">
      <Link to="/licensure" className="no-print inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary"><ArrowLeft className="size-[13px]" /> Exam Reservation</Link>
      <h1 className="pt-2 font-display text-2xl font-light text-primary">CAAP Licensure Exam Reservation</h1>
      <p className="pb-4 text-xs text-muted-foreground">Reserve a theoretical or practical examination slot and pay the exam fee online.</p>

      <div className="grid overflow-hidden rounded-2xl border border-primary/[0.12] bg-white lg:grid-cols-[256px_1fr]">
        {/* Sidebar: progress + selected exam */}
        <aside className="no-print space-y-6 border-b border-primary/10 bg-[#f8fafd] p-6 lg:border-r lg:border-b-0">
          <ol className="space-y-2">
            {STEPS.map((s, i) => (
              <li key={s} className="flex items-center gap-3">
                <span className={cn('grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold', i < step ? 'bg-accent text-white' : i === step ? 'bg-primary text-white' : 'bg-chip text-muted-foreground')}>{i < step ? <Check className="size-4" /> : i + 1}</span>
                <span className={cn('text-sm font-medium', i < step ? 'text-accent' : i === step ? 'text-primary' : 'text-muted-foreground/60')}>{s}</span>
              </li>
            ))}
          </ol>
          {slot && terms && (
            <div className="border-t border-primary/[0.08] pt-6">
              <p className="text-[10px] font-bold tracking-[1px] text-muted-foreground uppercase">Selected Exam</p>
              <p className="pt-1 font-display text-sm font-semibold text-primary">{slot.examType} Licensure Examination</p>
              <ul className="space-y-3 pt-4 text-xs">
                <SideLine icon={CalendarDays} strong>{longDate(slot.date)}</SideLine>
                <SideLine icon={Clock}>{slot.time}</SideLine>
                <SideLine icon={MapPin}>{slot.venue}</SideLine>
                <SideLine icon={CreditCard} strong>Exam Fee: {peso(terms.total)}</SideLine>
              </ul>
            </div>
          )}
          <p className="rounded-[10px] border border-primary/[0.08] bg-primary/[0.05] p-3 text-[10px] leading-4 text-muted-foreground">
            Reservation is available to <strong className="text-primary">graduates and final-year students</strong> with CAAP exam eligibility.
          </p>
        </aside>

        {/* Step content */}
        <section className="flex min-w-0 flex-col">
          <header className="no-print flex items-start gap-3 border-b border-primary/[0.07] px-6 py-5">
            {step === 3 && <span className="grid size-9 place-items-center rounded-full border border-emerald-200 bg-emerald-50 text-emerald-600"><CheckCircle2 className="size-5" /></span>}
            <div>
              <h2 className="font-display text-xl font-semibold text-primary">{['Choose Your Exam', 'Examinee Details', 'Payment Confirmation', 'Registration Complete'][step]}</h2>
              <p className="text-xs text-muted-foreground">
                {[
                  'Select the examination you wish to take. Dates and times are fixed and assigned by the institution.',
                  'Provide your personal and academic information as it will appear on your exam records.',
                  'Pay the exam fee using GCash or bank transfer, then upload your proof of payment.',
                  `A copy of your examination slip has been sent to ${details.email}.`,
                ][step]}
              </p>
            </div>
          </header>

          <div className="flex-1 space-y-4 p-6">
            {step === 0 && (
              <>
                <label className="flex flex-wrap items-center gap-3 text-xs">
                  <span className="font-bold tracking-[0.5px] text-primary uppercase">Examinee category</span>
                  <select value={program} onChange={(e) => { setProgram(e.target.value as ExamProgram); setSlotId(null); }} className="h-9 rounded-md border border-primary/15 bg-white px-3 text-sm text-primary focus:border-link focus:outline-none">
                    {licensurePrograms.map((p) => <option key={p.code} value={p.code}>{p.code} — {p.name}</option>)}
                  </select>
                </label>
                {(['Theoretical', 'Practical'] as const).map((type) => {
                  const options = open.filter((s) => s.examType === type);
                  if (!options.length) return <p key={type} className="rounded-2xl border border-dashed border-primary/15 p-5 text-sm text-hint">No open {type.toLowerCase()} slots for {program} right now.</p>;
                  const selected = slot?.examType === type;
                  const shown = selected ? slot : options[0];
                  const t = examTerms(program, type);
                  return (
                    <div key={type} role="radio" aria-checked={selected} tabIndex={0} onClick={() => setSlotId(shown.id)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSlotId(shown.id)} className={cn('cursor-pointer rounded-2xl border p-5 transition-colors', selected ? 'border-primary bg-primary/[0.03]' : 'border-primary/[0.12] hover:border-primary/30')}>
                      <div className="flex gap-4">
                        <span className={cn('grid size-10 shrink-0 place-items-center rounded-[10px]', selected ? 'bg-link/15 text-link' : 'bg-chip text-muted-foreground')}>{type === 'Theoretical' ? <BookOpen className="size-[18px]" /> : <ClipboardCheck className="size-[18px]" />}</span>
                        <div className="min-w-0 flex-1">
                          <p className="flex flex-wrap items-center gap-2 text-sm font-bold text-primary">{type} Licensure Examination {selected && <span className="rounded-full bg-accent px-2 py-0.5 text-[9px] text-primary">Selected</span>}</p>
                          <p className="text-xs font-medium text-muted-foreground">{TYPE_LABEL[type]}</p>
                          <div className="grid gap-x-6 gap-y-1.5 pt-3 text-xs sm:grid-cols-2">
                            <span className="flex items-center gap-2 font-semibold text-primary"><CalendarDays className="size-3" /> {longDate(shown.date)}</span>
                            <span className="flex items-center gap-2 text-muted-foreground"><Clock className="size-3" /> {shown.time}</span>
                            <span className="flex items-center gap-2 text-muted-foreground sm:col-span-2"><MapPin className="size-3" /> {shown.venue} · {shown.capacity - shown.booked} seats left</span>
                            <span className="flex items-center gap-2 text-muted-foreground sm:col-span-2"><CreditCard className="size-3" /> <b className="text-primary">Exam Fee: {peso(t.total)}</b> · Duration: {hours(t.minutes)}</span>
                          </div>
                          {selected && options.length > 1 && (
                            <label className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground" onClick={(e) => e.stopPropagation()}>
                              Other available dates:
                              <select value={shown.id} onChange={(e) => setSlotId(e.target.value)} className="h-8 rounded-md border border-primary/15 bg-white px-2 text-xs text-primary">
                                {options.map((o) => <option key={o.id} value={o.id}>{longDate(o.date)} · {o.session} · {o.capacity - o.booked} seats</option>)}
                              </select>
                            </label>
                          )}
                        </div>
                        <span className={cn('grid size-5 shrink-0 place-items-center rounded-full border', selected ? 'border-primary bg-primary text-white' : 'border-primary/20')}>{selected && <Check className="size-3" />}</span>
                      </div>
                    </div>
                  );
                })}
                <Callout>Exam schedules are fixed and set by the institution. You may only register for one exam per schedule period. Contact the Registrar’s Office for rescheduling requests.</Callout>
              </>
            )}

            {step === 1 && (
              <div className="grid max-w-[480px] gap-4 sm:grid-cols-2">
                <Field label="Last Name" required><input value={details.last} onChange={(e) => setDetails({ ...details, last: e.target.value })} placeholder="Dela Cruz" className={inp} autoComplete="family-name" /></Field>
                <Field label="First Name" required><input value={details.first} onChange={(e) => setDetails({ ...details, first: e.target.value })} placeholder="Juan Miguel" className={inp} autoComplete="given-name" /></Field>
                <Field label="Middle Name" className="sm:col-span-2"><input value={details.middle} onChange={(e) => setDetails({ ...details, middle: e.target.value })} placeholder="Santos (optional)" className={inp} autoComplete="additional-name" /></Field>
                <Field label="Email Address" required><span className="relative block"><Mail className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-hint" /><input type="email" value={details.email} onChange={(e) => setDetails({ ...details, email: e.target.value })} placeholder="you@email.com" className={cn(inp, 'pl-9')} autoComplete="email" /></span></Field>
                <Field label="Mobile No." required><span className="relative block"><Phone className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-hint" /><input value={details.mobile} onChange={(e) => setDetails({ ...details, mobile: e.target.value })} placeholder="09XXXXXXXXX" className={cn(inp, 'pl-9')} autoComplete="tel" /></span></Field>
                <p className="text-[10px] text-hint sm:col-span-2">Fields marked with <span className="text-[#fb2c36]">*</span> are required.</p>
              </div>
            )}

            {step === 2 && slot && terms && (
              <div className="max-w-[480px] space-y-4">
                <div className="flex items-center justify-between rounded-2xl bg-primary px-5 py-4 text-white">
                  <div>
                    <p className="text-[10px] font-bold tracking-[1px] text-white/50 uppercase">Amount Due</p>
                    <p className="font-display text-2xl font-bold">{peso(terms.total)}</p>
                    <p className="text-xs text-white/60">{TYPE_LABEL[slot.examType]} · {details.first} {details.last}</p>
                  </div>
                  <CreditCard className="size-6 text-white/40" />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <PayOption active={channel === 'GCash'} onClick={() => setChannel('GCash')} icon={Smartphone} title="GCash" iconCls="bg-[#00b14f]/10 text-[#00b14f]">
                    <div className="grid place-items-center rounded-md bg-chip py-3"><QRPreview size={120} payload={`gcash:${paymentAccounts.gcash.number}:${terms.total}`} /></div>
                    <p className="pt-2 text-xs font-bold text-primary">{paymentAccounts.gcash.number}</p>
                    <p className="text-[10px] text-hint">{paymentAccounts.gcash.name}</p>
                  </PayOption>
                  <PayOption active={channel === 'Bank Transfer'} onClick={() => setChannel('Bank Transfer')} icon={Building2} title="Bank Transfer" iconCls="bg-link/10 text-link">
                    <p className="text-xs font-bold text-primary">{paymentAccounts.bank.bank}</p>
                    <p className="text-[10px] text-hint">Acct No. {paymentAccounts.bank.number}</p>
                    <p className="text-[10px] text-hint">Account Name: {paymentAccounts.bank.name}</p>
                  </PayOption>
                </div>
                <Field label="Reference / Transaction No." required>
                  <input value={reference} onChange={(e) => setReference(e.target.value)} placeholder={channel === 'GCash' ? 'e.g. GC20261019-XXXXXXX' : 'Deposit / transfer reference'} className={inp} />
                  <span className="block pt-1 text-[10px] text-hint">Enter the reference/transaction number from your GCash receipt or bank transfer confirmation.</span>
                </Field>
                <Field label="Proof of Payment (Screenshot)" required>
                  <input ref={fileRef} type="file" accept="image/png,image/jpeg" className="hidden" aria-label="Upload proof of payment" onChange={(e) => { const file = e.target.files?.[0]; if (file && file.size <= 10 * 1024 * 1024) setReceipt(toUploadedFile(file)); e.target.value = ''; }} />
                  <button type="button" onClick={() => fileRef.current?.click()} className="flex w-full flex-col items-center gap-1 rounded-[10px] border border-dashed border-primary/20 py-6 text-center hover:border-link hover:bg-blue-50/40">
                    {receipt?.previewUrl ? <img src={receipt.previewUrl} alt="Payment proof preview" className="h-24 rounded object-contain" /> : <Upload className="size-5 text-muted-foreground" />}
                    <span className="text-xs font-medium text-primary">{receipt ? `${receipt.name} · ${formatFileSize(receipt.size)}` : 'Upload screenshot'}</span>
                    <span className="text-[10px] text-hint">{receipt ? 'Click to replace' : 'PNG, JPG up to 10 MB'}</span>
                  </button>
                </Field>
              </div>
            )}

            {step === 3 && done && (
              <div className="mx-auto max-w-[420px] space-y-4">
                <p className="no-print flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800"><Mail className="size-3.5" /> Confirmation email sent to <strong>{details.email}</strong>. Check your inbox and spam folder.</p>
                <article id="print-area" className="overflow-hidden rounded-2xl border-2 border-primary">
                  <header className="flex items-center gap-3 bg-primary px-5 py-3.5">
                    <img src={LOGO_SRC} alt="" className="size-9 rounded-full bg-white object-contain" />
                    <span><span className="block text-[10px] font-bold tracking-wide text-white uppercase">Orson Aerospace College and Technology Inc.</span><span className="block text-[9px] font-bold text-accent uppercase">CAAP Licensure Examination Slip</span></span>
                  </header>
                  <div className="space-y-3 p-5">
                    <div className="flex justify-between">
                      <SlipField label="Reservation No." big>{done.serialId}</SlipField>
                      <SlipField label="Date Issued" right>{new Date(done.submittedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</SlipField>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[10px] font-bold text-link uppercase"><BookOpen className="size-3" /> {TYPE_LABEL[done.examType]}</span>
                    <SlipBox label="Examinee Name">{done.examineeName}</SlipBox>
                    <SlipBox label="Email Address">{details.email}</SlipBox>
                    <div className="grid grid-cols-2 gap-2"><SlipBox label="Mobile No.">{details.mobile}</SlipBox><SlipBox label="Payment Ref.">{done.payment.referenceNumber}</SlipBox></div>
                    <SlipBox label="Exam Date">{longDate(done.slot.date)}</SlipBox>
                    <div className="grid grid-cols-2 gap-2"><SlipBox label="Exam Time">{done.slot.time}</SlipBox><SlipBox label="Duration">{hours(done.subjects.reduce((s, x) => s + x.durationMinutes, 0))}</SlipBox></div>
                    <SlipBox label="Venue">{done.slot.venue}</SlipBox>
                    <div className="grid grid-cols-2 gap-2"><SlipBox label="Exam Fee">{peso(done.totalFee)}</SlipBox><SlipBox label="Status">{done.status}</SlipBox></div>
                    <p className="flex gap-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-[10px] leading-4 text-amber-800"><Info className="mt-0.5 size-3 shrink-0" /> Present this slip on exam day. Bring a valid government-issued ID. Arrive at least <strong>30 minutes before</strong> the exam. No entry after start time.</p>
                    <div className="flex items-end justify-between gap-3 pt-1">
                      <p className="text-[8px] leading-3 text-hint">This slip is computer-generated and valid without a signature. Contact registrar@oacti.edu.ph for concerns.</p>
                      <span className="grid size-12 shrink-0 place-items-center rounded-full border border-dashed border-primary/30 text-center text-[7px] font-bold text-hint uppercase">Official Seal</span>
                    </div>
                  </div>
                </article>
              </div>
            )}
          </div>

          <footer className="no-print flex items-center justify-between gap-3 border-t border-primary/[0.07] px-6 py-4">
            {step < 3 ? (
              <>
                {step > 0 ? <button type="button" onClick={() => setStep(step - 1)} className="flex items-center gap-1.5 rounded-md border border-primary/10 px-4 py-2 text-sm font-semibold text-muted-foreground hover:bg-chip"><ArrowLeft className="size-3.5" /> Back</button> : <span />}
                <button type="button" onClick={next} disabled={!canNext} className="flex items-center gap-2 rounded-md bg-accent px-5 py-2.5 text-sm font-bold text-primary hover:bg-gold-300 disabled:bg-chip disabled:text-hint">
                  {step === 2 ? 'Submit' : 'Continue'} <ArrowRight className="size-3.5" />
                </button>
              </>
            ) : (
              <>
                <button type="button" onClick={() => window.print()} className="flex items-center gap-1.5 rounded-md border border-primary/10 px-4 py-2 text-sm font-semibold text-muted-foreground hover:bg-chip"><Printer className="size-3.5" /> Print Slip</button>
                <div className="flex gap-2">
                  {done && <button type="button" onClick={() => navigate(student ? `/portal/licensure?id=${done.id}` : `/licensure/status?id=${done.id}`)} className="rounded-md border border-primary/10 px-4 py-2 text-sm font-semibold text-muted-foreground hover:bg-chip">Track Status</button>}
                  <button type="button" onClick={() => navigate('/')} className="flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-bold text-white hover:bg-navy-900">Return to Home <ArrowRight className="size-3.5" /></button>
                </div>
              </>
            )}
          </footer>
        </section>
      </div>
    </div>
  );
}

const inp = 'h-10 w-full rounded-md border border-primary/15 bg-white px-3 text-sm text-primary placeholder:text-hint focus:border-link focus:ring-3 focus:ring-link/15 focus:outline-none';

function Field({ label, required, children, className }: { label: string; required?: boolean; children: ReactNode; className?: string }) {
  return (
    <label className={cn('block', className)}>
      <span className="text-[10px] font-bold tracking-[0.5px] text-primary uppercase">{label}{required && <span className="text-[#fb2c36]"> *</span>}</span>
      <span className="mt-1.5 block">{children}</span>
    </label>
  );
}

function SideLine({ icon: Icon, strong, children }: { icon: ComponentType<{ className?: string }>; strong?: boolean; children: ReactNode }) {
  return <li className={cn('flex gap-2.5', strong ? 'font-semibold text-primary' : 'text-muted-foreground')}><Icon className="mt-0.5 size-3.5 shrink-0" /> {children}</li>;
}

function Callout({ children }: { children: ReactNode }) {
  return <p className="flex gap-2.5 rounded-[10px] border border-blue-200 bg-blue-50 px-4 py-3 text-xs leading-5 text-link"><Info className="mt-0.5 size-3.5 shrink-0" />{children}</p>;
}

function PayOption({ active, onClick, icon: Icon, title, iconCls, children }: { active: boolean; onClick: () => void; icon: ComponentType<{ className?: string }>; title: string; iconCls: string; children: ReactNode }) {
  return (
    <button type="button" aria-pressed={active} onClick={onClick} className={cn('rounded-[10px] border p-3 text-left', active ? 'border-link ring-2 ring-link/15' : 'border-primary/10 hover:border-primary/25')}>
      <p className="flex items-center gap-2 pb-2 text-xs font-bold text-primary"><span className={cn('grid size-6 place-items-center rounded', iconCls)}><Icon className="size-3.5" /></span>{title}</p>
      {children}
    </button>
  );
}

function SlipField({ label, children, big, right }: { label: string; children: ReactNode; big?: boolean; right?: boolean }) {
  return (
    <div className={right ? 'text-right' : ''}>
      <p className="text-[9px] font-bold tracking-[0.9px] text-hint uppercase">{label}</p>
      <p className={cn('font-bold text-primary', big ? 'font-display text-xl' : 'text-xs')}>{children}</p>
    </div>
  );
}

function SlipBox({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="rounded-md bg-[#f8fafd] px-3 py-2">
      <p className="text-[9px] font-bold tracking-[0.9px] text-hint uppercase">{label}</p>
      <p className="text-xs font-semibold break-words text-primary">{children}</p>
    </div>
  );
}

