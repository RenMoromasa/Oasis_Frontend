import { useState, type ReactNode } from 'react';
import { AlertCircle, CheckCircle2, ChevronDown, CircleCheck, ClipboardCheck, Clock, Eye, FileText, Info, Pencil, UserCheck, UserPlus, Users, XCircle } from 'lucide-react';
import { Avatar, CountTile, FilterButtons, HeroBanner, PageHead, Panel, SearchInput, StaffPage, StaffSelect, StatCard, shortDate } from '../../../components/staff/StaffUI';
import { Button } from '../../../components/ui/Button';
import { Field, Input, Select } from '../../../components/ui/FormField';
import { Modal } from '../../../components/ui/Modal';
import { useOASIS } from '../../../context/OASISContext';
import { assessmentTotal, CURRENT_TERM, DOC_KEYS, DOC_LABELS, STAFF_TODAY_LABEL, type Applicant, type ApplicantStatus, type DocKey, type DocStatus, type EnrollmentState, type StudentRecord } from '../../../data/staffData';
import { useStaffEdit, useStaffList } from '../../../hooks/useStaff';
import { cn, peso } from '../../../lib/format';
import type { ProgramCode } from '../../../types/oasis';

const PROGRAMS = ['all', 'AMT', 'AVT'] as const;
type ProgramFilter = (typeof PROGRAMS)[number];

const applicantTone: Record<ApplicantStatus, string> = {
  Pending: 'border-amber-200 bg-amber-50 text-amber-700',
  'Under Review': 'border-blue-200 bg-blue-50 text-link',
  Approved: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Rejected: 'border-red-200 bg-red-50 text-red-700',
};
const docTone: Record<DocStatus, { cls: string; icon: typeof CheckCircle2 }> = {
  Verified: { cls: 'border-emerald-200 bg-emerald-50 text-emerald-600', icon: CheckCircle2 },
  Submitted: { cls: 'border-blue-200 bg-blue-50 text-link', icon: Clock },
  Pending: { cls: 'border-amber-200 bg-amber-50 text-amber-700', icon: AlertCircle },
  Rejected: { cls: 'border-red-200 bg-red-50 text-red-700', icon: XCircle },
};
const enrollTone: Record<EnrollmentState, string> = {
  Enrolled: 'bg-emerald-50 text-emerald-700',
  'Pending Payment': 'border border-amber-200 bg-amber-50 text-amber-700',
  'Pending Docs': 'bg-red-50 text-red-700',
  'Not Enrolled': 'bg-slate-100 text-slate-500',
};

const Pill = ({ className, children }: { className: string; children: ReactNode }) => <span className={cn('inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[9px] leading-[14px] font-bold whitespace-nowrap', className)}>{children}</span>;
const InfoBox = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="rounded-md bg-[#f8fafd] px-3 py-2">
    <p className="text-[9px] font-bold tracking-[0.9px] text-hint uppercase">{label}</p>
    <p className="text-xs font-medium break-words text-primary">{children}</p>
  </div>
);

/** Balance per student from Accounting's ledger and the live fee table. */
function useBalances() {
  const accounts = useStaffList('studentAccounts');
  const fees = useStaffList('fees');
  return (id: string) => {
    const a = accounts.find((x) => x.id === id);
    return a ? Math.max(assessmentTotal(fees, a.units, a.program) - a.paid, 0) : 0;
  };
}
const docsComplete = (s: StudentRecord) => DOC_KEYS.every((k) => s.docs[k] === 'Verified');

