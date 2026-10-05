import { CheckCircle2, ClipboardCheck, Printer } from 'lucide-react';
import { CardSection, ColorBar, InfoNote, OutlineAction, Pill, PortalCard, PortalPage, SectionLabel, type PillTone } from '../../components/portal/PortalUI';
import { portalStudent, type EnrollmentRecord } from '../../data/portalData';
import { useEnrollment, useSubjects } from '../../hooks/useData';
import { cn } from '../../lib/format';

const docTone: Record<EnrollmentRecord['documents'][number]['status'], PillTone> = {
  Issued: 'blue',
  Printed: 'teal',
  Valid: 'emerald',
};

export function EnrollmentPage() {
  const enrollment = useEnrollment();
  const portalSubjects = useSubjects();
  const totalUnits = portalSubjects.reduce((s, x) => s + x.units, 0);

  const details = [
    ['Enrollment No.', enrollment.number],
    ['Enrollment Date', enrollment.date],
    ['Enrollment Status', enrollment.status],
    ['Academic Year', portalStudent.academicYear],
    ['Semester', portalStudent.semester],
    ['Year Standing', portalStudent.yearLevel],
    ['Section', portalStudent.section],
  ];

  const contacts = [
    { role: 'Academic Adviser', name: portalStudent.adviser, note: 'For matters related to curriculum, subject load, and academic planning.' },
    { role: 'Registrar', name: portalStudent.registrar, note: 'For official school records, COR, TOR, and enrollment concerns.' },
  ];

  return (
    <PortalPage
      title="Enrollment Information"
      subtitle={`${portalStudent.semester} · ${portalStudent.academicYear}`}
      action={<OutlineAction icon={<Printer className="size-[13px]" />} onClick={() => window.print()}>Print COR</OutlineAction>}
    >
      <div id="print-area" className="space-y-6">
        {/* Status banner */}
        <div className="flex items-center gap-4 rounded-2xl bg-emerald-500 px-6 py-5">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white/20 text-white">
            <ClipboardCheck className="size-5" />
          </span>
          <div>
            <p className="text-sm leading-5 font-bold text-white">{enrollment.status}</p>
            <p className="text-xs leading-4 text-white/80">
              You are officially enrolled for {portalStudent.semester}, {portalStudent.academicYear}. Enrollment No.{' '}
              <span className="font-bold text-white">{enrollment.number}</span>
            </p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <PortalCard>
            <CardSection label="Enrollment Details" />
            <dl className="px-5 py-2">
              {details.map(([label, value], i) => (
                <div key={label} className={cn('flex items-center justify-between gap-4 py-2.5', i < details.length - 1 && 'border-b border-primary/5')}>
                  <dt className="text-[11px] leading-[16.5px] text-hint">{label}</dt>
                  <dd className="text-xs leading-4 font-semibold text-primary">{value}</dd>
                </div>
              ))}
            </dl>
          </PortalCard>

          <PortalCard className="flex flex-col">
            <CardSection label="Document Status" />
            <ul className="px-5 py-2">
              {enrollment.documents.map((d, i) => (
                <li key={d.name} className={cn('flex items-center justify-between gap-4 py-3', i < enrollment.documents.length - 1 && 'border-b border-primary/5')}>
                  <span className="text-xs leading-4 text-primary">{d.name}</span>
                  <Pill tone={docTone[d.status]} icon={<CheckCircle2 className="size-[9px]" />}>{d.status}</Pill>
                </li>
              ))}
            </ul>
            <p className="px-5 pt-2 pb-5 text-[10px] leading-[16.25px] text-hint">Claim your Class Card and COR at the Registrar’s Office. Bring a valid ID.</p>
          </PortalCard>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {contacts.map((c) => (
            <div key={c.role} className="rounded-2xl bg-primary px-5 py-5">
              <p className="text-[9px] leading-[13.5px] font-bold tracking-[0.9px] text-white/40 uppercase">{c.role}</p>
              <p className="mt-1 text-sm leading-5 font-semibold text-white">{c.name}</p>
              <p className="mt-1.5 text-[11px] leading-[16.5px] text-white/50">{c.note}</p>
            </div>
          ))}
        </div>

        <PortalCard>
          <div className="flex items-center justify-between gap-3 px-6 py-4">
            <SectionLabel>Enrolled Subjects</SectionLabel>
            <span className="rounded-full bg-chip px-3 py-1 text-xs leading-4 font-bold text-primary">{totalUnits} units</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] text-left">
              <thead>
                <tr className="bg-[#f8fafd] text-[10px] leading-[15px] font-bold tracking-[0.5px] text-hint uppercase">
                  <th className="w-[52px] py-3 pl-5" aria-label="Color" />
                  <th className="py-3 pr-4">Code</th>
                  <th className="py-3 pr-4">Subject Title</th>
                  <th className="py-3 pr-4">Type</th>
                  <th className="py-3 pr-4 text-center">Units</th>
                  <th className="py-3 pr-4">Schedule</th>
                  <th className="py-3 pr-4">Instructor</th>
                  <th className="py-3 pr-6">Room</th>
                </tr>
              </thead>
              <tbody>
                {portalSubjects.map((s) => (
                  <tr key={s.code} className="h-[65px] border-b border-primary/5">
                    <td className="py-2 pl-5"><ColorBar color={s.color} className="h-8 w-[3px]" /></td>
                    <td className="py-2 pr-4 font-mono text-xs leading-4 font-bold text-primary">{s.code}</td>
                    <td className="max-w-[200px] py-2 pr-4 text-sm leading-5 text-primary">{s.title}</td>
                    <td className="py-2 pr-4"><Pill tone={s.type === 'Lab' ? 'teal' : 'blue'} bordered={false}>{s.type}</Pill></td>
                    <td className="py-2 pr-4 text-center text-sm leading-5 font-bold text-primary">{s.units}</td>
                    <td className="max-w-[140px] py-2 pr-4 font-mono text-xs leading-4 text-primary">{s.scheduleLabel}</td>
                    <td className="py-2 pr-4 text-xs leading-4 text-muted-foreground">{s.instructor}</td>
                    <td className="max-w-[140px] py-2 pr-6 text-xs leading-4 text-muted-foreground">{s.room}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-[#f8fafd] font-bold text-primary">
                  <td className="py-4 pl-5 text-xs leading-4" colSpan={4}>Total</td>
                  <td className="py-4 pr-4 text-center text-sm leading-5">{totalUnits}</td>
                  <td colSpan={3} />
                </tr>
              </tfoot>
            </table>
          </div>
        </PortalCard>

        <InfoNote>
          This enrollment record is for {portalStudent.semester}, {portalStudent.academicYear}. Any changes to subject load must be approved by your Academic Adviser and submitted to the Registrar within the prescribed add/drop period.
        </InfoNote>
      </div>
    </PortalPage>
  );
}
