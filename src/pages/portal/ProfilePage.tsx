import { useState, type ComponentType, type ReactNode } from 'react';
import { BookOpen, Heart, KeyRound, Pencil, Phone, Save, Shield, UserRound, Users, X } from 'lucide-react';
import { PortalCard, PortalPage } from '../../components/portal/PortalUI';
import { Button } from '../../components/ui/Button';
import { useOASIS } from '../../context/OASISContext';
import { portalStudent } from '../../data/portalData';
import { cn, formatDate } from '../../lib/format';

const TABS = [
  { id: 'personal', label: 'Personal Info', icon: UserRound },
  { id: 'academic', label: 'Academic Info', icon: BookOpen },
  { id: 'family', label: 'Family', icon: Users },
  { id: 'account', label: 'Account', icon: Shield },
] as const;
type Tab = (typeof TABS)[number]['id'];

function Section({ icon: Icon, title, children }: { icon: ComponentType<{ className?: string }>; title: string; children: ReactNode }) {
  return (
    <PortalCard>
      <h2 className="flex items-center gap-3 border-b border-primary/[0.06] px-5 py-4 text-sm font-semibold text-primary">
        <span className="grid size-7 place-items-center rounded-md bg-chip text-muted-foreground"><Icon className="size-3.5" /></span>
        {title}
      </h2>
      <dl className="divide-y divide-primary/[0.04] px-5 py-2">{children}</dl>
    </PortalCard>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 py-2.5 sm:grid-cols-[150px_1fr] sm:items-center">
      <dt className="text-[10px] font-bold tracking-[0.9px] text-hint uppercase">{label}</dt>
      <dd className="text-sm text-primary">{children}</dd>
    </div>
  );
}

const field = 'h-9 w-full rounded-md border border-primary/15 px-3 text-sm text-primary focus:border-link focus:ring-3 focus:ring-link/15 focus:outline-none';