/** Expandable row card used by Applicants and Student Records. */
function ExpandCard({ name, idLabel, sub, badges, open, onToggle, children }: { name: string; idLabel: string; sub: string; badges: ReactNode; open: boolean; onToggle: () => void; children: ReactNode }) {
  return (
    <article className={cn('rounded-[10px] border bg-white', open ? 'border-link/25' : 'border-primary/[0.08]')}>
      <button type="button" onClick={onToggle} aria-expanded={open} className="flex w-full items-center gap-3 p-4 text-left hover:bg-slate-50/60">
        <Avatar name={name} className="size-8" />
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-baseline gap-x-2">
            <span className="text-sm font-bold text-primary">{name}</span>
            <span className="font-mono text-[10px] font-medium text-hint">{idLabel}</span>
          </span>
          <span className="block text-xs font-medium text-muted-foreground">{sub}</span>
        </span>
        <span className="flex flex-wrap justify-end gap-1.5">{badges}</span>
        <ChevronDown className={cn('size-3.5 shrink-0 text-hint transition-transform', open && 'rotate-180')} />
      </button>
      {open && <div className="animate-fade-in space-y-4 border-t border-primary/[0.06] p-4">{children}</div>}
    </article>
  );
}

/* ───────── Dashboard ───────── */

export function RegistrarDashboard() {
  const applicants = useStaffList('applicants');
  const students = useStaffList('students');
  const pending = applicants.filter((a) => a.status === 'Pending' || a.status === 'Under Review');
  const approved = applicants.filter((a) => a.status === 'Approved');
  const incomplete = students.filter((s) => !docsComplete(s));
  const activity = [
    { icon: CircleCheck, cls: 'text-emerald-600', text: 'Applicant APP-2026-11236 approved', at: '8:03 AM' },
    { icon: FileText, cls: 'text-link', text: 'Student record OACTI-2024-0042 updated', at: '11:05 AM' },
    { icon: ClipboardCheck, cls: 'text-purple-600', text: 'Mark Flores enrollment processed', at: '10:45 AM' },
    { icon: UserPlus, cls: 'text-amber-600', text: `${applicants.filter((a) => a.status === 'Pending').length} new applicants submitted (pending review)`, at: '9:22 AM' },
  ];

  return (
    <StaffPage>
      <HeroBanner title="Registrar Dashboard" subtitle={`${STAFF_TODAY_LABEL} · ${CURRENT_TERM}`} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard size="sm" icon={Users} tone="navy" value={students.filter((s) => s.status === 'Active').length} label="Enrolled Students" hint="Active enrollment" />
        <StatCard size="sm" icon={FileText} tone="amber" value={pending.length} label="Pending Applicants" hint="Needs review/approval" />
        <StatCard size="sm" icon={UserCheck} tone="emerald" value={approved.length} label="Approved This Cycle" hint="Ready for enrollment" />
        <StatCard size="sm" icon={AlertCircle} tone="red" value={incomplete.length} label="Incomplete Requirements" hint="Students with pending docs" />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel flush title="Recent Applicants" className="overflow-hidden">
          <ul>
            {applicants.slice(0, 5).map((a) => (
              <li key={a.id} className="flex items-center gap-3 border-b border-primary/[0.04] px-5 py-3 last:border-0">
                <Avatar name={a.name} />
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-semibold text-primary">{a.name}</span>
                  <span className="block text-[10px] text-hint">{a.program} · {a.type}</span>
                </span>
                <Pill className={cn('lowercase', applicantTone[a.status])}>{a.status}</Pill>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Today’s Activity">
          <ul className="space-y-3">
            {activity.map((a) => (
              <li key={a.text} className="flex gap-2.5">
                <a.icon className={cn('mt-0.5 size-[13px] shrink-0', a.cls)} />
                <span><span className="block text-xs text-primary">{a.text}</span><span className="block text-[10px] text-hint">{a.at}</span></span>
              </li>
            ))}
          </ul>
          <div className="mt-4 border-t border-primary/[0.06] pt-4">
            <p className="text-[10px] font-bold tracking-[0.9px] text-hint uppercase">Enrollment Snapshot</p>
            <div className="grid grid-cols-3 gap-3 pt-2">
              <CountTile value={412} label="Total" tone="navy" className="bg-[#f8fafd] text-center" />
              <CountTile value={248} label="BSAMT" tone="blue" className="text-center" />
              <CountTile value={164} label="BSAVT" tone="amber" className="text-center" />
            </div>
          </div>
        </Panel>
      </div>
    </StaffPage>
  );
}

/* ───────── Applicants ───────── */

const APPLICANT_STATUSES: (ApplicantStatus | 'All statuses')[] = ['All statuses', 'Pending', 'Under Review', 'Approved', 'Rejected'];

export function ApplicantsPage() {
  const { pushToast } = useOASIS();
  const applicants = useStaffList('applicants');
  const students = useStaffList('students');
  const appEdit = useStaffEdit('applicants');
  const studentEdit = useStaffEdit('students');
  const [query, setQuery] = useState('');
  const [program, setProgram] = useState<ProgramFilter>('all');
  const [status, setStatus] = useState<(typeof APPLICANT_STATUSES)[number]>('All statuses');
  const [openId, setOpenId] = useState<string | null>(applicants[0]?.id ?? null);
  const [notes, setNotes] = useState<Record<string, string>>({});

  const q = query.trim().toLowerCase();
  const list = applicants.filter((a) => (program === 'all' || a.program === program) && (status === 'All statuses' || a.status === status) && (!q || `${a.name} ${a.id} ${a.email}`.toLowerCase().includes(q)));
  const count = (s: ApplicantStatus) => applicants.filter((a) => a.status === s).length;

  const approve = (a: Applicant) => {
    const seq = 101 + students.filter((s) => s.id.startsWith('OACTI-2026')).length + applicants.filter((x) => x.studentId).length;
    const studentId = `OACTI-2026-${String(seq).padStart(4, '0')}`;
    appEdit.update(a.id, { status: 'Approved', studentId, docsVerified: true }, `${a.name} approved`);
    studentEdit.add({
      id: studentId, name: a.name, program: a.program, year: '1st Year', section: `${a.program}-1A`, email: `${studentId}@oasis.edu.ph`, mobile: a.mobile, enrolledSince: '2026-08-03', gwa: null, address: '—', status: 'Active', enrollment: 'Pending Payment', subjects: null,
      docs: { reportCard: 'Verified', goodMoral: 'Verified', birthCert: 'Verified', medical: 'Submitted', idPhoto: 'Verified', enrollForm: 'Pending' },
    });
    pushToast({ tone: 'info', title: 'Student account created', message: `${studentId} · portal login sent to ${a.email}` });
  };
  const saveNotes = (a: Applicant) => {
    const text = (notes[a.id] ?? '').trim();
    if (!text) return;
    appEdit.update(a.id, { notes: text }, 'Notes saved');
    setNotes((n) => ({ ...n, [a.id]: '' }));
  };

  return (
    <StaffPage>
      <PageHead title="Applicants" subtitle="Admission verification, approval, and student account creation" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <CountTile value={count('Pending')} label="Pending" tone="amber" />
        <CountTile value={count('Under Review')} label="Under Review" tone="blue" />
        <CountTile value={count('Approved')} label="Approved" tone="emerald" />
        <CountTile value={count('Rejected')} label="Rejected" tone="red" />
      </div>
      <div className="flex flex-wrap gap-2">
        <SearchInput value={query} onChange={setQuery} placeholder="Search applicants…" />
        <FilterButtons options={PROGRAMS} value={program} onChange={setProgram} label="Filter by program" />
        <StaffSelect aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className="w-36">
          {APPLICANT_STATUSES.map((s) => <option key={s}>{s}</option>)}
        </StaffSelect>
      </div>

      <div className="space-y-3">
        {list.length === 0 && <Panel><p className="py-6 text-center text-sm text-hint">No applicants match these filters.</p></Panel>}
        {list.map((a) => {
          const decided = a.status === 'Approved' || a.status === 'Rejected';
          return (
            <ExpandCard key={a.id} name={a.name} idLabel={a.id} sub={`${a.program} · ${a.type} · ${shortDate(a.date)}`} open={openId === a.id} onToggle={() => setOpenId(openId === a.id ? null : a.id)} badges={<Pill className={applicantTone[a.status]}>{a.status}</Pill>}>
              <div className="grid gap-2 sm:grid-cols-3">
                <InfoBox label="Email">{a.email}</InfoBox>
                <InfoBox label="Mobile">{a.mobile}</InfoBox>
                <InfoBox label="Program">{a.program}</InfoBox>
                <InfoBox label="Type">{a.type}</InfoBox>
                <InfoBox label="Payment">{a.payment ? peso(a.payment) : 'Not paid'}</InfoBox>
                {a.studentId && <InfoBox label="Student No.">{a.studentId}</InfoBox>}
              </div>
              <div>
                <p className="pb-1.5 text-[10px] font-bold tracking-[0.9px] text-hint uppercase">Document Checklist</p>
                <div className="grid gap-1.5 sm:grid-cols-3">
                  {([['docsSubmitted', 'Docs Submitted'], ['docsVerified', 'Docs Verified'], ['paymentVerified', 'Payment Verified']] as const).map(([k, label]) => (
                    <label key={k} className="flex items-center gap-2 text-xs text-primary">
                      <input type="checkbox" checked={a[k]} disabled={decided} onChange={(e) => appEdit.update(a.id, { [k]: e.target.checked })} className="size-3.5 accent-emerald-600" />
                      {label}
                    </label>
                  ))}
                </div>
              </div>
              {a.notes && <p className="rounded-md border border-primary/[0.06] bg-[#f8fafd] px-3 py-2 text-xs text-primary"><strong>Notes:</strong> {a.notes}</p>}
              {!decided && (
                <>
                  <label className="block">
                    <span className="text-[10px] font-bold tracking-[0.9px] text-hint uppercase">Add/Update Notes</span>
                    <textarea value={notes[a.id] ?? ''} onChange={(e) => setNotes((n) => ({ ...n, [a.id]: e.target.value }))} onBlur={() => saveNotes(a)} rows={2} placeholder="Internal notes…" className="mt-1 w-full rounded-md border border-primary/10 px-3 py-2 text-xs text-primary focus:border-link focus:outline-none" />
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="success" icon={<CheckCircle2 className="size-3.5" />} disabled={!a.docsVerified || !a.paymentVerified} title={!a.docsVerified || !a.paymentVerified ? 'Verify documents and payment first' : undefined} onClick={() => approve(a)}>Approve</Button>
                    {a.status !== 'Under Review' && <Button size="sm" className="bg-link hover:bg-navy-600" icon={<Eye className="size-3.5" />} onClick={() => appEdit.update(a.id, { status: 'Under Review' }, 'Marked under review')}>Mark Under Review</Button>}
                    <Button size="sm" variant="outline" className="border-red-200 text-red-600 hover:bg-red-50" icon={<XCircle className="size-3.5" />} onClick={() => appEdit.update(a.id, { status: 'Rejected' }, `${a.name} rejected`)}>Reject</Button>
                  </div>
                </>
              )}
            </ExpandCard>
          );
        })}
      </div>
    </StaffPage>
  );
}

/* ───────── Student records ───────── */

export function StudentRecordsPage() {
  const students = useStaffList('students');
  const { update } = useStaffEdit('students');
  const balanceOf = useBalances();
  const [query, setQuery] = useState('');
  const [program, setProgram] = useState<ProgramFilter>('all');
  const [status, setStatus] = useState<'All' | 'Active' | 'On Leave'>('All');
  const [openId, setOpenId] = useState<string | null>(students[0]?.id ?? null);
  const [editing, setEditing] = useState<StudentRecord | null>(null);
  const [viewing, setViewing] = useState<StudentRecord | null>(null);

  const q = query.trim().toLowerCase();
  const list = students.filter((s) => (program === 'all' || s.program === program) && (status === 'All' || s.status === status) && (!q || `${s.name} ${s.id} ${s.section}`.toLowerCase().includes(q)));

  return (
    <StaffPage>
      <PageHead title="Student Records" subtitle="Centralized student information, documents, and requirement tracking" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <CountTile value={students.filter((s) => s.status === 'Active').length} label="Active" tone="emerald" />
        <CountTile value={students.filter((s) => s.status === 'On Leave').length} label="On Leave" tone="amber" />
        <CountTile value={students.filter((s) => balanceOf(s.id) > 0).length} label="With Balance" tone="red" />
        <CountTile value={students.filter((s) => !docsComplete(s)).length} label="Incomplete Docs" tone="purple" />
      </div>
      <div className="flex flex-wrap gap-2">
        <SearchInput value={query} onChange={setQuery} placeholder="Search students…" />
        <FilterButtons options={PROGRAMS} value={program} onChange={setProgram} label="Filter by program" />
        <StaffSelect aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className="w-28">
          <option>All</option><option>Active</option><option>On Leave</option>
        </StaffSelect>
      </div>
      <div className="space-y-3">
        {list.map((s) => {
          const balance = balanceOf(s.id);
          return (
            <ExpandCard
              key={s.id}
              name={s.name}
              idLabel={s.id}
              sub={`${s.program} · ${s.year} · Sec. ${s.section}`}
              open={openId === s.id}
              onToggle={() => setOpenId(openId === s.id ? null : s.id)}
              badges={
                <>
                  {balance > 0 && <Pill className="border-red-200 bg-red-50 text-red-700">{peso(balance).replace('.00', '')} balance</Pill>}
                  {!docsComplete(s) && <Pill className="border-amber-200 bg-amber-50 text-amber-700">Incomplete docs</Pill>}
                  <Pill className={s.status === 'Active' ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-amber-200 bg-amber-50 text-amber-700'}>{s.status}</Pill>
                </>
              }
            >
              <div className="grid gap-2 sm:grid-cols-3">
                <InfoBox label="Email">{s.email}</InfoBox>
                <InfoBox label="Mobile">{s.mobile}</InfoBox>
                <InfoBox label="Enrolled Since">{shortDate(s.enrolledSince)}</InfoBox>
                <InfoBox label="GWA">{s.gwa?.toFixed(2) ?? '—'}</InfoBox>
                <InfoBox label="Balance">{peso(balance).replace('.00', '')}</InfoBox>
                <InfoBox label="Address">{s.address}</InfoBox>
              </div>
              <div>
                <p className="pb-1.5 text-[10px] font-bold tracking-[0.9px] text-hint uppercase">Requirement Checklist</p>
                <div className="flex flex-wrap gap-2">
                  {DOC_KEYS.map((k) => {
                    const st = docTone[s.docs[k]];
                    return (
                      <span key={k} className="flex items-center gap-1.5 rounded-md border border-primary/[0.06] bg-[#f8fafd] px-2.5 py-1.5 text-[10px] font-medium text-primary">
                        <st.icon className={cn('size-3', s.docs[k] === 'Verified' ? 'text-emerald-500' : s.docs[k] === 'Submitted' ? 'text-link' : 'text-amber-600')} />
                        {DOC_LABELS[k].short}
                        <span className={cn('text-[8px] font-bold uppercase', s.docs[k] === 'Verified' ? 'text-[#00bc7d]' : 'text-hint')}>{s.docs[k]}</span>
                      </span>
                    );
                  })}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="outline" icon={<Pencil className="size-3" />} onClick={() => setEditing(s)}>Edit Record</Button>
                <Button size="sm" variant="outline" icon={<FileText className="size-3" />} onClick={() => setViewing(s)}>View Documents</Button>
                <Button size="sm" variant="outline" className="border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100" onClick={() => update(s.id, { status: s.status === 'Active' ? 'On Leave' : 'Active' }, `${s.name} set ${s.status === 'Active' ? 'on leave' : 'active'}`)}>
                  {s.status === 'Active' ? 'Set On Leave' : 'Reactivate'}
                </Button>
              </div>
            </ExpandCard>
          );
        })}
      </div>

      <Modal
        open={editing !== null}
        onClose={() => setEditing(null)}
        icon={<Pencil className="size-5" />}
        title={`Edit ${editing?.name ?? ''}`}
        description={editing?.id}
        footer={
          <>
            <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
            <Button disabled={!editing?.mobile.trim()} onClick={() => { if (editing) update(editing.id, { mobile: editing.mobile.trim(), address: editing.address.trim(), section: editing.section, year: editing.year, program: editing.program }, 'Student record updated'); setEditing(null); }}>Save changes</Button>
          </>
        }
      >
        {editing && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Mobile" htmlFor="sr-mob"><Input id="sr-mob" value={editing.mobile} onChange={(e) => setEditing({ ...editing, mobile: e.target.value })} /></Field>
            <Field label="Section" htmlFor="sr-sec"><Input id="sr-sec" value={editing.section} onChange={(e) => setEditing({ ...editing, section: e.target.value })} /></Field>
            <Field label="Program" htmlFor="sr-prog"><Select id="sr-prog" value={editing.program} onChange={(e) => setEditing({ ...editing, program: e.target.value as ProgramCode })}><option value="AMT">AMT</option><option value="AVT">AVT</option></Select></Field>
            <Field label="Year level" htmlFor="sr-year"><Select id="sr-year" value={editing.year} onChange={(e) => setEditing({ ...editing, year: e.target.value })}><option>1st Year</option><option>2nd Year</option></Select></Field>
            <Field label="Address" htmlFor="sr-addr" className="sm:col-span-2"><Input id="sr-addr" value={editing.address} onChange={(e) => setEditing({ ...editing, address: e.target.value })} /></Field>
          </div>
        )}
      </Modal>

      <Modal open={viewing !== null} onClose={() => setViewing(null)} icon={<FileText className="size-5" />} title="Submitted documents" description={viewing ? `${viewing.name} · ${viewing.id}` : ''}>
        {viewing && (
          <ul className="divide-y divide-primary/[0.06]">
            {DOC_KEYS.map((k) => (
              <li key={k} className="flex items-center justify-between py-2.5 text-sm">
                <span className="text-primary">{DOC_LABELS[k].long}</span>
                <Pill className={docTone[viewing.docs[k]].cls}>{viewing.docs[k]}</Pill>
              </li>
            ))}
          </ul>
        )}
      </Modal>
    </StaffPage>
  );
}

/* ───────── Enrollment processing ───────── */

const ENROLL_STATES: (EnrollmentState | 'All statuses')[] = ['All statuses', 'Enrolled', 'Pending Payment', 'Pending Docs', 'Not Enrolled'];

export function EnrollmentProcessingPage() {
  const students = useStaffList('students');
  const { update } = useStaffEdit('students');
  const balanceOf = useBalances();
  const [query, setQuery] = useState('');
  const [program, setProgram] = useState<ProgramFilter>('all');
  const [state, setState] = useState<(typeof ENROLL_STATES)[number]>('All statuses');
  const [processing, setProcessing] = useState<StudentRecord | null>(null);

  const q = query.trim().toLowerCase();
  const list = students.filter((s) => (program === 'all' || s.program === program) && (state === 'All statuses' || s.enrollment === state) && (!q || `${s.name} ${s.id}`.toLowerCase().includes(q)));
  const count = (e: EnrollmentState) => students.filter((s) => s.enrollment === e).length;

  /** Enrolling requires verified documents; a balance is allowed (down payment received). */
  const canEnroll = (s: StudentRecord) => docsComplete(s);

  return (
    <StaffPage>
      <PageHead title="Enrollment Processing" subtitle={`Manage and process student enrollment for ${CURRENT_TERM}`} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <CountTile value={count('Enrolled')} label="Enrolled" tone="emerald" />
        <CountTile value={count('Pending Payment') + count('Pending Docs')} label="Pending" tone="amber" />
        <CountTile value={count('Not Enrolled')} label="Not Enrolled" tone="slate" />
        <CountTile value={students.length} label="Total Students" tone="navy" />
      </div>
      <div className="flex flex-wrap gap-2">
        <SearchInput value={query} onChange={setQuery} placeholder="Search students…" />
        <FilterButtons options={PROGRAMS} value={program} onChange={setProgram} label="Filter by program" />
        <StaffSelect aria-label="Filter by status" value={state} onChange={(e) => setState(e.target.value as typeof state)} className="w-40">
          {ENROLL_STATES.map((s) => <option key={s}>{s}</option>)}
        </StaffSelect>
      </div>
      <Panel flush className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left">
            <thead>
              <tr className="border-b border-primary/[0.06] bg-[#f8fafd] text-[10px] font-bold tracking-[0.5px] text-hint uppercase">
                {['Student', 'Program', 'Year', 'Section', 'Balance', 'Docs', 'Subjects', 'Status', 'Action'].map((h, i) => <th key={h} className={cn('py-3', i === 0 ? 'pl-5' : 'px-3', (i === 5 || i === 6) && 'text-center')}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {list.map((s) => {
                const balance = balanceOf(s.id);
                return (
                  <tr key={s.id} className="h-14 border-b border-primary/[0.04] text-xs last:border-0">
                    <td className="pl-5"><p className="font-semibold text-primary">{s.name}</p><p className="font-mono text-[10px] text-hint">{s.id}</p></td>
                    <td className="px-3 text-muted-foreground">{s.program}</td>
                    <td className="px-3 text-muted-foreground">{s.year}</td>
                    <td className="px-3 text-muted-foreground">{s.section}</td>
                    <td className={cn('px-3 text-sm font-semibold', balance > 0 ? 'text-red-600' : 'text-emerald-600')}>{balance > 0 ? peso(balance).replace('.00', '') : 'Paid'}</td>
                    <td className="px-3 text-center">{docsComplete(s) ? <CheckCircle2 className="mx-auto size-3.5 text-emerald-500" aria-label="Documents complete" /> : <AlertCircle className="mx-auto size-3.5 text-amber-500" aria-label="Documents incomplete" />}</td>
                    <td className="px-3 text-center text-muted-foreground">{s.subjects ?? '—'}</td>
                    <td className="px-3"><span className={cn('rounded-full px-2 py-0.5 text-[9px] font-bold whitespace-nowrap', enrollTone[s.enrollment])}>{s.enrollment}</span></td>
                    <td className="pr-5">
                      {s.enrollment === 'Enrolled' ? (
                        <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-600"><ClipboardCheck className="size-3" /> Done</span>
                      ) : s.status === 'Active' ? (
                        <button type="button" onClick={() => setProcessing(s)} className="inline-flex items-center gap-1 rounded-md bg-primary px-2.5 py-1.5 text-[10px] font-bold text-white hover:bg-navy-900"><UserCheck className="size-2.5" /> Process</button>
                      ) : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>

      <Modal
        open={processing !== null}
        onClose={() => setProcessing(null)}
        icon={<ClipboardCheck className="size-5" />}
        title={`Process enrollment — ${processing?.name ?? ''}`}
        description={processing ? `${processing.id} · ${processing.program} ${processing.year} · ${processing.section}` : ''}
        footer={
          <>
            <Button variant="outline" onClick={() => setProcessing(null)}>Cancel</Button>
            <Button variant="success" disabled={!processing || !canEnroll(processing)} onClick={() => { if (processing) update(processing.id, { enrollment: 'Enrolled', subjects: 8 }, `${processing.name} enrolled — COR ready`); setProcessing(null); }}>Enroll student</Button>
          </>
        }
      >
        {processing && (
          <ul className="space-y-2 text-sm">
            <li className="flex items-center gap-2">{docsComplete(processing) ? <CheckCircle2 className="size-4 text-emerald-500" /> : <AlertCircle className="size-4 text-amber-500" />} Requirements {docsComplete(processing) ? 'all verified' : 'incomplete — verify documents first'}</li>
            <li className="flex items-center gap-2">{balanceOf(processing.id) > 0 ? <Info className="size-4 text-link" /> : <CheckCircle2 className="size-4 text-emerald-500" />} {balanceOf(processing.id) > 0 ? `Balance of ${peso(balanceOf(processing.id))} — can be paid in installments` : 'Fully paid'}</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="size-4 text-emerald-500" /> Load: 8 subjects for {processing.year}, {CURRENT_TERM}</li>
          </ul>
        )}
      </Modal>
    </StaffPage>
  );
}

/* ───────── Requirement tracking ───────── */

const DOC_STATUSES: DocStatus[] = ['Verified', 'Submitted', 'Pending', 'Rejected'];

export function RequirementTrackingPage() {
  const students = useStaffList('students');
  const { update } = useStaffEdit('students');
  const all = students.flatMap((s) => DOC_KEYS.map((k) => s.docs[k]));
  const tiles: { s: DocStatus; tone: string }[] = [
    { s: 'Verified', tone: 'border-emerald-200 bg-emerald-50 text-emerald-600' },
    { s: 'Submitted', tone: 'border-blue-200 bg-blue-50 text-link' },
    { s: 'Pending', tone: 'border-amber-200 bg-amber-50 text-amber-700' },
    { s: 'Rejected', tone: 'border-red-200 bg-red-50 text-red-700' },
  ];

  const setDoc = (s: StudentRecord, k: DocKey, v: DocStatus) => update(s.id, { docs: { ...s.docs, [k]: v } }, `${DOC_LABELS[k].long}: ${v.toLowerCase()} for ${s.name}`);

  return (
    <StaffPage>
      <PageHead title="Requirement Tracking" subtitle="Monitor submission and verification status of student documents" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map(({ s, tone }) => {
          const Icon = docTone[s].icon;
          return (
            <div key={s} className={cn('rounded-[10px] border px-4 py-3', tone)}>
              <p className="flex items-center gap-2 font-display text-xl leading-7 font-bold"><Icon className="size-4" /> {all.filter((x) => x === s).length}</p>
              <p className="text-[9px] font-bold tracking-[0.9px] uppercase">{s}</p>
            </div>
          );
        })}
      </div>
      <Panel flush title="Document Status per Student" className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-left">
            <thead>
              <tr className="bg-[#f8fafd] text-[10px] font-bold tracking-[0.5px] text-hint uppercase">
                <th className="py-3 pl-5">Student</th>
                <th className="px-3 py-3">Program</th>
                {DOC_KEYS.map((k) => <th key={k} className="px-2 py-3">{DOC_LABELS[k].long}</th>)}
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s.id} className="h-14 border-b border-primary/[0.04] text-xs last:border-0">
                  <td className="pl-5"><p className="font-semibold text-primary">{s.name}</p><p className="font-mono text-[10px] text-hint">{s.id}</p></td>
                  <td className="px-3 text-muted-foreground">{s.program}</td>
                  {DOC_KEYS.map((k) => (
                    <td key={k} className="px-2">
                      <select
                        value={s.docs[k]}
                        onChange={(e) => setDoc(s, k, e.target.value as DocStatus)}
                        aria-label={`${DOC_LABELS[k].long} for ${s.name}`}
                        className={cn('cursor-pointer appearance-none rounded-full border px-2 py-0.5 text-[9px] font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-link/40', docTone[s.docs[k]].cls)}
                      >
                        {DOC_STATUSES.map((d) => <option key={d}>{d}</option>)}
                      </select>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      <p className="flex gap-3 rounded-[10px] border border-blue-200 bg-blue-50 px-4 py-3 text-xs leading-5 text-link">
        <ClipboardCheck className="mt-0.5 size-3.5 shrink-0" />
        <span><strong>Verification Policy:</strong> All requirements must be in “Verified” status before a student’s enrollment is considered complete. Students with Pending or Rejected documents must visit the Registrar’s Office (Mon–Fri, 8AM–5PM).</span>
      </p>
    </StaffPage>
  );
}
