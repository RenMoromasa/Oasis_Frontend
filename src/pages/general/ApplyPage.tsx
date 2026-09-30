import { useState, type FormEvent } from 'react';
import {
  BadgeCheck,
  CheckCircle2,
  FileCheck2,
  FileText,
  GraduationCap,
  HeartPulse,
  ImageIcon,
  ScrollText,
  UserPlus,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { PageHero } from '../../components/general/PublicUI';
import { FileDropzone } from '../../components/ui/FileDropzone';
import { Field, Input, Select } from '../../components/ui/FormField';
import { useOASIS } from '../../context/OASISContext';
import { formatDateTime } from '../../lib/format';
import { Link, navigate } from '../../lib/router';
import type { AdmissionApplication, ProgramCode, UploadedFile } from '../../types/oasis';

const requirements = [
  { name: 'PSA Birth Certificate', icon: ScrollText },
  { name: 'Form 138 / SHS Report Card', icon: FileText },
  { name: 'Certificate of Good Moral Character', icon: BadgeCheck },
  { name: 'Medical Certificate (DOH-accredited)', icon: HeartPulse },
  { name: 'Two (2) 2x2 ID Photos', icon: ImageIcon },
];


type AppForm = Omit<AdmissionApplication, 'referenceNumber' | 'submittedAt'> & { birthDate: string; address: string; agree: boolean };

const blank: AppForm = { fullName: '', email: '', contactNumber: '', program: 'AMT', lastSchool: '', strand: 'STEM', birthDate: '', address: '', agree: false };

export function ApplyPage() {
  const { submitApplication } = useOASIS();
  const [form, setForm] = useState<AppForm>(blank);
  const [files, setFiles] = useState<Record<string, UploadedFile | undefined>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<AdmissionApplication | null>(null);

  const set = <K extends keyof AppForm>(k: K, v: AppForm[K]) => setForm((f) => ({ ...f, [k]: v }));

  const validate = () => {
    const e: Record<string, string> = {};
    if (form.fullName.trim().split(/\s+/).length < 2) e.fullName = 'Enter your full name (first and last name).';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Enter a valid email address.';
    if (!/^(\+63|0)9\d{2}\s?\d{3}\s?\d{4}$/.test(form.contactNumber.replace(/-/g, ''))) e.contactNumber = 'Use a PH mobile number, e.g. 0917 123 4567.';
    if (!form.birthDate) e.birthDate = 'Birth date is required.';
    if (!form.address.trim()) e.address = 'Address is required.';
    if (!form.lastSchool.trim()) e.lastSchool = 'Last school attended is required.';
    requirements.slice(0, 2).forEach((r) => { if (!files[r.name]) e[r.name] = 'Required at application.'; });
    if (!form.agree) e.agree = 'You must agree to the data privacy statement.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSubmit = (ev: FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    window.setTimeout(() => {
      const { fullName, email, contactNumber, program, lastSchool, strand } = form;
      setResult(submitApplication({ fullName, email, contactNumber, program, lastSchool, strand }));
      setSubmitting(false);
      window.scrollTo({ top: 0 });
    }, 900);
  };

  if (result) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-16">
        <Card className="p-8 text-center">
          <div className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-100 text-emerald-600"><CheckCircle2 className="size-8" /></div>
          <h1 className="mt-5 text-2xl font-extrabold text-navy-950">Application submitted!</h1>
          <p className="mt-2 text-slate-500">Thank you, {result.fullName.split(' ')[0]}. Your application for <strong>{result.program}</strong> has been received.</p>
          <div className="mx-auto mt-6 max-w-sm rounded-2xl border border-dashed border-navy-200 bg-navy-50 p-5">
            <p className="text-xs font-bold uppercase tracking-widest text-navy-500">Reference Number</p>
            <p className="mt-1 font-mono text-2xl font-bold text-navy-900">{result.referenceNumber}</p>
            <p className="mt-1 text-xs text-slate-500">Submitted {formatDateTime(result.submittedAt)}</p>
          </div>
          <p className="mt-6 text-sm text-slate-500">Next step: wait for your qualifying exam schedule, which will be sent to <strong>{result.email}</strong> within 3 working days.</p>
          <div className="mt-6 flex justify-center gap-3">
            <Button variant="outline" onClick={() => navigate('/')}>Back to Home</Button>
            <Button onClick={() => { setResult(null); setForm(blank); setFiles({}); }}>Submit another</Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <>
    <PageHero crumb="Online Application" title="Application Form" subtitle="Complete all required fields. You can upload the remaining requirements later through the OASIS Student Portal." />
    <div className="mx-auto max-w-4xl px-6 py-12">
      <form onSubmit={onSubmit} noValidate className="space-y-6">
        <Card className="p-6">
          <h2 className="mb-4 flex items-center gap-2 font-bold text-navy-950"><UserPlus className="size-5 text-gold-500" /> Personal Information</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name" htmlFor="fullName" required error={errors.fullName} className="sm:col-span-2">
              <Input id="fullName" value={form.fullName} invalid={!!errors.fullName} onChange={(e) => set('fullName', e.target.value)} placeholder="e.g. Maria Clara D. Santos" />
            </Field>
            <Field label="Email address" htmlFor="email" required error={errors.email}>
              <Input id="email" type="email" value={form.email} invalid={!!errors.email} onChange={(e) => set('email', e.target.value)} placeholder="you@email.com" />
            </Field>
            <Field label="Mobile number" htmlFor="mobile" required error={errors.contactNumber}>
              <Input id="mobile" value={form.contactNumber} invalid={!!errors.contactNumber} onChange={(e) => set('contactNumber', e.target.value)} placeholder="0917 123 4567" />
            </Field>
            <Field label="Birth date" htmlFor="bday" required error={errors.birthDate}>
              <Input id="bday" type="date" value={form.birthDate} invalid={!!errors.birthDate} onChange={(e) => set('birthDate', e.target.value)} />
            </Field>
            <Field label="Home address" htmlFor="addr" required error={errors.address}>
              <Input id="addr" value={form.address} invalid={!!errors.address} onChange={(e) => set('address', e.target.value)} placeholder="Street, Barangay, City" />
            </Field>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="mb-4 flex items-center gap-2 font-bold text-navy-950"><GraduationCap className="size-5 text-gold-500" /> Academic Information</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Program applied for" htmlFor="program" required>
              <Select id="program" value={form.program} onChange={(e) => set('program', e.target.value as ProgramCode)}>
                <option value="AMT">AMT — Aircraft Maintenance Technology</option>
                <option value="AVT">AVT — Aviation Electronics Technology</option>
              </Select>
            </Field>
            <Field label="Last school attended" htmlFor="school" required error={errors.lastSchool}>
              <Input id="school" value={form.lastSchool} invalid={!!errors.lastSchool} onChange={(e) => set('lastSchool', e.target.value)} placeholder="Senior High School name" />
            </Field>
            <Field label="SHS strand" htmlFor="strand">
              <Select id="strand" value={form.strand} onChange={(e) => set('strand', e.target.value)}>
                {['STEM', 'TVL – Automotive', 'TVL – Electrical', 'TVL – Electronics', 'ABM', 'HUMSS', 'GAS', 'ALS / Others'].map((s) => <option key={s}>{s}</option>)}
              </Select>
            </Field>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="mb-1 flex items-center gap-2 font-bold text-navy-950"><FileCheck2 className="size-5 text-gold-500" /> Requirements</h2>
          <p className="mb-4 text-sm text-slate-500">PSA Birth Certificate and Form 138 are required now; the rest may be submitted later.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            {requirements.map((r, i) => (
              <Field key={r.name} label={r.name} required={i < 2} error={errors[r.name]}>
                <FileDropzone compact value={files[r.name]} invalid={!!errors[r.name]} onChange={(f) => setFiles((x) => ({ ...x, [r.name]: f }))} label="Upload file" />
              </Field>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <label className="flex items-start gap-3 text-sm text-slate-600">
            <input type="checkbox" checked={form.agree} onChange={(e) => set('agree', e.target.checked)} className="mt-0.5 size-4 accent-navy-700" />
            <span>
              I certify that the information provided is true and correct, and I consent to OACTI processing my personal data in accordance with the Data Privacy Act of 2012 (RA 10173).
              {errors.agree && <span className="mt-1 block font-medium text-rose-600">{errors.agree}</span>}
            </span>
          </label>
        </Card>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link to="/admissions" className="text-sm font-semibold text-slate-500 hover:text-navy-700">← Back to Admissions</Link>
          <div className="flex items-center gap-3">
            {Object.keys(errors).length > 0 && <Badge tone="danger">{Object.keys(errors).length} field(s) need attention</Badge>}
            <Button type="submit" size="lg" loading={submitting}>Submit Application</Button>
          </div>
        </div>
      </form>
    </div>
    </>
  );
}
