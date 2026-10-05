import { useRef, useState, type ComponentType, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, Building2, Check, CircleCheck, ClipboardList, Eye, FileText, GraduationCap, Info, RefreshCw, Smartphone, Upload, UserRound, Users, Wallet } from 'lucide-react';
import { ApplyCrumbs } from '../../components/layouts/ApplyLayout';
import { LOGO_SRC } from '../../components/ui/Brand';
import { paymentAccounts } from '../../data/mockData';
import { DOWN_PAYMENT } from '../../data/siteData';
import { STAFF_TODAY } from '../../data/staffData';
import { usePrograms } from '../../hooks/useData';
import { useStaffEdit, useStaffList } from '../../hooks/useStaff';
import { cn, formatFileSize, peso } from '../../lib/format';
import { navigate, useLocation } from '../../lib/router';
import type { ProgramCode } from '../../types/oasis';

const STEPS: { label: string; icon: ComponentType<{ className?: string }> }[] = [
  { label: 'Registration', icon: ClipboardList },
  { label: 'Personal', icon: UserRound },
  { label: 'Education', icon: GraduationCap },
  { label: 'Parents', icon: Users },
  { label: 'Documents', icon: Upload },
  { label: 'Payment', icon: Wallet },
  { label: 'Review', icon: Eye },
];

const DOCS = [
  { id: 'reportCard', name: 'Copy of Grade 12 Report Card', hint: 'PDF, JPG, or PNG · Max 5 MB', max: 5 },
  { id: 'goodMoral', name: 'Certificate of Good Moral Character', hint: 'Issued by your school · PDF, JPG, or PNG · Max 5 MB', max: 5 },
  { id: 'birthCert', name: 'Original Birth Certificate (PSA)', hint: 'Philippine Statistics Authority copy · Max 5 MB', max: 5 },
  { id: 'medical', name: 'Medical Certificate', hint: 'Issued by a licensed physician · Max 5 MB', max: 5 },
  { id: 'photo1', name: '2×2 ID Photo — Copy 1', hint: 'White background, recent photo · JPG or PNG · Max 2 MB', max: 2 },
  { id: 'photo2', name: '2×2 ID Photo — Copy 2', hint: 'White background, recent photo · JPG or PNG · Max 2 MB', max: 2 },
] as const;
type DocId = (typeof DOCS)[number]['id'];

interface FormState {
  ay: string;
  semester: string;
  program: ProgramCode;
  yearLevel: string;
  type: 'New Student' | 'Transferee' | 'Re-enrollee';
  firstName: string;
  middleName: string;
  lastName: string;
  birthDate: string;
  sex: string;
  civilStatus: string;
  mobile: string;
  email: string;
  address: string;
  lastSchool: string;
  strand: string;
  yearGraduated: string;
  average: string;
  fatherName: string;
  fatherOccupation: string;
  motherName: string;
  motherOccupation: string;
  guardianName: string;
  guardianContact: string;
  payMethod: 'GCash' | 'Bank Transfer';
  payReference: string;
  agree: boolean;
}

type Files = Partial<Record<DocId | 'receipt', { name: string; size: number }>>;

const input = 'h-[42px] w-full rounded-md border bg-white px-3.5 text-sm text-primary placeholder:text-hint focus:border-link focus:ring-3 focus:ring-link/15 focus:outline-none';

function F({ label, required, error, children, className }: { label: string; required?: boolean; error?: string; children: ReactNode; className?: string }) {
  return (
    <label className={cn('block', className)}>
      <span className="text-[10px] font-bold tracking-[0.5px] text-primary uppercase">{label}{required && <span className="text-[#fb2c36]"> *</span>}</span>
      <span className="mt-1.5 block">{children}</span>
      {error && <span className="pt-1 text-[11px] text-red-600">{error}</span>}
    </label>
  );
}

