import { useState, type FormEvent, type ReactNode } from 'react';
import { AlertTriangle, ArrowRight, BookOpen, CheckCircle2, ChevronDown, CircleCheck, Clock, CreditCard, FileUp, FlaskConical, Info, Lock, Mail, Phone, Printer, Search, UserCheck, UserRound } from 'lucide-react';
import { ApplyCrumbs } from '../../components/layouts/ApplyLayout';
import { LOGO_SRC } from '../../components/ui/Brand';
import { institution } from '../../data/mockData';
import { bareNumber, DOWN_PAYMENT, admissionRequirements, enrollmentSteps } from '../../data/siteData';
import type { Applicant, ApplicantStatus, FeeItem } from '../../data/staffData';
import { usePrograms } from '../../hooks/useData';
import { useStaffList } from '../../hooks/useStaff';
import { cn, peso } from '../../lib/format';
import { Link, navigate, useLocation } from '../../lib/router';
import type { Course, CurriculumTerm, Program, ProgramCode } from '../../types/oasis';

/* ───────── shared helpers ───────── */

const termLabel = (t: CurriculumTerm) => `${t.yearLevel === 1 ? '1st' : '2nd'} Year — ${t.semester}`;
const termUnits = (t: CurriculumTerm) => t.courses.reduce((s, c) => s + c.units, 0);
const programUnits = (p: Program) => p.curriculum.reduce((s, t) => s + termUnits(t), 0);

/** Semester assessment for a set of courses using the live fee table (Admin → Fee Configuration). */
export function termAssessment(fees: FeeItem[], program: ProgramCode, courses: Course[]) {
  const active = fees.filter((f) => f.active && (f.program === 'All' || f.program === program));
  const units = courses.reduce((s, c) => s + c.units, 0);
  const rate = active.find((f) => f.perUnit)?.amount ?? 0;
  const tuition = rate * units;
  const lab = courses.some((c) => c.labHours > 0) ? active.filter((f) => f.type === 'Lab').reduce((s, f) => s + f.amount, 0) : 0;
  const fixedFees = active.filter((f) => !f.perUnit && f.type !== 'Lab');
  const fixed = fixedFees.reduce((s, f) => s + f.amount, 0);
  const misc = fixedFees.find((f) => f.name === 'Miscellaneous Fee')?.amount ?? 0;
  return { units, rate, tuition, lab, fixed, fixedFees, misc, others: fixed - misc, total: tuition + lab + fixed };
}