export function ProfilePage() {
  const { student, updateStudent, pushToast } = useOASIS();
  const [tab, setTab] = useState<Tab>('personal');
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(() => ({
    contactNumber: student?.contactNumber ?? '',
    personalEmail: student?.personalEmail ?? '',
    address: student?.address ?? '',
    guardianName: student?.guardian.name ?? '',
    guardianRelationship: student?.guardian.relationship ?? '',
    guardianContact: student?.guardian.contactNumber ?? '',
  }));
  if (!student) return null;

  const valid = /^(\+63|0)\s?9[\d\s]{9,12}$/.test(draft.contactNumber.trim()) && (!draft.personalEmail || /^\S+@\S+\.\S+$/.test(draft.personalEmail)) && draft.address.trim() && draft.guardianName.trim();
  const save = () => {
    if (!valid) return;
    updateStudent({
      contactNumber: draft.contactNumber.trim(),
      personalEmail: draft.personalEmail.trim(),
      address: draft.address.trim(),
      guardian: { ...student.guardian, name: draft.guardianName.trim(), relationship: draft.guardianRelationship.trim(), contactNumber: draft.guardianContact.trim() },
    });
    setEditing(false);
  };
  const cancel = () => {
    setDraft({ contactNumber: student.contactNumber, personalEmail: student.personalEmail ?? '', address: student.address, guardianName: student.guardian.name, guardianRelationship: student.guardian.relationship, guardianContact: student.guardian.contactNumber });
    setEditing(false);
  };
  const edit = (k: keyof typeof draft, value: string, type = 'text') =>
    editing ? <input type={type} value={draft[k]} onChange={(e) => setDraft({ ...draft, [k]: e.target.value })} aria-label={k} className={field} /> : value || '—';

  const emergency = (
    <Section icon={Heart} title="Emergency Contact">
      <Row label="Name">{edit('guardianName', student.guardian.name)}</Row>
      <Row label="Relationship">{edit('guardianRelationship', student.guardian.relationship)}</Row>
      <Row label="Mobile No.">{edit('guardianContact', student.guardian.contactNumber, 'tel')}</Row>
      <Row label="Address">{student.address}</Row>
    </Section>
  );

  return (
    <PortalPage width="narrow" title="Student Profile" subtitle="Personal and academic records on file with the Office of the Registrar">
      <div className="flex flex-wrap items-center gap-4 rounded-2xl bg-primary px-6 py-5">
        <span className="grid size-16 shrink-0 place-items-center rounded-full bg-accent font-display text-2xl font-bold text-primary">{student.avatarInitials}</span>
        <div className="min-w-0 flex-1">
          <p className="font-display text-xl leading-7 font-semibold text-white">{student.lastName}, {student.firstName} {student.middleName}</p>
          <p className="font-mono text-xs text-white/50">{student.studentNumber}</p>
          <div className="flex flex-wrap gap-1.5 pt-2">
            {[student.programName, portalStudent.yearLevel, `Sec. ${student.section}`].map((b) => <span key={b} className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-medium text-white/80">{b}</span>)}
          </div>
        </div>
        {editing ? (
          <div className="flex gap-2">
            <button type="button" onClick={cancel} className="flex items-center gap-1.5 rounded-md border border-white/20 px-3 py-2 text-xs font-semibold text-white/80 hover:bg-white/10"><X className="size-3" /> Cancel</button>
            <button type="button" onClick={save} disabled={!valid} className="flex items-center gap-1.5 rounded-md bg-accent px-3 py-2 text-xs font-bold text-primary hover:bg-gold-300 disabled:opacity-50"><Save className="size-3" /> Save</button>
          </div>
        ) : (
          <button type="button" onClick={() => { setEditing(true); setTab(tab === 'academic' || tab === 'account' ? 'personal' : tab); }} className="flex items-center gap-1.5 rounded-md border border-white/20 px-3 py-2 text-xs font-semibold text-white hover:bg-white/10"><Pencil className="size-3" /> Edit</button>
        )}
      </div>

      <div className="my-5 inline-flex flex-wrap gap-1 rounded-[10px] bg-primary/[0.05] p-1" role="tablist" aria-label="Profile sections">
        {TABS.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)} className={cn('flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold', tab === t.id ? 'bg-white text-primary shadow-sm' : 'text-hint hover:text-primary')}>
            <t.icon className="size-3" /> {t.label}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {tab === 'personal' && (
          <>
            <Section icon={UserRound} title="Personal Information">
              <Row label="Last Name">{student.lastName}</Row>
              <Row label="First Name">{student.firstName}</Row>
              <Row label="Middle Name">{student.middleName}</Row>
              <Row label="Suffix">{student.suffix ?? 'N/A'}</Row>
              <Row label="Gender">{student.sex}</Row>
              <Row label="Birthdate">{formatDate(student.birthDate, { month: 'long', day: 'numeric', year: 'numeric' })}</Row>
              <Row label="Birthplace">{student.birthPlace ?? '—'}</Row>
              <Row label="Nationality">{student.nationality}</Row>
              <Row label="Religion">{student.religion ?? '—'}</Row>
              <Row label="Civil Status">{student.civilStatus}</Row>
            </Section>
            <Section icon={Phone} title="Contact Information">
              <Row label="Mobile No.">{edit('contactNumber', student.contactNumber, 'tel')}</Row>
              <Row label="Personal Email">{edit('personalEmail', student.personalEmail ?? '', 'email')}</Row>
              <Row label="School Email">{student.email}</Row>
              <Row label="Home Address">{edit('address', student.address)}</Row>
            </Section>
            {emergency}
          </>
        )}
        {tab === 'academic' && (
          <Section icon={BookOpen} title="Academic Information">
            <Row label="Student No.">{student.studentNumber}</Row>
            <Row label="Program">{student.programName}</Row>
            <Row label="Year / Section">{portalStudent.yearLevel} · {student.section}</Row>
            <Row label="Status">{student.status}</Row>
            <Row label="Academic Year">{portalStudent.academicYear} · {student.semester}</Row>
            <Row label="Admitted">{formatDate(student.admissionDate, { month: 'long', day: 'numeric', year: 'numeric' })}</Row>
            <Row label="Adviser">{portalStudent.adviser}</Row>
          </Section>
        )}
        {tab === 'family' && emergency}
        {tab === 'account' && (
          <Section icon={Shield} title="Account">
            <Row label="Portal Login">{student.email}</Row>
            <Row label="Password">
              <Button size="sm" variant="outline" icon={<KeyRound className="size-3" />} onClick={() => pushToast({ tone: 'info', title: 'Password reset link sent', message: student.personalEmail ?? student.email })}>Send reset link</Button>
            </Row>
            <Row label="Data Privacy">Your records are processed under RA 10173 (Data Privacy Act of 2012).</Row>
          </Section>
        )}
      </div>
    </PortalPage>
  );

}
