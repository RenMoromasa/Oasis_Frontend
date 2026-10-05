import { useState, type ComponentType, type ReactNode } from 'react';
import { Globe, Mail, Save, ShieldCheck, Users, Wallet } from 'lucide-react';
import { PageHead, PrimaryAction, Toggle } from '../../../components/staff/StaffUI';
import type { SystemSettings } from '../../../data/staffData';
import { useStaffEdit, useStaffList } from '../../../hooks/useStaff';

function Section({ icon: Icon, title, children }: { icon: ComponentType<{ className?: string }>; title: string; children: ReactNode }) {
  return (
    <section className="overflow-hidden rounded-[10px] border border-primary/[0.08] bg-white">
      <h2 className="flex items-center gap-2.5 border-b border-primary/[0.06] bg-[#f8fafd] px-5 py-4 text-sm leading-5 font-bold text-primary"><Icon className="size-3.5 text-link" /> {title}</h2>
      <div className="space-y-4 px-5 py-4">{children}</div>
    </section>
  );
}

function Row({ label, hint, htmlFor, children }: { label: string; hint?: string; htmlFor?: string; children: ReactNode }) {
  return (
    <div className="grid items-center gap-2 sm:grid-cols-[208px_1fr] sm:gap-4">
      <label htmlFor={htmlFor} className="block">
        <span className="block text-xs leading-4 font-semibold text-primary">{label}</span>
        {hint && <span className="block text-[10px] leading-4 text-hint">{hint}</span>}
      </label>
      <div>{children}</div>
    </div>
  );
}

const input = 'h-[38px] w-full rounded-md border border-primary/10 px-3 text-sm text-primary focus:border-link focus:ring-3 focus:ring-link/15 focus:outline-none';

export function SystemConfigPage() {
  const [saved] = useStaffList('settings');
  const { update } = useStaffEdit('settings');
  const [draft, setDraft] = useState<SystemSettings>(saved);
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  const set = <K extends keyof SystemSettings>(k: K, v: SystemSettings[K]) => setDraft((d) => ({ ...d, [k]: v }));
  const text = (k: 'schoolName' | 'schoolCode' | 'address' | 'registrarEmail' | 'accountingEmail' | 'adminEmail', type = 'text') => (
    <input id={`sc-${k}`} type={type} value={draft[k]} onChange={(e) => set(k, e.target.value)} className={input} />
  );
  const num = (k: 'maxUnits' | 'minUnits' | 'downpayment' | 'lateFeePerDay' | 'requirementDeadlineDays' | 'sessionTimeout') => (
    <input id={`sc-${k}`} type="number" min={0} value={draft[k]} onChange={(e) => set(k, Number(e.target.value))} className={input} />
  );
  const unitsInvalid = draft.minUnits > draft.maxUnits;

  return (
    <div className="mx-auto w-full max-w-[1024px] space-y-5 px-4 py-6 sm:px-6">
      <PageHead
        title="System Configuration"
        subtitle="Global system settings and operational parameters"
        action={
          <PrimaryAction icon={Save} onClick={() => update('system', draft, 'System settings saved')} disabled={!dirty || unitsInvalid}>
            {dirty ? 'Save Changes' : 'All changes saved'}
          </PrimaryAction>
        }
      />

      <Section icon={Globe} title="School Information">
        <Row label="School Name" htmlFor="sc-schoolName">{text('schoolName')}</Row>
        <Row label="School Code" htmlFor="sc-schoolCode">{text('schoolCode')}</Row>
        <Row label="Address" htmlFor="sc-address">{text('address')}</Row>
      </Section>

      <Section icon={Mail} title="Email Configuration">
        <Row label="Registrar Email" htmlFor="sc-registrarEmail">{text('registrarEmail', 'email')}</Row>
        <Row label="Accounting Email" htmlFor="sc-accountingEmail">{text('accountingEmail', 'email')}</Row>
        <Row label="Admin Email" htmlFor="sc-adminEmail">{text('adminEmail', 'email')}</Row>
      </Section>

      <Section icon={Users} title="Enrollment & Admissions">
        <Row label="Enrollment Open" hint="Allow students to enroll via OASIS"><Toggle label="Enrollment open" checked={draft.enrollmentOpen} onChange={(v) => set('enrollmentOpen', v)} /></Row>
        <Row label="Online Admissions" hint="Accept applicants through OASIS"><Toggle label="Online admissions" checked={draft.onlineAdmissions} onChange={(v) => set('onlineAdmissions', v)} /></Row>
        <Row label="Online Payments" hint="GCash and bank transfer via OASIS"><Toggle label="Online payments" checked={draft.onlinePayments} onChange={(v) => set('onlinePayments', v)} /></Row>
        <Row label="Max Units Per Semester" htmlFor="sc-maxUnits">{num('maxUnits')}</Row>
        <Row label="Min Units Per Semester" htmlFor="sc-minUnits">
          {num('minUnits')}
          {unitsInvalid && <p className="pt-1 text-[11px] text-red-600">Minimum can’t exceed the maximum.</p>}
        </Row>
      </Section>

      <Section icon={Wallet} title="Finance Configuration">
        <Row label="Downpayment Amount (₱)" hint="Required to start enrollment" htmlFor="sc-downpayment">{num('downpayment')}</Row>
        <Row label="Late Fee Per Day (₱)" hint="Applied after payment deadline" htmlFor="sc-lateFeePerDay">{num('lateFeePerDay')}</Row>
        <Row label="Req. Deadline (Days)" hint="Days after enrollment to submit requirements" htmlFor="sc-requirementDeadlineDays">{num('requirementDeadlineDays')}</Row>
      </Section>

      <Section icon={ShieldCheck} title="Security & Sessions">
        <Row label="Maintenance Mode" hint="Takes OASIS offline for students/staff"><Toggle label="Maintenance mode" checked={draft.maintenanceMode} onChange={(v) => set('maintenanceMode', v)} /></Row>
        <Row label="Session Timeout (min)" hint="Auto-logout after inactivity" htmlFor="sc-sessionTimeout">{num('sessionTimeout')}</Row>
      </Section>
    </div>
  );
}
