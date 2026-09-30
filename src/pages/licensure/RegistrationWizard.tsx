import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Ban,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  CreditCard,
  FileUp,
  Hammer,
  MapPin,
  PenLine,
  Users,
} from 'lucide-react';
import { emptyProof, ProofOfPaymentFields, validateProof, type ProofOfPaymentValue } from '../../components/payments/ProofOfPaymentFields';
import { QRPreview } from '../../components/payments/QRPreview';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card, PageHeader } from '../../components/ui/Card';
import { FileDropzone } from '../../components/ui/FileDropzone';
import { Field, Input, Select } from '../../components/ui/FormField';
import { ProgressBar } from '../../components/ui/MetricCard';
import { useOASIS } from '../../context/OASISContext';
import { feeSchedules, licensurePrograms } from '../../data/mockData';
import { cn, formatDate, peso } from '../../lib/format';
import { navigate } from '../../lib/router';
import type { ExamProgram, ExamSlot, ExamType, LicensureRegistration, ProgramCode, UploadedFile } from '../../types/oasis';

const STEPS = [
  { title: 'Exam Selection', icon: ClipboardList },
  { title: 'Schedule & Slot', icon: CalendarDays },
  { title: 'Documents', icon: FileUp },
  { title: 'Summary & Payment', icon: CreditCard },
];

const PROGRAM_OPTIONS: { value: ExamProgram; label: string; desc: string }[] = [
  { value: 'AMT', label: 'AMT', desc: 'Aircraft Maintenance Technician' },
  { value: 'AVT', label: 'AVT', desc: 'Aviation Electronics Technician' },
  { value: 'PPL', label: 'PPL', desc: 'Private Pilot License' },
  { value: 'EXT', label: 'External Graduate', desc: 'Graduate of another CAAP-approved school' },
];

interface Docs {
  tor?: UploadedFile;
  graduationCert?: UploadedFile;
  idPhoto?: UploadedFile;
}

