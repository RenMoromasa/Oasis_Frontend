import { Info } from 'lucide-react';
import { GradeBar, PortalCard, PortalPage, SectionLabel, ratingStyles } from '../../components/portal/PortalUI';
import { portalStudent, ratingFor } from '../../data/portalData';
import { useGrades, useSubjects } from '../../hooks/useData';
import { cn } from '../../lib/format';

export function GradesPage() {
  const portalSubjects = useSubjects();
  const { currentGrades, gradingScale } = useGrades();
  const rows = portalSubjects.map((s) => {
    const g = currentGrades.find((x) => x.code === s.code)!;
    // Final grade shows the latest released period until finals are posted.
    const latest = g.finals ?? g.midterm ?? g.prelim;
    return { ...s, ...g, latest };
  });

  const released = rows.filter((r) => r.latest !== null);
  const totalUnits = rows.reduce((sum, r) => sum + r.units, 0);
  const releasedUnits = released.reduce((sum, r) => sum + r.units, 0);
  const gwa = releasedUnits ? released.reduce((sum, r) => sum + (r.latest ?? 0) * r.units, 0) / releasedUnits : 0;
  const period = rows.some((r) => r.finals !== null) ? 'Finals' : rows.some((r) => r.midterm !== null) ? 'Midterm' : 'Prelim';

  const stats = [
    { value: rows.length, label: 'Subjects Enrolled' },
    { value: totalUnits, label: 'Total Units' },
    { value: released.length, label: 'Grades Released' },
    { value: rows.length - released.length, label: 'Pending' },
  ];

  return (
    <PortalPage title="Grades" subtitle={`${portalStudent.semester} · ${portalStudent.academicYear} · ${portalStudent.programName}`}>
      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl bg-primary px-6 py-6">
          <p className="text-[10px] leading-[15px] font-bold tracking-[1px] text-white/40 uppercase">General Weighted Average</p>
          <p className="mt-2 font-display text-5xl leading-[48px] font-bold text-white">{gwa.toFixed(2)}</p>
          <p className="mt-1 text-sm leading-5 font-semibold text-accent">{ratingFor(gwa)}</p>
          <p className="mt-0.5 text-[10px] leading-[15px] text-white/40">{period} period only</p>
        </div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-4 rounded-2xl border border-primary/[0.07] bg-white px-6 py-6 md:col-span-2">
          {stats.map((s) => (
            <div key={s.label}>
              <p className="font-display text-2xl leading-8 font-bold text-primary">{s.value}</p>
              <p className="text-[11px] leading-[16.5px] text-hint">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      <PortalCard className="mb-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-primary/[0.07] px-6 py-4">
          <p className="text-sm leading-5 font-semibold text-primary">Subject Grades</p>
          <p className="flex items-center gap-1.5 text-[10px] leading-[15px] text-hint">
            <Info className="size-3" /> Midterm &amp; Final grades will be posted after each exam period
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left">
            <thead>
              <tr className="border-b border-primary/[0.06] bg-[#f8fafd] text-[10px] leading-[15px] font-bold tracking-[0.5px] text-hint uppercase">
                <th className="py-3 pr-4 pl-6">Subject Code</th>
                <th className="py-3 pr-4">Subject Title</th>
                <th className="py-3 pr-4 text-center">Units</th>
                <th className="py-3 pr-4 text-center">Prelim</th>
                <th className="py-3 pr-4 text-center">Midterm</th>
                <th className="py-3 pr-4 text-center">Final Grade</th>
                <th className="py-3 pr-6">Rating</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const rating = r.latest !== null ? ratingFor(r.latest) : null;
                const style = rating ? ratingStyles[rating] : null;
                const cell = (v: number | null) =>
                  v === null ? <span className="text-sm leading-5 text-slate-300">—</span> : <span className={cn('text-base leading-6 font-bold', ratingStyles[ratingFor(v)].text)}>{v}</span>;
                return (
                  <tr key={r.code} className="h-[59px] border-b border-primary/5">
                    <td className="py-2 pr-4 pl-6 font-mono text-xs leading-4 font-bold text-primary">{r.code}</td>
                    <td className="w-[287px] py-2 pr-10">
                      <p className="text-sm leading-5 text-primary">{r.title}</p>
                      {style && <GradeBar value={r.latest ?? 0} barClass={style.bar} className="mt-0.5" />}
                    </td>
                    <td className="py-2 pr-4 text-center text-xs leading-4 text-muted-foreground">{r.units}</td>
                    <td className="py-2 pr-4 text-center">{cell(r.prelim)}</td>
                    <td className="py-2 pr-4 text-center">{cell(r.midterm)}</td>
                    <td className="py-2 pr-4 text-center">{cell(r.latest)}</td>
                    <td className="py-2 pr-6">
                      {rating && style ? (
                        <span className={cn('rounded-full px-2.5 py-0.5 text-[10px] leading-[15px] font-semibold', style.pill)}>{rating}</span>
                      ) : (
                        <span className="text-[10px] text-hint">Not yet posted</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="bg-[#f8fafd]">
                <td className="py-4 pl-6 text-xs leading-4 font-bold text-primary" colSpan={2}>General Weighted Average ({period})</td>
                <td className="py-4 pr-4 text-center text-xs leading-4 font-bold text-primary">{totalUnits}</td>
                <td colSpan={3} />
                <td className="py-4 pr-6 text-sm leading-5 font-bold text-link">{gwa.toFixed(2)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </PortalCard>

      <div className="rounded-2xl border border-primary/[0.07] bg-white px-5 py-5">
        <SectionLabel>Grading Scale</SectionLabel>
        <div className="mt-3 flex flex-wrap gap-2">
          {gradingScale.map((g) => (
            <span key={g.rating} className={cn('rounded-full px-3 py-1.5 text-[11px] leading-[16.5px] font-semibold', ratingStyles[g.rating].scale)}>
              {g.range} <span className="opacity-60">·</span> {g.rating}
            </span>
          ))}
        </div>
      </div>
    </PortalPage>
  );
}