export function ApplicationForm() {
  const { query } = useLocation();
  const { programs } = usePrograms();
  useStaffList('applicants'); // keeps the list cached so the new application can be added optimistically
  const { add } = useStaffEdit('applicants');
  const initialProgram = (query.get('program') === 'AVT' ? 'AVT' : 'AMT') as ProgramCode;
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [files, setFiles] = useState<Files>({});
  const [f, setF] = useState<FormState>({
    ay: '2026–2027', semester: '1st Semester', program: initialProgram, yearLevel: '1st Year', type: 'New Student',
    firstName: '', middleName: '', lastName: '', birthDate: '', sex: '', civilStatus: 'Single', mobile: '', email: '', address: '',
    lastSchool: '', strand: 'STEM', yearGraduated: '2026', average: '',
    fatherName: '', fatherOccupation: '', motherName: '', motherOccupation: '', guardianName: '', guardianContact: '',
    payMethod: 'GCash', payReference: '', agree: false,
  });
  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setF((s) => ({ ...s, [k]: v }));
  const program = programs.find((p) => p.code === f.program) ?? programs[0];
  const uploaded = DOCS.filter((d) => files[d.id]).length;
  const fullName = [f.firstName, f.middleName, f.lastName].map((s) => s.trim()).filter(Boolean).join(' ');

  const validate = (i: number) => {
    const e: Record<string, string> = {};
    if (i === 1) {
      if (!f.firstName.trim()) e.firstName = 'Required.';
      if (!f.lastName.trim()) e.lastName = 'Required.';
      if (!f.birthDate) e.birthDate = 'Required.';
      if (!f.sex) e.sex = 'Required.';
      if (!/^(\+63|0)9\d{9}$/.test(f.mobile.replace(/[\s-]/g, ''))) e.mobile = 'Use a PH mobile number, e.g. 0917 123 4567.';
      if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'Enter a valid email.';
      if (!f.address.trim()) e.address = 'Required.';
    }
    if (i === 2) {
      if (!f.lastSchool.trim()) e.lastSchool = 'Required.';
      if (f.average && (Number(f.average) < 60 || Number(f.average) > 100)) e.average = 'Enter a general average between 60 and 100.';
    }
    if (i === 3) {
      if (!f.motherName.trim() && !f.fatherName.trim() && !f.guardianName.trim()) e.guardianName = 'Provide at least one parent or guardian.';
      if (!f.guardianContact.trim()) e.guardianContact = 'Required.';
    }
    if (i === 4 && uploaded < DOCS.length) e.docs = 'All 6 documents are required before you can proceed.';
    if (i === 5) {
      if (f.payReference.trim().length < 6) e.payReference = 'Enter the reference number from your receipt.';
      if (!files.receipt) e.receipt = 'Upload a screenshot or photo of your receipt.';
    }
    if (i === 6 && !f.agree) e.agree = 'Please confirm the declaration.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => {
    if (!validate(step)) return;
    if (step < STEPS.length - 1) {
      setStep(step + 1);
      window.scrollTo({ top: 0 });
      return;
    }
    const ref = `APP-2026-${String(11242 + Math.floor(Math.random() * 800))}`;
    add(
      { id: ref, name: fullName, program: f.program, type: f.type, date: STAFF_TODAY, status: 'Pending', email: f.email.trim(), mobile: f.mobile.trim(), payment: DOWN_PAYMENT, docsSubmitted: true, docsVerified: false, paymentVerified: false, notes: `${f.payMethod} ref ${f.payReference.trim()} · ${f.lastSchool.trim()}` },
      'Application submitted',
    );
    navigate(`/apply/received?ref=${ref}`);
  };

  const pick = (id: DocId | 'receipt', max: number) => (file: File | undefined) => {
    if (!file) return;
    if (file.size > max * 1024 * 1024) {
      setErrors((e) => ({ ...e, [id]: `File is larger than ${max} MB.` }));
      return;
    }
    setErrors((e) => {
      const rest = { ...e };
      delete rest[id];
      return rest;
    });
    setFiles((s) => ({ ...s, [id]: { name: file.name, size: file.size } }));
  };

  return (
    <>
      <ApplyCrumbs items={[{ label: 'OASIS', to: '/' }, { label: 'Apply', to: '/apply' }, { label: program.name, to: `/apply/program/${program.code}` }, { label: 'Application Form' }]} />
      <div className="mx-auto max-w-[768px] px-4 py-8 sm:px-6">
        <div className="text-center">
          <img src={LOGO_SRC} alt="" className="mx-auto size-12 rounded-full bg-white object-contain shadow" />
          <h1 className="pt-3 font-display text-xl font-semibold text-primary">Application for Admission</h1>
          <p className="text-xs text-hint">Orson Aerospace College and Technology Inc. · {f.ay}</p>
        </div>

        <ol className="flex items-start justify-between gap-1 overflow-x-auto py-6" aria-label="Application steps">
          {STEPS.map((s, i) => {
            const done = i < step;
            const current = i === step;
            return (
              <li key={s.label} className="flex flex-1 items-start last:flex-none">
                <span className="flex w-14 shrink-0 flex-col items-center gap-1">
                  <span className={cn('grid size-8 place-items-center rounded-full', done ? 'bg-accent text-white' : current ? 'bg-primary text-white' : 'bg-chip text-hint')}>
                    {done ? <Check className="size-3.5" /> : <s.icon className="size-3.5" />}
                  </span>
                  <span className={cn('text-[8px] font-semibold tracking-[0.5px] uppercase', done ? 'text-accent' : current ? 'text-primary' : 'text-hint')}>{s.label}</span>
                </span>
                {i < STEPS.length - 1 && <span className={cn('mt-4 h-px flex-1', done ? 'bg-accent' : 'bg-hairline')} />}
              </li>
            );
          })}
        </ol>

        <section className="overflow-hidden rounded-2xl border border-primary/[0.08] bg-white">
          <div className="space-y-5 p-7">
            {step === 0 && (
              <>
                <Head title="Registration Details" sub="Academic year and program enrollment information" />
                <div className="grid gap-4 sm:grid-cols-2">
                  <F label="Academic Year" required><select value={f.ay} onChange={(e) => set('ay', e.target.value)} className={cn(input, 'border-primary/15')}><option>2026–2027</option></select></F>
                  <F label="Semester" required><select value={f.semester} onChange={(e) => set('semester', e.target.value)} className={cn(input, 'border-primary/15')}><option>1st Semester</option><option>2nd Semester</option></select></F>
                  <F label="Course & Year" required>
                    <select value={`${f.program}|${f.yearLevel}`} onChange={(e) => { const [p, y] = e.target.value.split('|'); set('program', p as ProgramCode); set('yearLevel', y); }} className={cn(input, 'border-primary/15')}>
                      {programs.flatMap((p) => ['1st Year', '2nd Year'].map((y) => <option key={p.code + y} value={`${p.code}|${y}`}>{p.code} — {y}</option>))}
                    </select>
                  </F>
                  <F label="Applicant Type" required><select value={f.type} onChange={(e) => set('type', e.target.value as FormState['type'])} className={cn(input, 'border-primary/15')}><option>New Student</option><option>Transferee</option><option>Re-enrollee</option></select></F>
                </div>
                <Note>Please ensure the program you select matches your intended course. Your selected program will be reflected on your application form and official enrollment records.</Note>
              </>
            )}

            {step === 1 && (
              <>
                <Head title="Personal Information" sub="As written on your PSA birth certificate" />
                <div className="grid gap-4 sm:grid-cols-3">
                  <F label="First Name" required error={errors.firstName}><input value={f.firstName} onChange={(e) => set('firstName', e.target.value)} className={cn(input, errors.firstName ? 'border-red-300' : 'border-primary/15')} autoComplete="given-name" /></F>
                  <F label="Middle Name"><input value={f.middleName} onChange={(e) => set('middleName', e.target.value)} className={cn(input, 'border-primary/15')} autoComplete="additional-name" /></F>
                  <F label="Last Name" required error={errors.lastName}><input value={f.lastName} onChange={(e) => set('lastName', e.target.value)} className={cn(input, errors.lastName ? 'border-red-300' : 'border-primary/15')} autoComplete="family-name" /></F>
                  <F label="Birth Date" required error={errors.birthDate}><input type="date" max="2012-12-31" value={f.birthDate} onChange={(e) => set('birthDate', e.target.value)} className={cn(input, errors.birthDate ? 'border-red-300' : 'border-primary/15')} /></F>
                  <F label="Sex" required error={errors.sex}><select value={f.sex} onChange={(e) => set('sex', e.target.value)} className={cn(input, errors.sex ? 'border-red-300' : 'border-primary/15')}><option value="">Select…</option><option>Male</option><option>Female</option></select></F>
                  <F label="Civil Status"><select value={f.civilStatus} onChange={(e) => set('civilStatus', e.target.value)} className={cn(input, 'border-primary/15')}><option>Single</option><option>Married</option></select></F>
                  <F label="Mobile Number" required error={errors.mobile}><input value={f.mobile} onChange={(e) => set('mobile', e.target.value)} placeholder="0917 123 4567" className={cn(input, errors.mobile ? 'border-red-300' : 'border-primary/15')} autoComplete="tel" /></F>
                  <F label="Email" required error={errors.email} className="sm:col-span-2"><input type="email" value={f.email} onChange={(e) => set('email', e.target.value)} className={cn(input, errors.email ? 'border-red-300' : 'border-primary/15')} autoComplete="email" /></F>
                  <F label="Home Address" required error={errors.address} className="sm:col-span-3"><input value={f.address} onChange={(e) => set('address', e.target.value)} className={cn(input, errors.address ? 'border-red-300' : 'border-primary/15')} autoComplete="street-address" /></F>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <Head title="Educational Background" sub="Your most recent school" />
                <div className="grid gap-4 sm:grid-cols-2">
                  <F label="Last School Attended" required error={errors.lastSchool} className="sm:col-span-2"><input value={f.lastSchool} onChange={(e) => set('lastSchool', e.target.value)} className={cn(input, errors.lastSchool ? 'border-red-300' : 'border-primary/15')} /></F>
                  <F label="SHS Strand"><select value={f.strand} onChange={(e) => set('strand', e.target.value)} className={cn(input, 'border-primary/15')}>{['STEM', 'TVL', 'ABM', 'HUMSS', 'GAS', 'Other'].map((s) => <option key={s}>{s}</option>)}</select></F>
                  <F label="Year Graduated"><input type="number" min={2000} max={2026} value={f.yearGraduated} onChange={(e) => set('yearGraduated', e.target.value)} className={cn(input, 'border-primary/15')} /></F>
                  <F label="General Average" error={errors.average}><input type="number" step="0.01" value={f.average} onChange={(e) => set('average', e.target.value)} placeholder="e.g. 88.5" className={cn(input, errors.average ? 'border-red-300' : 'border-primary/15')} /></F>
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <Head title="Parents / Guardian" sub="Who we contact about your enrollment" />
                <div className="grid gap-4 sm:grid-cols-2">
                  <F label="Father’s Name"><input value={f.fatherName} onChange={(e) => set('fatherName', e.target.value)} className={cn(input, 'border-primary/15')} /></F>
                  <F label="Occupation"><input value={f.fatherOccupation} onChange={(e) => set('fatherOccupation', e.target.value)} className={cn(input, 'border-primary/15')} /></F>
                  <F label="Mother’s Maiden Name"><input value={f.motherName} onChange={(e) => set('motherName', e.target.value)} className={cn(input, 'border-primary/15')} /></F>
                  <F label="Occupation"><input value={f.motherOccupation} onChange={(e) => set('motherOccupation', e.target.value)} className={cn(input, 'border-primary/15')} /></F>
                  <F label="Guardian (if not a parent)" error={errors.guardianName}><input value={f.guardianName} onChange={(e) => set('guardianName', e.target.value)} className={cn(input, errors.guardianName ? 'border-red-300' : 'border-primary/15')} /></F>
                  <F label="Parent / Guardian Contact No." required error={errors.guardianContact}><input value={f.guardianContact} onChange={(e) => set('guardianContact', e.target.value)} className={cn(input, errors.guardianContact ? 'border-red-300' : 'border-primary/15')} /></F>
                </div>
              </>
            )}

            {step === 4 && (
              <>
                <Head title="Required Documents" sub="Upload clear, legible copies of all required documents" right={<span className={cn('rounded-full px-3 py-1 text-xs font-bold', uploaded === DOCS.length ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-100 text-amber-700')}>{uploaded}/{DOCS.length} uploaded</span>} />
                <ul className="divide-y divide-primary/[0.06] rounded-[10px] border border-primary/[0.08]">
                  {DOCS.map((d) => (
                    <li key={d.id} className="flex items-center gap-3 px-4 py-4">
                      <span className={cn('grid size-8 shrink-0 place-items-center rounded-md', files[d.id] ? 'bg-emerald-50 text-emerald-600' : 'bg-chip text-muted-foreground')}>{files[d.id] ? <CircleCheck className="size-3.5" /> : <FileText className="size-3.5" />}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-primary">{d.name}</span>
                        <span className={cn('block truncate text-[10px]', errors[d.id] ? 'text-red-600' : 'text-hint')}>{errors[d.id] ?? (files[d.id] ? `${files[d.id]!.name} · ${formatFileSize(files[d.id]!.size)}` : d.hint)}</span>
                      </span>
                      <UploadButton accept={d.id.startsWith('photo') ? 'image/jpeg,image/png' : 'application/pdf,image/jpeg,image/png'} onPick={pick(d.id, d.max)} replace={!!files[d.id]} label={d.name} />
                    </li>
                  ))}
                </ul>
                {uploaded < DOCS.length && <Warn>All {DOCS.length} documents are required before you can proceed to the next step.</Warn>}
              </>
            )}

            {step === 5 && (
              <>
                <Head title="Down Payment" sub={`Pay ${peso(DOWN_PAYMENT)} to reserve your slot, then upload your receipt`} />
                <div className="grid gap-3 sm:grid-cols-2">
                  {(['GCash', 'Bank Transfer'] as const).map((m) => (
                    <button key={m} type="button" aria-pressed={f.payMethod === m} onClick={() => set('payMethod', m)} className={cn('flex items-start gap-3 rounded-[10px] border p-4 text-left', f.payMethod === m ? 'border-link bg-blue-50/50 ring-2 ring-link/15' : 'border-primary/10 hover:border-primary/25')}>
                      <span className={cn('grid size-9 shrink-0 place-items-center rounded-md', m === 'GCash' ? 'bg-[#00b14f]/10 text-[#00b14f]' : 'bg-link/10 text-link')}>{m === 'GCash' ? <Smartphone className="size-4" /> : <Building2 className="size-4" />}</span>
                      <span className="text-xs">
                        <span className="block font-bold text-primary">{m}</span>
                        <span className="block text-muted-foreground">{m === 'GCash' ? `${paymentAccounts.gcash.number} · ${paymentAccounts.gcash.name}` : `${paymentAccounts.bank.bank} · ${paymentAccounts.bank.number}`}</span>
                      </span>
                    </button>
                  ))}
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <F label="Reference Number" required error={errors.payReference}><input value={f.payReference} onChange={(e) => set('payReference', e.target.value)} placeholder={f.payMethod === 'GCash' ? 'GC2026…' : 'Deposit / transfer ref.'} className={cn(input, errors.payReference ? 'border-red-300' : 'border-primary/15')} /></F>
                  <F label="Amount"><input value={peso(DOWN_PAYMENT)} readOnly className={cn(input, 'border-primary/15 bg-chip')} /></F>
                </div>
                <div className="flex items-center gap-3 rounded-[10px] border border-dashed border-primary/20 p-4">
                  <span className="min-w-0 flex-1 text-xs">
                    <span className="block font-semibold text-primary">Receipt screenshot</span>
                    <span className={cn('block truncate', errors.receipt ? 'text-red-600' : 'text-hint')}>{errors.receipt ?? (files.receipt ? `${files.receipt.name} · ${formatFileSize(files.receipt.size)}` : 'JPG or PNG · Max 5 MB')}</span>
                  </span>
                  <UploadButton accept="image/jpeg,image/png" onPick={pick('receipt', 5)} replace={!!files.receipt} label="Receipt screenshot" />
                </div>
              </>
            )}

            {step === 6 && (
              <>
                <Head title="Review & Submit" sub="Check your details before submitting" />
                <dl className="grid gap-x-6 gap-y-3 rounded-[10px] bg-[#f8fafd] p-5 text-xs sm:grid-cols-2">
                  {[
                    ['Program', `${program.name} (${f.yearLevel})`],
                    ['Term', `${f.ay} · ${f.semester}`],
                    ['Applicant Type', f.type],
                    ['Name', fullName],
                    ['Birth Date', f.birthDate],
                    ['Mobile / Email', `${f.mobile} · ${f.email}`],
                    ['Last School', `${f.lastSchool} (${f.strand}, ${f.yearGraduated})`],
                    ['Parent / Guardian', `${f.motherName || f.fatherName || f.guardianName} · ${f.guardianContact}`],
                    ['Documents', `${uploaded} of ${DOCS.length} uploaded`],
                    ['Down Payment', `${peso(DOWN_PAYMENT)} via ${f.payMethod} · ${f.payReference}`],
                  ].map(([k, v]) => <div key={k}><dt className="text-[9px] font-bold tracking-[0.9px] text-hint uppercase">{k}</dt><dd className="font-medium text-primary">{v}</dd></div>)}
                </dl>
                <label className="flex items-start gap-3 text-xs leading-5 text-muted-foreground">
                  <input type="checkbox" checked={f.agree} onChange={(e) => set('agree', e.target.checked)} className="mt-0.5 size-4 accent-primary" />
                  I certify that the information and documents I submitted are true and authentic, and I consent to their processing under the Data Privacy Act of 2012.
                </label>
                {errors.agree && <p className="text-[11px] text-red-600">{errors.agree}</p>}
              </>
            )}
            {errors.docs && step === 4 && <p className="sr-only" role="alert">{errors.docs}</p>}
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-primary/[0.07] bg-[#f8fafd] px-7 py-5">
            <button type="button" disabled={step === 0} onClick={() => { setErrors({}); setStep(step - 1); }} className="flex items-center gap-2 rounded-[10px] border border-primary/10 px-5 py-2.5 text-sm font-semibold text-muted-foreground hover:bg-white disabled:opacity-40">
              <ArrowLeft className="size-3.5" /> Back
            </button>
            <span className="text-xs text-hint">Step {step + 1} of {STEPS.length}</span>
            <button type="button" onClick={next} disabled={(step === 4 && uploaded < DOCS.length) || (step === 6 && !f.agree)} className="flex items-center gap-2 rounded-[10px] bg-primary px-6 py-2.5 text-sm font-bold text-white hover:bg-navy-900 disabled:bg-hint">
              {step === STEPS.length - 1 ? 'Submit Application' : 'Next'} <ArrowRight className="size-3.5" />
            </button>
          </div>
        </section>
      </div>
    </>
  );
}

function Head({ title, sub, right }: { title: string; sub: string; right?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <h2 className="font-display text-base font-bold text-primary">{title}</h2>
        <p className="text-xs text-hint">{sub}</p>
      </div>
      {right}
    </div>
  );
}

const Note = ({ children }: { children: ReactNode }) => (
  <p className="flex gap-3 rounded-[10px] border border-primary/[0.06] bg-[#f8fafd] p-4 text-xs leading-5 text-muted-foreground"><Info className="mt-0.5 size-3.5 shrink-0" />{children}</p>
);
const Warn = ({ children }: { children: ReactNode }) => (
  <p className="flex gap-3 rounded-[10px] border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800"><Info className="mt-0.5 size-3.5 shrink-0" />{children}</p>
);

function UploadButton({ accept, onPick, replace, label }: { accept: string; onPick: (f: File | undefined) => void; replace: boolean; label: string }) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <>
      <input ref={ref} type="file" accept={accept} className="hidden" onChange={(e) => { onPick(e.target.files?.[0]); e.target.value = ''; }} aria-label={`Upload ${label}`} />
      <button type="button" onClick={() => ref.current?.click()} className={cn('flex shrink-0 items-center gap-1.5 rounded-md border px-3 py-1.5 text-[11px] font-semibold', replace ? 'border-primary/10 text-muted-foreground hover:bg-chip' : 'border-blue-200 bg-blue-50 text-link hover:bg-blue-100')}>
        {replace ? <RefreshCw className="size-3" /> : <Upload className="size-3" />} {replace ? 'Replace' : 'Upload'}
      </button>
    </>
  );
}
