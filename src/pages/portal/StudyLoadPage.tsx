import { BookOpen, FlaskConical, Printer } from 'lucide-react';
import { ColorBar, OutlineAction, PortalCard, PortalPage } from '../../components/portal/PortalUI';
import { portalStudent } from '../../data/portalData';
import { useSubjects } from '../../hooks/useData';
import { cn } from '../../lib/format';

export function StudyLoadPage() {
  const portalSubjects = useSubjects();
  const totalUnits = portalSubjects.reduce((s, x) => s + x.units, 0);
  const lectureUnits = portalSubjects.filter((s) => s.type === 'Lecture').reduce((s, x) => s + x.units, 0);
  const labUnits = totalUnits - lectureUnits;

  const stats = [
    { value: totalUnits, label: 'Total Units', cls: 'bg-primary text-white' },
    { value: lectureUnits, label: 'Lecture Units', cls: 'bg-blue-50 text-link' },
    { value: labUnits, label: 'Lab Units', cls: 'bg-teal-50 text-teal-700' },
    { value: portalSubjects.length, label: 'Subjects', cls: 'bg-chip text-muted-foreground' },
  ];

  const info = [
    ['Student Name', portalStudent.fullName],
    ['Student ID', portalStudent.studentId],
    ['Program', portalStudent.program],
    ['Year / Section', `${portalStudent.yearLevel} · ${portalStudent.section}`],
    ['Semester', portalStudent.semester],
    ['Academic Year', portalStudent.academicYear],
    ['Status', portalStudent.status],
    ['Adviser', portalStudent.adviser],
  ];

  return (
    <PortalPage
      title="Study Load"
      subtitle={`${portalStudent.semester} · ${portalStudent.academicYear}`}
      action={<OutlineAction icon={<Printer className="size-[13px]" />} onClick={() => window.print()}>Print COR</OutlineAction>}
    >
      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className={cn('rounded-2xl px-4 py-[18px] text-center', s.cls)}>
            <p className="font-display text-3xl leading-9 font-bold">{s.value}</p>
            <p className="text-[11px] leading-[16.5px] opacity-70">{s.label}</p>
          </div>
        ))}
      </div>

      <div id="print-area">
        <PortalCard>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-4 border-b border-primary/[0.07] bg-[#f8fafd] px-6 py-5 md:grid-cols-4">
            {info.map(([label, value]) => (
              <div key={label}>
                <dt className="text-[9px] leading-3 font-bold tracking-[0.9px] text-hint uppercase">{label}</dt>
                <dd className="mt-1 text-xs leading-[16.5px] font-semibold text-primary">{value}</dd>
              </div>
            ))}
          </dl>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead>
                <tr className="border-b border-primary/[0.07] text-[10px] leading-[15px] font-bold tracking-[0.5px] text-hint uppercase">
                  <th className="w-[56px] py-3 pl-6" aria-label="Color" />
                  <th className="py-3 pr-4">Subject Code</th>
                  <th className="py-3 pr-4">Subject Title</th>
                  <th className="py-3 pr-4">Type</th>
                  <th className="py-3 pr-4 text-center">Units</th>
                  <th className="py-3 pr-4">Instructor</th>
                  <th className="py-3 pr-4">Schedule</th>
                  <th className="py-3 pr-6">Room</th>
                </tr>
              </thead>
              <tbody>
                {portalSubjects.map((s) => (
                  <tr key={s.code} className="h-24 border-b border-primary/5 last:border-b-0">
                    <td className="py-3 pl-6"><ColorBar color={s.color} className="h-10" /></td>
                    <td className="py-3 pr-4 font-mono text-xs leading-4 font-bold text-primary">{s.code}</td>
                    <td className="max-w-[190px] py-3 pr-4 text-sm leading-5 text-primary">{s.title}</td>
                    <td className="py-3 pr-4">
                      <span className={cn('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] leading-[15px] font-semibold', s.type === 'Lab' ? 'bg-teal-50 text-teal-700' : 'bg-blue-50 text-blue-700')}>
                        {s.type === 'Lab' ? <FlaskConical className="size-[9px]" /> : <BookOpen className="size-[9px]" />}
                        {s.type}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-center text-sm leading-5 font-bold text-primary">{s.units}</td>
                    <td className="py-3 pr-4 text-xs leading-4 text-muted-foreground">{s.instructor}</td>
                    <td className="max-w-[124px] py-3 pr-4 font-mono text-xs leading-4 text-primary">{s.scheduleLabel}</td>
                    <td className="max-w-[140px] py-3 pr-6 text-xs leading-4 text-muted-foreground">{s.room}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-primary/[0.08] bg-[#f8fafd] font-bold text-primary">
                  <td className="py-4 pl-6 text-xs leading-4" colSpan={4}>Total Units</td>
                  <td className="py-4 pr-4 text-center text-sm leading-5">{totalUnits}</td>
                  <td colSpan={3} />
                </tr>
              </tfoot>
            </table>
          </div>

          <p className="border-t border-primary/5 bg-[#f8fafd] px-6 py-3 text-[10px] leading-[15px] text-hint">
            This is an unofficial copy of your Certificate of Registration (COR). For the official document, visit the Registrar’s Office.
          </p>
        </PortalCard>
      </div>
    </PortalPage>
  );
}