function DarkHero({ program, tab }: { program: Program; tab: string }) {
  const tabs = [
    { id: 'curriculum', label: 'Curriculum', icon: BookOpen },
    { id: 'fees', label: 'Fees & Payment', icon: CreditCard },
    { id: 'courses', label: 'Course Selection', icon: CircleCheck },
  ];
  return (
    <section className="relative overflow-hidden bg-primary">
      <span className="absolute inset-x-0 top-0 h-0.5 bg-accent" />
      <span className="pointer-events-none absolute -top-40 left-1/3 h-[400px] w-[700px] rounded-full bg-link/10 blur-3xl" aria-hidden />
      <div className="relative mx-auto max-w-[1280px] px-4 pt-8 sm:px-6">
        <nav className="flex flex-wrap items-center gap-2 text-xs" aria-label="Breadcrumb">
          <Link to="/" className="text-white/40 hover:text-white/80">OASIS</Link>
          <span className="text-white/30">›</span>
          <Link to="/apply" className="text-white/40 hover:text-white/80">Apply for Admission</Link>
          <span className="text-white/30">›</span>
          <span className="text-white/80">{program.name}</span>
        </nav>
        <div className="flex flex-wrap items-end justify-between gap-6 py-6">
          <div className="max-w-[640px]">
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full bg-accent/20 px-2.5 py-1 text-[10px] font-bold tracking-[1px] text-accent uppercase">Associate Degree</span>
              <span className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-bold text-white/70 uppercase">{program.duration.split(' ·')[0]}</span>
              <span className="rounded-full bg-[#00bc7d]/20 px-2.5 py-1 text-[10px] font-bold text-[#00d492] uppercase">Open for Enrollment</span>
            </div>
            <h1 className="pt-3 font-display text-4xl leading-[1.15] font-light text-white">{program.name}</h1>
            <p className="pt-2 text-sm leading-6 text-white/50">{program.shortDescription}</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] tracking-[1px] text-white/40 uppercase">Total Units</p>
            <p className="font-display text-4xl font-bold text-white">{programUnits(program)}</p>
            <p className="text-[10px] text-white/30">CAAP-Accredited · TESDA Recognized · CHED-Approved</p>
          </div>
        </div>
        <div className="flex gap-1 overflow-x-auto border-t border-white/10" role="tablist">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => navigate(`/apply/program/${program.code}?tab=${t.id}`)}
              className={cn('-mb-px flex items-center gap-2 border-b-2 px-5 py-3.5 text-sm font-medium whitespace-nowrap', tab === t.id ? 'border-accent text-white' : 'border-transparent text-white/50 hover:text-white/80')}
            >
              <t.icon className="size-3.5" /> {t.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────── Admission process (landing) ───────── */

const REQUIREMENTS: Record<'New Student' | 'Transferee' | 'Re-enrollee', string[]> = {
  'New Student': admissionRequirements.map((r) => r.name),
  Transferee: ['Transcript of Records / Certified True Copy of Grades', 'Honorable Dismissal / Transfer Credentials', 'Certificate of Good Moral Character', 'Original Birth Certificate (PSA)', '2 pieces 2×2 ID Photo'],
  'Re-enrollee': ['Previous Certificate of Registration (COR)', 'Clearance from the Registrar and Accounting', 'Updated Medical Certificate', '2 pieces 2×2 ID Photo'],
};

export function AdmissionProcessPage() {
  const { programs } = usePrograms();
  const [type, setType] = useState<keyof typeof REQUIREMENTS>('New Student');

  return (
    <>
      <section className="relative overflow-hidden bg-primary pb-40">
        <span className="absolute inset-x-0 top-0 h-0.5 bg-accent" />
        <span className="pointer-events-none absolute top-24 left-1/2 h-[400px] w-[700px] -translate-x-1/2 rounded-full bg-link/15 blur-3xl" aria-hidden />
        <div className="relative mx-auto max-w-[768px] px-6 pt-6 text-center">
          <Link to="/" className="flex w-fit items-center gap-1.5 text-sm text-white/50 hover:text-white/80">← Home</Link>
          <img src={LOGO_SRC} alt="" className="mx-auto mt-6 size-16 rounded-full border-2 border-white/20 bg-white object-contain p-0.5" />
          <h1 className="pt-4 font-display text-5xl font-light text-white">Admission</h1>
          <p className="pt-2 text-sm text-white/50">{institution.name} — New Student Enrollment</p>
        </div>
      </section>

      <div className="relative mx-auto -mt-32 max-w-[768px] space-y-6 px-4 pb-14 sm:px-6">
        <div className="rounded-[10px] bg-white p-8 shadow-xl">
          <p className="text-[10px] font-bold tracking-[1.5px] text-primary uppercase">How to Apply</p>
          <ol className="grid gap-6 pt-6 sm:grid-cols-4">
            {enrollmentSteps.slice(0, 4).map((s, i) => (
              <li key={s.title} className="flex flex-col items-center text-center">
                <span className="grid size-10 place-items-center rounded-full bg-primary font-display text-base font-bold text-white">{i + 1}</span>
                <p className="pt-3 text-xs font-bold text-primary">{s.title}</p>
                <p className="pt-1 text-[11px] leading-4 text-hint">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>

        <p className="flex gap-3 rounded-[10px] border border-blue-100 bg-blue-50 px-4 py-3 text-xs leading-5 text-muted-foreground">
          <Info className="mt-0.5 size-3.5 shrink-0 text-link" />
          <span><strong className="text-primary">Important:</strong> Official student accounts are <strong className="text-primary">only created after</strong> all enrollment requirements have been completed and verified by the Registrar’s Office.</span>
        </p>

        <section className="rounded-[10px] border border-primary/5 bg-white p-8 shadow-lg">
          <p className="text-[10px] font-bold tracking-[1.5px] text-primary uppercase">Admission Requirements</p>
          <div className="mt-4 flex border-b border-primary/10" role="tablist">
            {(Object.keys(REQUIREMENTS) as (keyof typeof REQUIREMENTS)[]).map((t) => (
              <button key={t} type="button" role="tab" aria-selected={type === t} onClick={() => setType(t)} className={cn('-mb-px border-b-2 px-5 py-3 text-sm', type === t ? 'border-primary font-semibold text-primary' : 'border-transparent font-medium text-muted-foreground hover:text-primary')}>
                {t}
              </button>
            ))}
          </div>
          <ul className="space-y-3.5 pt-6">
            {REQUIREMENTS[type].map((r) => (
              <li key={r} className="flex items-start gap-3 text-sm text-link"><CheckCircle2 className="mt-0.5 size-4 shrink-0" /> {r}</li>
            ))}
            <li className="flex items-start gap-3 text-sm text-accent"><Clock className="mt-0.5 size-4 shrink-0" /> Upon enrollment, minimum payment of {peso(DOWN_PAYMENT).replace('.00', '')} to the Finance Office</li>
          </ul>
        </section>

        <section>
          <p className="text-[10px] font-bold tracking-[1.5px] text-primary uppercase">Available Programs</p>
          <p className="text-xs text-muted-foreground">{programs.length} programs open for enrollment</p>
          <div className="space-y-3 pt-4">
            {programs.map((p) => (
              <Link key={p.code} to={`/apply/program/${p.code}`} className="flex items-start gap-4 rounded-[10px] border border-primary/10 bg-white p-5 transition-shadow hover:shadow-md">
                <span className="grid size-11 shrink-0 place-items-center rounded-[10px] bg-primary text-[10px] font-bold text-accent">{p.code}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-primary">{p.name}</span>
                  <span className="block text-[11px] text-muted-foreground">Associate Degree · {p.duration.split(' ·')[0].replace(' Years', '-Year')} Program</span>
                  <span className="line-clamp-2 block pt-1 text-xs leading-5 text-muted-foreground">{p.shortDescription}</span>
                  <span className="block pt-1 text-[10px] font-semibold"><span className="text-accent">Limited slots available</span> <span className="text-link">· View curriculum & fees →</span></span>
                </span>
                <span className="flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700"><span className="size-1.5 rounded-full bg-[#00bc7d]" /> Open</span>
              </Link>
            ))}
          </div>
        </section>

        <p className="flex items-center gap-3 rounded-[10px] border border-amber-200 bg-amber-50 px-5 py-4 text-sm font-semibold text-amber-900">
          <AlertTriangle className="size-4 shrink-0 text-amber-600" />
          Slots are limited — submit your application and the {peso(DOWN_PAYMENT).replace('.00', '')} down payment early to reserve your seat.
        </p>

        <div className="flex flex-wrap items-center justify-between gap-5 rounded-2xl bg-primary px-8 py-6">
          <div>
            <p className="text-[10px] font-bold tracking-[1.5px] text-accent uppercase">Already Applied?</p>
            <p className="font-display text-base font-semibold text-white">Track Your Application Status</p>
            <p className="text-xs text-white/55">Use the reference number you received after submitting your application.</p>
          </div>
          <button type="button" onClick={() => navigate('/apply/track')} className="flex items-center gap-2 rounded-[10px] bg-accent px-6 py-3 text-sm font-bold text-primary hover:bg-gold-300">
            <Search className="size-3.5" /> Track Application
          </button>
        </div>

        <section>
          <p className="pb-3 text-[10px] font-bold tracking-[1.5px] text-primary uppercase">Contact the Registrar</p>
          <div className="grid gap-4 rounded-[10px] border border-primary/10 bg-white p-6 sm:grid-cols-3">
            <ContactItem icon={Mail} label="Email" value={<a href={`mailto:${institution.email}`} className="text-link hover:underline">{institution.email}</a>} />
            <ContactItem icon={UserRound} label="Contact Person" value="Registrar’s Office" />
            <ContactItem icon={Phone} label="Phone" value={<a href={`tel:${bareNumber(institution.phone).replace(/\D/g, '')}`} className="text-link hover:underline">{bareNumber(institution.phone)}</a>} />
          </div>
        </section>
      </div>
    </>
  );
}

function ContactItem({ icon: Icon, label, value }: { icon: typeof Mail; label: string; value: ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-md bg-chip text-muted-foreground"><Icon className="size-4" /></span>
      <span className="min-w-0">
        <span className="block text-[9px] font-bold tracking-[0.9px] text-muted-foreground uppercase">{label}</span>
        <span className="block text-sm font-semibold break-words text-primary">{value}</span>
      </span>
    </div>
  );
}

/* ───────── Program: curriculum · fees · course selection ───────── */

export function ProgramEnrollPage() {
  const { path, query } = useLocation();
  const { programs } = usePrograms();
  const fees = useStaffList('fees');
  const code = (path.split('/')[3] ?? 'AMT').toUpperCase() as ProgramCode;
  const program = programs.find((p) => p.code === code) ?? programs[0];
  const tab = ['curriculum', 'fees', 'courses'].includes(query.get('tab') ?? '') ? (query.get('tab') as string) : 'curriculum';

  return (
    <>
      <DarkHero program={program} tab={tab} />
      <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6">
        {tab === 'curriculum' && <CurriculumTab program={program} />}
        {tab === 'fees' && <FeesTab program={program} fees={fees} />}
        {tab === 'courses' && <CourseSelectionTab program={program} fees={fees} />}
      </div>
    </>
  );
}

function CurriculumTab({ program }: { program: Program }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="space-y-3">
      {program.curriculum.map((t, i) => (
        <div key={termLabel(t)} className="overflow-hidden rounded-2xl border border-primary/[0.08] bg-white">
          <button type="button" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i} className="flex w-full items-center justify-between gap-3 px-6 py-4 text-left hover:bg-slate-50/60">
            <span className="flex items-center gap-3">
              <span className="grid size-8 place-items-center rounded-[10px] bg-chip text-xs font-bold text-muted-foreground">{t.yearLevel}.{t.semester === '2nd Semester' ? 2 : t.semester === 'Summer' ? 3 : 1}</span>
              <span>
                <span className="block text-sm font-semibold text-primary">{termLabel(t)}</span>
                <span className="block text-[10px] font-medium text-hint">{t.courses.length} subjects · {termUnits(t)} units</span>
              </span>
            </span>
            <ChevronDown className={cn('size-4 text-hint transition-transform', open === i && 'rotate-180')} />
          </button>
          {open === i && (
            <div className="animate-fade-in overflow-x-auto border-t border-primary/[0.06]">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="bg-[#f8fafd] text-[10px] font-bold tracking-[0.5px] text-hint uppercase">
                    <th className="py-2.5 pl-6">Code</th><th className="px-3">Descriptive Title</th><th className="px-3 text-center">Lec</th><th className="px-3 text-center">Lab</th><th className="px-3 text-center">Units</th><th className="pr-6">Pre-req</th>
                  </tr>
                </thead>
                <tbody>
                  {t.courses.map((c) => (
                    <tr key={c.code} className="border-t border-primary/5">
                      <td className="py-2.5 pl-6 font-mono text-xs font-bold text-link">{c.code}</td>
                      <td className="px-3 text-primary">{c.title}</td>
                      <td className="px-3 text-center text-muted-foreground">{c.lectureHours}</td>
                      <td className="px-3 text-center text-muted-foreground">{c.labHours}</td>
                      <td className="px-3 text-center font-bold text-primary">{c.units}</td>
                      <td className="pr-6 text-xs text-hint">{c.prerequisites.join(', ') || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function FeesTab({ program, fees }: { program: Program; fees: FeeItem[] }) {
  const first = termAssessment(fees, program.code, program.curriculum[0].courses);
  const labFee = fees.filter((f) => f.active && f.type === 'Lab' && (f.program === 'All' || f.program === program.code)).reduce((s, f) => s + f.amount, 0);
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <FeeTile label="Tuition Rate" value={peso(first.rate)} hint="per unit" cls="bg-primary" />
        <FeeTile label="Laboratory Fee" value={peso(labFee)} hint="per semester (if lab subjects enrolled)" cls="bg-teal-600" />
        <FeeTile label="Miscellaneous & Others" value={peso(first.fixed)} hint="per semester (fixed)" cls="bg-link" />
      </div>
      <section className="overflow-hidden rounded-2xl border border-primary/[0.08] bg-white">
        <h2 className="border-b border-primary/[0.06] px-6 py-4 text-sm font-bold text-primary">Miscellaneous &amp; Other Fees Breakdown</h2>
        <ul>
          {first.fixedFees.map((f) => (
            <li key={f.id} className="flex justify-between border-b border-primary/[0.04] px-6 py-3 text-sm"><span className="text-muted-foreground">{f.name}</span><span className="font-bold text-primary">{peso(f.amount)}</span></li>
          ))}
          <li className="flex justify-between bg-[#f8fafd] px-6 py-3 text-sm font-bold text-primary"><span>Total Fixed Fees</span><span>{peso(first.fixed)}</span></li>
        </ul>
      </section>
      <section className="overflow-hidden rounded-2xl border border-primary/[0.08] bg-white">
        <h2 className="flex items-center gap-2 border-b border-primary/[0.06] px-6 py-4 text-sm font-bold text-primary">Estimated Fees per Semester <span className="text-[10px] font-medium text-hint">· Approximate only</span></h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="bg-[#f8fafd] text-[10px] font-bold tracking-[0.5px] text-hint uppercase">
                <th className="py-2.5 pl-6">Term</th><th className="px-3 text-center">Units</th><th className="px-3">Tuition</th><th className="px-3">Laboratory</th><th className="px-3">Fixed Fees</th><th className="pr-6">Estimated Total</th>
              </tr>
            </thead>
            <tbody>
              {program.curriculum.map((t) => {
                const a = termAssessment(fees, program.code, t.courses);
                return (
                  <tr key={termLabel(t)} className="border-t border-primary/5">
                    <td className="py-3 pl-6 text-xs font-semibold text-primary">{termLabel(t)}</td>
                    <td className="px-3 text-center font-bold text-primary">{a.units}</td>
                    <td className="px-3 text-link">{peso(a.tuition)}</td>
                    <td className="px-3 text-teal-700">{a.lab ? peso(a.lab) : '—'}</td>
                    <td className="px-3 text-link">{peso(a.fixed)}</td>
                    <td className="pr-6 font-bold text-primary">{peso(a.total)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="border-t border-primary/[0.06] px-6 py-3 text-[10px] text-hint">Fees are subject to change. Final assessment is issued upon enrollment at the Registrar’s Office. Payment may be made in full or in installments as approved by the Accounting Office.</p>
      </section>
    </div>
  );
}

function FeeTile({ label, value, hint, cls }: { label: string; value: string; hint: string; cls: string }) {
  return (
    <div className={cn('rounded-2xl px-6 py-5 text-white', cls)}>
      <p className="text-[10px] font-bold tracking-[1px] text-white/60 uppercase">{label}</p>
      <p className="pt-1 font-display text-3xl font-bold">{value}</p>
      <p className="text-xs text-white/60">{hint}</p>
    </div>
  );
}

function CourseSelectionTab({ program, fees }: { program: Program; fees: FeeItem[] }) {
  const [termIdx, setTermIdx] = useState(0);
  const term = program.curriculum[termIdx];
  const a = termAssessment(fees, program.code, term.courses);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="min-w-0 space-y-4">
        <div className="flex gap-1 overflow-x-auto rounded-2xl border border-primary/[0.08] bg-white p-1.5" role="tablist">
          {program.curriculum.map((t, i) => (
            <button key={termLabel(t)} type="button" role="tab" aria-selected={termIdx === i} onClick={() => setTermIdx(i)} className={cn('flex-1 rounded-[10px] px-4 py-2.5 text-xs font-semibold whitespace-nowrap', termIdx === i ? 'bg-primary text-white' : 'text-muted-foreground hover:bg-chip')}>
              {termLabel(t)}
            </button>
          ))}
        </div>
        <section className="overflow-hidden rounded-2xl border border-primary/[0.08] bg-white">
          <div className="flex items-center justify-between gap-3 border-b border-primary/[0.06] px-6 py-4">
            <div>
              <h2 className="text-sm font-semibold text-primary">Select Courses</h2>
              <p className="text-[10px] text-hint">Required courses are pre-selected and cannot be removed</p>
            </div>
            <span className="rounded-full bg-chip px-3 py-1 text-[10px] font-bold text-primary">{term.courses.length}/{term.courses.length} selected</span>
          </div>
          <ul>
            {term.courses.map((c) => (
              <li key={c.code} className="flex items-center gap-4 border-b border-primary/[0.04] px-6 py-3.5 last:border-0">
                <CheckCircle2 className="size-[18px] shrink-0 text-link" aria-label="Required — selected" />
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] font-bold text-link">{c.code}</span>
                    <span className="rounded bg-chip px-1.5 py-0.5 text-[9px] font-bold text-muted-foreground uppercase">Required</span>
                    {c.labHours > 0 && <span className="flex items-center gap-0.5 rounded bg-teal-50 px-1.5 py-0.5 text-[9px] font-semibold text-teal-700"><FlaskConical className="size-2" /> Lab</span>}
                  </span>
                  <span className="block text-sm font-medium text-primary">{c.title}</span>
                </span>
                <span className="text-center"><span className="block text-sm font-bold text-primary">{c.units}</span><span className="block text-[9px] font-medium text-hint">units</span></span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <aside id="print-area" className="self-start overflow-hidden rounded-2xl border border-primary/[0.08] bg-white lg:sticky lg:top-4">
        <div className="bg-primary px-5 py-4">
          <p className="flex items-center gap-2.5"><img src={LOGO_SRC} alt="" className="size-6 rounded-full bg-white object-contain" /><span><span className="block text-[10px] font-bold text-white">Orson Aerospace College</span><span className="block text-[8px] text-white/40">and Technology Inc.</span></span></p>
          <p className="pt-2 text-[10px] font-bold tracking-[1px] text-accent uppercase">Statement of Account</p>
          <p className="text-[10px] text-white/60">{program.code} · {termLabel(term)}</p>
        </div>
        <div className="border-b border-primary/[0.06] px-5 py-3">
          <p className="pb-1.5 text-[9px] font-bold tracking-[0.9px] text-hint uppercase">Enrolled Subjects</p>
          <ul className="space-y-1">
            {term.courses.map((c) => <li key={c.code} className="flex justify-between gap-2 text-[10px]"><span className="min-w-0 truncate"><b className="font-mono text-link">{c.code}</b> <span className="text-primary">{c.title}</span></span><b className="shrink-0 text-primary">{c.units} u</b></li>)}
          </ul>
          <p className="mt-2 flex justify-between border-t border-primary/[0.06] pt-2 text-[10px] font-bold text-muted-foreground uppercase">Total Units <span className="text-sm text-primary">{a.units}</span></p>
        </div>
        <div className="space-y-2 border-b border-primary/[0.06] px-5 py-3 text-xs">
          <p className="text-[9px] font-bold tracking-[0.9px] text-hint uppercase">Fee Assessment</p>
          <SoaLine label="Tuition Fee" hint={`${a.units} units × ${peso(a.rate).replace('.00', '')}`} value={a.tuition} />
          <SoaLine label="Miscellaneous" value={a.misc} />
          {a.lab > 0 && <SoaLine label="Laboratory" hint="Lab subjects enrolled" value={a.lab} />}
          <SoaLine label="Others" hint="Reg., library, insurance" value={a.others} />
        </div>
        <div className="space-y-1 px-5 py-3 text-xs">
          <p className="flex justify-between font-bold text-primary">TOTAL SEM <span>{peso(a.total)}</span></p>
          <p className="flex justify-between text-hint">Less (Scholarship / Deduction) <span>—</span></p>
          <p className="flex justify-between border-t border-primary/[0.06] pt-2 font-bold text-primary">BALANCE <span className="font-display text-lg">{peso(a.total)}</span></p>
        </div>
        <div className="no-print space-y-2 px-5 pb-5">
          <button type="button" onClick={() => navigate(`/apply/form?program=${program.code}&term=${termIdx}`)} className="flex w-full items-center justify-center gap-2 rounded-[10px] bg-accent py-3 text-sm font-bold text-primary hover:bg-gold-300">Proceed to Apply <ArrowRight className="size-3.5" /></button>
          <button type="button" onClick={() => window.print()} className="flex w-full items-center justify-center gap-2 rounded-[10px] border border-primary/10 py-2.5 text-xs font-semibold text-muted-foreground hover:bg-chip"><Printer className="size-3.5" /> Print SOA Preview</button>
        </div>
      </aside>
    </div>
  );
}

function SoaLine({ label, hint, value }: { label: string; hint?: string; value: number }) {
  return (
    <p className="flex items-start justify-between gap-2">
      <span><span className="block text-primary">{label}</span>{hint && <span className="block text-[9px] text-hint">{hint}</span>}</span>
      <span className="font-bold text-primary">{peso(value)}</span>
    </p>
  );
}

/* ───────── Application received ───────── */

export function ApplicationReceivedPage() {
  const { query } = useLocation();
  const applicants = useStaffList('applicants');
  const { programs } = usePrograms();
  const app = applicants.find((a) => a.id === query.get('ref'));
  if (!app) return <TrackApplicationPage />;
  const program = programs.find((p) => p.code === app.program);

  return (
    <div className="px-4 py-14">
      <div className="mx-auto max-w-[512px] overflow-hidden rounded-3xl border border-primary/[0.08] bg-white shadow-xl">
        <div className="bg-[#00bc7d] px-8 py-8 text-center">
          <span className="mx-auto grid size-20 place-items-center rounded-full bg-white/20 text-white"><CheckCircle2 className="size-10" /></span>
          <h1 className="pt-4 font-display text-2xl font-semibold text-white">Application Received!</h1>
          <p className="pt-1 text-sm text-white/80">Thank you, {app.name.split(' ')[0]}. Your application has been submitted to the Registrar’s Office.</p>
        </div>
        <div className="space-y-5 px-8 py-6">
          <div className="rounded-[10px] border border-primary/[0.07] bg-[#f8fafd] p-4 text-center">
            <p className="text-[10px] font-bold tracking-[1px] text-hint uppercase">Reference Number</p>
            <p className="font-display text-2xl font-bold text-primary">{app.id}</p>
            <p className="text-[10px] text-hint">Save this number to track your application</p>
          </div>
          <dl className="space-y-2 text-xs">
            {[
              ['Applicant', app.name],
              ['Program', program?.name ?? app.program],
              ['Academic Year', '2026–2027 · 1st Semester'],
              ['Downpayment', `${peso(app.payment)} (screenshot submitted)`],
            ].map(([k, v]) => <div key={k} className="flex justify-between gap-4"><dt className="text-hint">{k}</dt><dd className="text-right font-medium text-primary">{v}</dd></div>)}
          </dl>
          <div className="border-t border-primary/[0.06] pt-4">
            <p className="text-[10px] font-bold tracking-[1px] text-hint uppercase">What Happens Next</p>
            <ol className="space-y-3 pt-3">
              {['The Registrar’s Office verifies your documents (1–2 business days).', `Accounting confirms your ${peso(DOWN_PAYMENT).replace('.00', '')} down payment.`, 'Once approved, your OASIS student account is emailed to you.'].map((t, i) => (
                <li key={t} className="flex items-start gap-3 text-[11px] text-muted-foreground"><span className="grid size-5 shrink-0 place-items-center rounded-full border border-hairline bg-chip text-[9px] font-bold text-hint">{i + 1}</span>{t}</li>
              ))}
            </ol>
          </div>
          <p className="rounded-md border border-blue-100 bg-blue-50 px-4 py-3 text-xs text-muted-foreground">A confirmation email has been sent to <strong className="text-primary">{app.email}</strong>.</p>
          <button type="button" onClick={() => navigate(`/apply/track?ref=${app.id}`)} className="flex w-full items-center justify-center gap-2 rounded-[10px] bg-primary py-3 text-sm font-bold text-white hover:bg-navy-900"><Search className="size-3.5" /> Track My Application</button>
          <button type="button" onClick={() => navigate('/')} className="w-full rounded-[10px] border border-primary/10 py-3 text-sm text-muted-foreground hover:bg-chip">Return to OASIS Home</button>
        </div>
      </div>
    </div>
  );
}

/* ───────── Status tracker ───────── */

const STAGES: { status: ApplicantStatus; label: string }[] = [
  { status: 'Pending', label: 'Submitted' },
  { status: 'Under Review', label: 'Under Review' },
  { status: 'Approved', label: 'Decision' },
];

export function TrackApplicationPage() {
  const { query } = useLocation();
  const applicants = useStaffList('applicants');
  const [ref, setRef] = useState(query.get('ref') ?? '');
  const [searched, setSearched] = useState<string | null>(query.get('ref'));
  const found: Applicant | undefined = searched ? applicants.find((a) => a.id.toLowerCase() === searched.trim().toLowerCase()) : undefined;

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSearched(ref.trim());
  };
  const stageIdx = found ? (found.status === 'Pending' ? 0 : found.status === 'Under Review' ? 1 : 2) : -1;

  return (
    <>
      <ApplyCrumbs items={[{ label: 'OASIS', to: '/' }, { label: 'Apply', to: '/apply' }, { label: 'Track Application' }]} />
      <div className="mx-auto max-w-[768px] space-y-6 px-4 py-10 sm:px-6">
        <div className="text-center">
          <img src={LOGO_SRC} alt="" className="mx-auto size-12 rounded-full bg-white object-contain shadow" />
          <h1 className="pt-3 font-display text-xl font-semibold text-primary">Application Status Tracker</h1>
          <p className="text-sm text-hint">Enter the reference number from your confirmation to see where your application is.</p>
        </div>

        <form onSubmit={onSubmit} className="rounded-2xl border border-primary/[0.08] bg-white p-6 shadow-sm">
          <label htmlFor="ref" className="text-[10px] font-bold tracking-[1px] text-hint uppercase">Reference Number</label>
          <div className="mt-3 flex gap-2">
            <input id="ref" value={ref} onChange={(e) => setRef(e.target.value)} placeholder="e.g. APP-2026-12345" className="h-[46px] min-w-0 flex-1 rounded-[10px] border border-primary/15 px-4 text-sm text-primary placeholder:text-primary/50 focus:border-link focus:ring-3 focus:ring-link/15 focus:outline-none" />
            <button type="submit" disabled={!ref.trim()} className="flex items-center gap-2 rounded-[10px] bg-primary px-5 text-sm font-bold text-white hover:bg-navy-900 disabled:opacity-50"><Search className="size-3.5" /> Track</button>
          </div>
          <p className="pt-2 text-[10px] text-hint">Your reference number was provided after submitting your application (format: APP-YYYY-XXXXX)</p>
          {searched && !found && <p className="mt-3 rounded-md bg-red-50 px-3 py-2 text-xs text-red-700">No application found for “{searched}”. Check the number and try again.</p>}
        </form>

        {found && (
          <section className="animate-fade-in rounded-2xl border border-primary/[0.08] bg-white p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] text-hint">{found.id}</p>
                <h2 className="text-base font-bold text-primary">{found.name}</h2>
                <p className="text-xs text-muted-foreground">{found.program} · {found.type} · submitted {new Date(`${found.date}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
              </div>
              <span className={cn('rounded-full px-3 py-1 text-[10px] font-bold', found.status === 'Approved' ? 'bg-emerald-50 text-emerald-700' : found.status === 'Rejected' ? 'bg-red-50 text-red-700' : found.status === 'Under Review' ? 'bg-blue-50 text-link' : 'bg-amber-50 text-amber-700')}>{found.status}</span>
            </div>
            <ol className="mt-5 grid grid-cols-3 gap-2">
              {STAGES.map((s, i) => {
                const done = i <= stageIdx;
                const rejected = i === 2 && found.status === 'Rejected';
                return (
                  <li key={s.label} className="text-center">
                    <span className={cn('mx-auto grid size-8 place-items-center rounded-full text-white', rejected ? 'bg-red-500' : done ? 'bg-[#00bc7d]' : 'bg-chip text-hint')}>{done ? <CheckCircle2 className="size-4" /> : i + 1}</span>
                    <p className={cn('pt-1.5 text-[10px] font-bold uppercase', done ? 'text-primary' : 'text-hint')}>{i === 2 && stageIdx === 2 ? found.status : s.label}</p>
                  </li>
                );
              })}
            </ol>
            <ul className="mt-5 grid gap-2 text-xs sm:grid-cols-3">
              <Check label="Documents submitted" ok={found.docsSubmitted} />
              <Check label="Documents verified" ok={found.docsVerified} />
              <Check label="Down payment verified" ok={found.paymentVerified} />
            </ul>
            {found.studentId && <p className="mt-4 rounded-md bg-emerald-50 px-3 py-2 text-xs text-emerald-800">Your student number is <strong>{found.studentId}</strong>. Check your email for your OASIS login.</p>}
          </section>
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { icon: FileUp, title: 'Document Review', text: 'The Registrar verifies your uploaded requirements within 1–2 business days.' },
            { icon: Clock, title: 'Payment Confirmation', text: `Accounting confirms your ${peso(DOWN_PAYMENT).replace('.00', '')} down payment from your GCash or bank receipt.` },
            { icon: UserCheck, title: 'Student Account', text: 'Once approved, your student number and OASIS login are emailed to you.' },
          ].map((c) => (
            <div key={c.title} className="rounded-2xl border border-primary/[0.08] bg-white p-5">
              <span className="grid size-9 place-items-center rounded-[10px] bg-chip text-link"><c.icon className="size-4" /></span>
              <p className="pt-3 text-xs font-bold text-primary">{c.title}</p>
              <p className="pt-1 text-[11px] leading-4 text-hint">{c.text}</p>
            </div>
          ))}
        </div>
        <p className="flex items-center justify-center gap-1.5 text-[10px] text-hint"><Lock className="size-3" /> Status details are shown only for a matching reference number.</p>
      </div>
    </>
  );
}

function Check({ label, ok }: { label: string; ok: boolean }) {
  return <li className={cn('flex items-center gap-2 rounded-md px-3 py-2', ok ? 'bg-emerald-50 text-emerald-800' : 'bg-chip text-hint')}>{ok ? <CheckCircle2 className="size-3.5" /> : <Clock className="size-3.5" />}{label}</li>;
}
