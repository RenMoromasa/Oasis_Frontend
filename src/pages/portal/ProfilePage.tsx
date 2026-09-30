import { useState, type ReactNode } from 'react';
import { Contact, GraduationCap, Pencil, Save, ShieldCheck, UserRound, Users, X } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card, CardHeader, PageHeader } from '../../components/ui/Card';
import { Field, Input } from '../../components/ui/FormField';
import { useOASIS } from '../../context/OASISContext';
import { formatDate } from '../../lib/format';

function Info({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</dt>
      <dd className="mt-1 text-sm font-medium text-slate-800">{value}</dd>
    </div>
  );
}

export function ProfilePage() {
  const { student, updateStudent } = useOASIS();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(() => ({
    email: student?.email ?? '',
    contactNumber: student?.contactNumber ?? '',
    address: student?.address ?? '',
    guardianName: student?.guardian.name ?? '',
    guardianContact: student?.guardian.contactNumber ?? '',
  }));
  if (!student) return null;

  const save = () => {
    updateStudent({
      email: draft.email,
      contactNumber: draft.contactNumber,
      address: draft.address,
      guardian: { ...student.guardian, name: draft.guardianName, contactNumber: draft.guardianContact },
    });
    setEditing(false);
  };

  const cancel = () => {
    setDraft({ email: student.email, contactNumber: student.contactNumber, address: student.address, guardianName: student.guardian.name, guardianContact: student.guardian.contactNumber });
    setEditing(false);
  };

  return (
    <div>
      <PageHeader
        title="My Profile"
        subtitle="Personal and academic records on file with the Office of the Registrar."
        action={
          editing ? (
            <div className="flex gap-2">
              <Button variant="outline" icon={<X className="size-4" />} onClick={cancel}>Cancel</Button>
              <Button variant="success" icon={<Save className="size-4" />} onClick={save}>Save changes</Button>
            </div>
          ) : (
            <Button variant="outline" icon={<Pencil className="size-4" />} onClick={() => setEditing(true)}>Edit contact info</Button>
          )
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="overflow-hidden lg:row-span-2">
          <div className="bg-runway h-24" />
          <div className="-mt-12 px-6 pb-6 text-center">
            <div className="mx-auto grid size-24 place-items-center rounded-3xl border-4 border-white bg-navy-800 text-3xl font-extrabold text-gold-300 shadow-lg">{student.avatarInitials}</div>
            <h2 className="mt-3 text-lg font-bold text-navy-950">{student.firstName} {student.middleName} {student.lastName}</h2>
            <p className="font-mono text-sm text-slate-500">{student.studentNumber}</p>
            <div className="mt-3 flex flex-wrap justify-center gap-1.5">
              <Badge tone="gold">{student.section}</Badge>
              <Badge tone="navy">{student.program}</Badge>
              <Badge tone="success" icon={<ShieldCheck className="size-3" />}>{student.status}</Badge>
            </div>
            <dl className="mt-6 grid grid-cols-2 gap-4 text-left">
              <Info label="Year level" value={`${student.yearLevel === 1 ? '1st' : '2nd'} Year`} />
              <Info label="Admitted" value={formatDate(student.admissionDate)} />
              <Info label="GWA" value={student.gwa.toFixed(2)} />
              <Info label="Units" value={student.enrolledUnits} />
            </dl>
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader icon={<UserRound className="size-4" />} title="Personal Information" />
          <dl className="grid gap-5 p-5 sm:grid-cols-3">
            <Info label="Last name" value={student.lastName} />
            <Info label="First name" value={student.firstName} />
            <Info label="Middle name" value={student.middleName} />
            <Info label="Birth date" value={formatDate(student.birthDate, { month: 'long', day: 'numeric', year: 'numeric' })} />
            <Info label="Sex" value={student.sex} />
            <Info label="Civil status" value={student.civilStatus} />
            <Info label="Nationality" value={student.nationality} />
          </dl>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader icon={<Contact className="size-4" />} title="Contact & Guardian" subtitle={editing ? 'You can update the fields below.' : undefined} />
          {editing ? (
            <div className="grid gap-4 p-5 sm:grid-cols-2">
              <Field label="Email" htmlFor="pf-email"><Input id="pf-email" value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} /></Field>
              <Field label="Mobile number" htmlFor="pf-mobile"><Input id="pf-mobile" value={draft.contactNumber} onChange={(e) => setDraft({ ...draft, contactNumber: e.target.value })} /></Field>
              <Field label="Address" htmlFor="pf-addr" className="sm:col-span-2"><Input id="pf-addr" value={draft.address} onChange={(e) => setDraft({ ...draft, address: e.target.value })} /></Field>
              <Field label="Guardian name" htmlFor="pf-gname"><Input id="pf-gname" value={draft.guardianName} onChange={(e) => setDraft({ ...draft, guardianName: e.target.value })} /></Field>
              <Field label="Guardian contact" htmlFor="pf-gcon"><Input id="pf-gcon" value={draft.guardianContact} onChange={(e) => setDraft({ ...draft, guardianContact: e.target.value })} /></Field>
            </div>
          ) : (
            <dl className="grid gap-5 p-5 sm:grid-cols-2">
              <Info label="Student email" value={student.email} />
              <Info label="Mobile" value={student.contactNumber} />
              <Info label="Address" value={student.address} />
              <Info label="Guardian" value={<span className="flex items-center gap-1.5"><Users className="size-4 text-slate-400" /> {student.guardian.name} ({student.guardian.relationship}) · {student.guardian.contactNumber}</span>} />
            </dl>
          )}
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader icon={<GraduationCap className="size-4" />} title="Academic Information" />
          <dl className="grid gap-5 p-5 sm:grid-cols-4">
            <Info label="Program" value={student.programName} />
            <Info label="Section" value={student.section} />
            <Info label="Academic year" value={student.academicYear} />
            <Info label="Semester" value={student.semester} />
          </dl>
        </Card>
      </div>
    </div>
  );
}