const isoOf = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function RegistrationWizard() {
  const { student, slots, registrations, createRegistration } = useOASIS();

  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Step 1
  const [examType, setExamType] = useState<ExamType>('Theoretical');
  const [program, setProgram] = useState<ExamProgram>(student?.program ?? 'AMT');
  const [externalTrack, setExternalTrack] = useState<ProgramCode>('AMT');
  const [examineeName, setExamineeName] = useState(student ? `${student.firstName} ${student.middleName} ${student.lastName}` : '');
  const [email, setEmail] = useState(student?.email ?? '');
  const [selectedCodes, setSelectedCodes] = useState<string[] | null>(null); // null = all

  // Step 2
  const [slotId, setSlotId] = useState<string>();
  const [pickedDate, setPickedDate] = useState<string>();
  const [month, setMonth] = useState(new Date(2026, 9, 1));

  // Step 3
  const [docs, setDocs] = useState<Docs>({});

  // Step 4
  const [proof, setProof] = useState<ProofOfPaymentValue>(emptyProof);
  const [proofErrors, setProofErrors] = useState<ReturnType<typeof validateProof>>({});
  const [agree, setAgree] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState<LicensureRegistration | null>(null);

  /* ─── derived ─── */
  const subjectSource = program === 'EXT' ? externalTrack : program;
  const availableSubjects = licensurePrograms.find((p) => p.code === subjectSource)!.subjects[examType];
  const subjects = availableSubjects.filter((s) => selectedCodes === null || selectedCodes.includes(s.code));
  const fee = feeSchedules.find((f) => f.program === program && f.examType === examType)!;
  const feeLines = [
    { label: `Examination fee (${subjects.length} × ${peso(fee.perSubject)})`, amount: subjects.length * fee.perSubject },
    { label: 'Orientation fee', amount: fee.orientationFee },
    { label: program === 'EXT' ? 'Processing & credential evaluation fee' : 'Processing fee', amount: fee.processingFee },
  ];
  const total = feeLines.reduce((s, l) => s + l.amount, 0);

  const eligibleSlots = useMemo(() => slots.filter((s) => s.examType === examType && s.programs.includes(program)), [slots, examType, program]);
  const slot = slots.find((s) => s.id === slotId);
  const activeRegs = registrations.filter((r) => r.status !== 'Rejected');

  const conflictFor = (s: ExamSlot): string | null => {
    const sameSlot = activeRegs.find((r) => r.slot.id === s.id && r.examineeName.trim().toLowerCase() === examineeName.trim().toLowerCase());
    if (sameSlot) return `Already reserved (${sameSlot.serialId})`;
    const sameDay = activeRegs.find((r) => r.slot.date === s.date && r.examineeName.trim().toLowerCase() === examineeName.trim().toLowerCase());
    if (sameDay) return `Conflicts with ${sameDay.serialId} on the same day`;
    return null;
  };

  const totalMinutes = subjects.reduce((s, x) => s + x.durationMinutes, 0);

  /* ─── navigation ─── */
  const validateStep = (i: number) => {
    const e: Record<string, string> = {};
    if (i === 0) {
      if (examineeName.trim().split(/\s+/).length < 2) e.name = 'Enter the examinee’s full name as it appears on the TOR.';
      if (!/^\S+@\S+\.\S+$/.test(email)) e.email = 'Enter a valid email for notifications.';
      if (subjects.length === 0) e.subjects = 'Select at least one subject.';
    }
    if (i === 1) {
      if (!slot) e.slot = 'Select an examination slot.';
      else if (slot.booked >= slot.capacity) e.slot = 'This slot is already full.';
      else if (conflictFor(slot)) e.slot = conflictFor(slot)!;
    }
    if (i === 2) {
      if (!docs.tor) e.tor = 'Transcript of Records is required.';
      if (!docs.graduationCert) e.graduationCert = 'Certificate of Graduation / Special Order is required.';
      if (!docs.idPhoto) e.idPhoto = 'ID photo is required.';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => {
    if (!validateStep(step)) return;
    if (step === 2) setProof((p) => ({ ...p, amount: String(total) }));
    setStep((s) => Math.min(s + 1, 3));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const back = () => {
    setErrors({});
    setStep((s) => Math.max(s - 1, 0));
  };

  const submit = () => {
    const e = validateProof(proof, { minAmount: total, maxAmount: total });
    if (e.amount) e.amount = `Amount must match the total fee of ${peso(total)}.`;
    setProofErrors(e);
    if (!agree) setErrors({ agree: 'Please confirm the declaration.' });
    if (Object.keys(e).length || !agree || !slot) return;
    setSubmitting(true);
    window.setTimeout(() => {
      const reg = createRegistration({
        examineeName: examineeName.trim(),
        examType,
        program,
        externalTrack: program === 'EXT' ? externalTrack : undefined,
        subjects,
        slot,
        documents: docs,
        payment: { channel: proof.channel, referenceNumber: proof.referenceNumber.trim(), amount: Number(proof.amount), receipt: proof.receipt },
        fees: feeLines,
        totalFee: total,
      });
      setSubmitting(false);
      setDone(reg);
      window.scrollTo({ top: 0 });
    }, 1000);
  };

  /* ─── success ─── */
  if (done) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-16">
        <Card className="p-8 text-center">
          <div className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-100 text-emerald-600"><CheckCircle2 className="size-8" /></div>
          <h1 className="mt-5 text-2xl font-extrabold text-navy-950">Reservation submitted</h1>
          <p className="mt-2 text-slate-500">Your slot is held while the Licensure Unit verifies your payment and documents (1–2 business days).</p>
          <div className="mx-auto mt-6 max-w-sm rounded-2xl border border-dashed border-navy-200 bg-navy-50 p-5">
            <p className="text-xs font-bold uppercase tracking-widest text-navy-500">Serial ID</p>
            <p className="mt-1 font-mono text-2xl font-bold text-navy-900">{done.serialId}</p>
            <Badge tone="warning" className="mt-2">Pending Verification</Badge>
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button variant="outline" onClick={() => navigate('/licensure')}>Licensure Home</Button>
            <Button onClick={() => navigate(student ? `/portal/licensure?id=${done.id}` : `/licensure/status?id=${done.id}`)}>Track Status</Button>
          </div>
        </Card>
      </div>
    );
  }

  /* ─── calendar for step 2 ─── */
  const monthCells = (() => {
    const first = new Date(month.getFullYear(), month.getMonth(), 1);
    const lead = first.getDay();
    const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    return [...Array.from({ length: lead }, () => null), ...Array.from({ length: days }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1))];
  })();
  const slotsOn = (iso: string) => eligibleSlots.filter((s) => s.date === iso);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <PageHeader eyebrow="CAAP Licensure Examination" title="Exam Reservation" subtitle="Complete the four steps below to reserve your theoretical or practical examination slot." />

      {/* Stepper */}
      <ol className="mb-8 grid grid-cols-4 gap-2">
        {STEPS.map((s, i) => {
          const state = i < step ? 'done' : i === step ? 'current' : 'todo';
          return (
            <li key={s.title} className="flex flex-col items-center gap-2 text-center sm:flex-row sm:text-left">
              <span
                className={cn(
                  'grid size-10 shrink-0 place-items-center rounded-2xl text-sm font-bold transition-colors',
                  state === 'done' && 'bg-emerald-500 text-white',
                  state === 'current' && 'bg-navy-900 text-gold-300 ring-4 ring-navy-100',
                  state === 'todo' && 'bg-slate-200 text-slate-500',
                )}
              >
                {state === 'done' ? <Check className="size-5" /> : <s.icon className="size-5" />}
              </span>
              <span className="min-w-0">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Step {i + 1}</span>
                <span className={cn('block text-xs font-semibold sm:text-sm', state === 'todo' ? 'text-slate-400' : 'text-navy-950')}>{s.title}</span>
              </span>
            </li>
          );
        })}
      </ol>
      <ProgressBar value={(step / 3) * 100} className="mb-8" barClassName="bg-gold-400" />

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0">
          {/* STEP 1 */}
          {step === 0 && (
            <Card className="animate-slide-up space-y-6 p-6">
              <div>
                <p className="mb-3 text-sm font-bold text-navy-950">Examination type</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  {([
                    { v: 'Theoretical', icon: PenLine, d: 'Written knowledge test per subject' },
                    { v: 'Practical', icon: Hammer, d: 'Hands-on & oral assessment by CAAP inspectors' },
                  ] as const).map((o) => (
                    <button
                      key={o.v}
                      type="button"
                      onClick={() => { setExamType(o.v); setSelectedCodes(null); setSlotId(undefined); setPickedDate(undefined); }}
                      className={cn('flex items-start gap-3 rounded-2xl border-2 p-4 text-left transition-colors', examType === o.v ? 'border-navy-600 bg-navy-50' : 'border-slate-200 hover:border-slate-300')}
                    >
                      <o.icon className={cn('mt-0.5 size-5', examType === o.v ? 'text-navy-700' : 'text-slate-400')} />
                      <span><span className="block font-bold text-slate-800">{o.v}</span><span className="text-xs text-slate-500">{o.d}</span></span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-3 text-sm font-bold text-navy-950">Program</p>
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  {PROGRAM_OPTIONS.map((o) => (
                    <button
                      key={o.value}
                      type="button"
                      onClick={() => { setProgram(o.value); setSelectedCodes(null); setSlotId(undefined); setPickedDate(undefined); }}
                      className={cn('rounded-2xl border-2 p-4 text-left transition-colors', program === o.value ? 'border-gold-400 bg-gold-50' : 'border-slate-200 hover:border-slate-300')}
                    >
                      <span className="block font-extrabold text-navy-950">{o.label}</span>
                      <span className="text-xs text-slate-500">{o.desc}</span>
                    </button>
                  ))}
                </div>
                {program === 'EXT' && (
                  <Field label="Graduated track" htmlFor="ext-track" className="mt-4 max-w-xs">
                    <Select id="ext-track" value={externalTrack} onChange={(e) => { setExternalTrack(e.target.value as ProgramCode); setSelectedCodes(null); }}>
                      <option value="AMT">AMT — Aircraft Maintenance</option>
                      <option value="AVT">AVT — Aviation Electronics</option>
                    </Select>
                  </Field>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Examinee full name" htmlFor="ex-name" required error={errors.name}>
                  <Input id="ex-name" value={examineeName} invalid={!!errors.name} onChange={(e) => setExamineeName(e.target.value)} placeholder="First Middle Last" />
                </Field>
                <Field label="Email for notifications" htmlFor="ex-email" required error={errors.email}>
                  <Input id="ex-email" type="email" value={email} invalid={!!errors.email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" />
                </Field>
              </div>

              <div>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-bold text-navy-950">Subjects to take <span className="font-normal text-slate-500">({subjects.length} of {availableSubjects.length})</span></p>
                  <div className="flex gap-2">
                    <Button size="sm" variant="ghost" onClick={() => setSelectedCodes(null)}>Select all</Button>
                    <Button size="sm" variant="ghost" onClick={() => setSelectedCodes([])}>Clear</Button>
                  </div>
                </div>
                <ul className="grid gap-2 sm:grid-cols-2">
                  {availableSubjects.map((s) => {
                    const checked = selectedCodes === null || selectedCodes.includes(s.code);
                    return (
                      <li key={s.code}>
                        <label className={cn('flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors', checked ? 'border-navy-300 bg-navy-50/60' : 'border-slate-200 hover:bg-slate-50')}>
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => {
                              const current = selectedCodes ?? availableSubjects.map((x) => x.code);
                              setSelectedCodes(checked ? current.filter((c) => c !== s.code) : [...current, s.code]);
                            }}
                            className="mt-0.5 size-4 accent-navy-700"
                          />
                          <span>
                            <span className="block text-sm font-semibold text-slate-800">{s.title}</span>
                            <span className="text-xs text-slate-500"><span className="font-mono">{s.code}</span> · {s.items} items · {s.durationMinutes} min</span>
                          </span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
                {errors.subjects && <p className="mt-2 text-xs font-medium text-rose-600">{errors.subjects}</p>}
              </div>
            </Card>
          )}

          {/* STEP 2 */}
          {step === 1 && (
            <div className="animate-slide-up space-y-6">
              <Card className="p-6">
                <div className="mb-4 flex items-center justify-between">
                  <p className="font-bold text-navy-950">{month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>
                  <div className="flex gap-1">
                    <button onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))} className="grid size-8 place-items-center rounded-lg hover:bg-slate-100" aria-label="Previous month"><ChevronLeft className="size-4" /></button>
                    <button onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))} className="grid size-8 place-items-center rounded-lg hover:bg-slate-100" aria-label="Next month"><ChevronRight className="size-4" /></button>
                  </div>
                </div>
                <div className="grid grid-cols-7 gap-1.5 text-center text-[10px] font-bold uppercase text-slate-400">
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => <div key={d}>{d}</div>)}
                </div>
                <div className="mt-1.5 grid grid-cols-7 gap-1.5">
                  {monthCells.map((d, i) => {
                    if (!d) return <div key={`e${i}`} />;
                    const iso = isoOf(d);
                    const daySlots = slotsOn(iso);
                    const open = daySlots.some((s) => s.booked < s.capacity);
                    const has = daySlots.length > 0;
                    return (
                      <button
                        key={iso}
                        disabled={!has}
                        onClick={() => setPickedDate(iso)}
                        className={cn(
                          'relative flex h-14 flex-col items-center justify-center rounded-xl text-sm font-semibold transition-colors',
                          !has && 'cursor-default text-slate-300',
                          has && open && 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200 hover:bg-emerald-100',
                          has && !open && 'bg-rose-50 text-rose-700 ring-1 ring-rose-200',
                          pickedDate === iso && 'bg-navy-900! text-white! ring-4! ring-navy-200!',
                        )}
                      >
                        {d.getDate()}
                        {has && <span className="text-[9px] font-bold uppercase">{open ? `${daySlots.length} slot${daySlots.length > 1 ? 's' : ''}` : 'Full'}</span>}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-4 flex flex-wrap gap-4 text-[11px] text-slate-500">
                  <span className="flex items-center gap-1.5"><span className="size-3 rounded bg-emerald-100 ring-1 ring-emerald-300" /> Available</span>
                  <span className="flex items-center gap-1.5"><span className="size-3 rounded bg-rose-100 ring-1 ring-rose-300" /> Fully booked</span>
                  <span className="flex items-center gap-1.5"><span className="size-3 rounded bg-navy-900" /> Selected</span>
                </div>
              </Card>

              <Card className="p-6">
                <p className="mb-1 font-bold text-navy-950">{pickedDate ? formatDate(pickedDate, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }) : 'All eligible CAAP blocks'}</p>
                <p className="mb-4 text-xs text-slate-500">{examType} · {PROGRAM_OPTIONS.find((p) => p.value === program)?.label} · {eligibleSlots.length} eligible slots</p>
                <div className="space-y-3">
                  {(pickedDate ? slotsOn(pickedDate) : eligibleSlots).map((s) => {
                    const remaining = s.capacity - s.booked;
                    const full = remaining <= 0;
                    const conflict = conflictFor(s);
                    const disabled = full || !!conflict;
                    return (
                      <button
                        key={s.id}
                        disabled={disabled}
                        onClick={() => { setSlotId(s.id); setPickedDate(s.date); setErrors({}); }}
                        className={cn(
                          'w-full rounded-2xl border-2 p-4 text-left transition-colors',
                          slotId === s.id ? 'border-navy-600 bg-navy-50' : 'border-slate-200 hover:border-slate-300',
                          disabled && 'cursor-not-allowed opacity-60 hover:border-slate-200',
                        )}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="font-bold text-slate-800">{formatDate(s.date, { weekday: 'short', month: 'short', day: 'numeric' })} · {s.session} session</p>
                            <p className="text-sm text-slate-600">{s.time}</p>
                            <p className="mt-1 flex items-center gap-1 text-xs text-slate-500"><MapPin className="size-3" /> {s.venue} · {s.caapWindow}</p>
                          </div>
                          <div className="text-right">
                            {full ? <Badge tone="danger" icon={<Ban className="size-3" />}>Full</Badge> : conflict ? <Badge tone="warning" icon={<AlertTriangle className="size-3" />}>Conflict</Badge> : <Badge tone={remaining <= 5 ? 'warning' : 'success'} icon={<Users className="size-3" />}>{remaining} seats left</Badge>}
                          </div>
                        </div>
                        <ProgressBar value={(s.booked / s.capacity) * 100} className="mt-3" barClassName={full ? 'bg-rose-500' : remaining <= 5 ? 'bg-amber-400' : 'bg-emerald-500'} />
                        <p className="mt-1 text-[11px] text-slate-400">{s.booked}/{s.capacity} reserved</p>
                        {conflict && <p className="mt-2 text-xs font-semibold text-amber-700">⚠ {conflict}</p>}
                      </button>
                    );
                  })}
                  {pickedDate && slotsOn(pickedDate).length === 0 && <p className="text-sm text-slate-500">No eligible slots on this date.</p>}
                  {eligibleSlots.length === 0 && <p className="text-sm text-slate-500">No slots are open for this program and exam type yet.</p>}
                </div>
                {errors.slot && <p className="mt-3 text-sm font-medium text-rose-600">{errors.slot}</p>}
                {slot && totalMinutes > 240 && (
                  <p className="mt-4 rounded-xl bg-amber-50 p-3 text-xs text-amber-800 ring-1 ring-amber-200">
                    Your subjects total {totalMinutes} minutes, longer than one 4-hour session. Remaining subjects will be scheduled in the next session of the same CAAP block.
                  </p>
                )}
              </Card>
            </div>
          )}

          {/* STEP 3 */}
          {step === 2 && (
            <Card className="animate-slide-up space-y-5 p-6">
              <p className="text-sm text-slate-500">Upload clear scans of your credentials. The Licensure Unit will validate these against CAAP eligibility requirements.</p>
              <Field label="Transcript of Records (TOR)" required error={errors.tor}>
                <FileDropzone value={docs.tor} invalid={!!errors.tor} onChange={(f) => setDocs((d) => ({ ...d, tor: f }))} accept=".pdf,.jpg,.jpeg,.png" />
              </Field>
              <Field label="Certificate of Graduation / Special Order" required error={errors.graduationCert}>
                <FileDropzone value={docs.graduationCert} invalid={!!errors.graduationCert} onChange={(f) => setDocs((d) => ({ ...d, graduationCert: f }))} accept=".pdf,.jpg,.jpeg,.png" />
              </Field>
              <Field label="2x2 ID photo (white background)" required error={errors.idPhoto}>
                <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
                  <FileDropzone value={docs.idPhoto} invalid={!!errors.idPhoto} onChange={(f) => setDocs((d) => ({ ...d, idPhoto: f }))} accept=".jpg,.jpeg,.png" hint="JPG or PNG · up to 5 MB" />
                  <div className="grid aspect-square place-items-center overflow-hidden rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 text-center text-[11px] text-slate-400">
                    {docs.idPhoto?.previewUrl ? <img src={docs.idPhoto.previewUrl} alt="ID preview" className="size-full object-cover" /> : 'Photo preview'}
                  </div>
                </div>
              </Field>
            </Card>
          )}

          {/* STEP 4 */}
          {step === 3 && slot && (
            <div className="animate-slide-up space-y-6">
              <Card className="p-6">
                <p className="mb-4 font-bold text-navy-950">Reservation summary</p>
                <dl className="grid gap-4 text-sm sm:grid-cols-2">
                  <div><dt className="text-xs text-slate-400">Examinee</dt><dd className="font-semibold">{examineeName}</dd></div>
                  <div><dt className="text-xs text-slate-400">Exam</dt><dd className="font-semibold">{program}{program === 'EXT' && ` (${externalTrack})`} · {examType}</dd></div>
                  <div><dt className="text-xs text-slate-400">Schedule</dt><dd className="font-semibold">{formatDate(slot.date, { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' })} · {slot.session} ({slot.time})</dd></div>
                  <div><dt className="text-xs text-slate-400">Venue</dt><dd className="font-semibold">{slot.venue}</dd></div>
                  <div className="sm:col-span-2">
                    <dt className="text-xs text-slate-400">Subjects</dt>
                    <dd className="mt-1 flex flex-wrap gap-1.5">{subjects.map((s) => <Badge key={s.code} tone="navy">{s.title}</Badge>)}</dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-xs text-slate-400">Documents</dt>
                    <dd className="mt-1 flex flex-wrap gap-1.5">{[docs.tor, docs.graduationCert, docs.idPhoto].map((d) => d && <Badge key={d.name} tone="success" icon={<Check className="size-3" />}>{d.name}</Badge>)}</dd>
                  </div>
                </dl>
              </Card>

              <Card className="p-6">
                <p className="mb-4 font-bold text-navy-950">Payment</p>
                <div className="grid gap-6 md:grid-cols-[1fr_210px]">
                  <ProofOfPaymentFields value={proof} onChange={setProof} errors={proofErrors} amountHint={`Must equal the total fee: ${peso(total)}`} />
                  <div className="flex flex-col items-center gap-3 rounded-2xl bg-slate-50 p-4 text-center">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Scan to pay</p>
                    <QRPreview payload={`${proof.channel}|LX|${examineeName}|${total}`} size={160} label={`${proof.channel} · ${peso(total)}`} />
                    <p className="text-[11px] text-slate-400">Sample QR for the prototype. Include the examinee name in the remarks.</p>
                  </div>
                </div>
                <label className="mt-6 flex items-start gap-3 text-sm text-slate-600">
                  <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 size-4 accent-navy-700" />
                  <span>
                    I declare that the documents submitted are authentic and I meet CAAP eligibility requirements. I understand fees are non-refundable once the permit is issued.
                    {errors.agree && <span className="mt-1 block font-medium text-rose-600">{errors.agree}</span>}
                  </span>
                </label>
              </Card>
            </div>
          )}

          {/* Navigation */}
          <div className="mt-6 flex items-center justify-between">
            {step === 0 ? (
              <Button variant="ghost" icon={<ArrowLeft className="size-4" />} onClick={() => navigate('/licensure')}>Cancel</Button>
            ) : (
              <Button variant="outline" icon={<ArrowLeft className="size-4" />} onClick={back}>Back</Button>
            )}
            {step < 3 ? (
              <Button iconRight={<ArrowRight className="size-4" />} onClick={next}>Continue</Button>
            ) : (
              <Button variant="success" loading={submitting} onClick={submit}>Submit Reservation</Button>
            )}
          </div>
        </div>

        {/* Live fee summary */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <Card className="overflow-hidden">
            <div className="bg-runway px-5 py-4 text-white">
              <p className="text-xs font-bold uppercase tracking-widest text-gold-300">Fee calculation</p>
              <p className="mt-1 text-3xl font-extrabold">{peso(total)}</p>
            </div>
            <ul className="space-y-2 p-5 text-sm">
              {feeLines.map((l) => (
                <li key={l.label} className="flex justify-between gap-3">
                  <span className="text-slate-600">{l.label}</span>
                  <span className="font-mono font-semibold">{peso(l.amount)}</span>
                </li>
              ))}
              <li className="flex justify-between border-t border-slate-100 pt-2 font-bold text-navy-950">
                <span>Total</span><span className="font-mono">{peso(total)}</span>
              </li>
            </ul>
            <div className="space-y-1.5 border-t border-slate-100 bg-slate-50 p-5 text-xs text-slate-600">
              <p><strong>Type:</strong> {examType}</p>
              <p><strong>Program:</strong> {PROGRAM_OPTIONS.find((p) => p.value === program)?.desc}</p>
              <p><strong>Subjects:</strong> {subjects.length} · {totalMinutes} min</p>
              <p><strong>Slot:</strong> {slot ? `${formatDate(slot.date, { month: 'short', day: 'numeric' })} ${slot.session}` : '—'}</p>
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}
