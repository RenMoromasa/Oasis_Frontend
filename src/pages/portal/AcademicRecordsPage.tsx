import { useState } from 'react';
import { Award, ChevronDown, Download, FileText, TrendingUp } from 'lucide-react';
import { GradeBar, OutlineAction, PortalCard, PortalPage, ratingStyles } from '../../components/portal/PortalUI';
import { portalStudent, ratingFor, termGwa, type RecordTerm } from '../../data/portalData';
import { useAcademicHistory } from '../../hooks/useData';
import { cn } from '../../lib/format';

export function AcademicRecordsPage() {
  const { records: academicRecords, prospectus } = useAcademicHistory();
  const [open, setOpen] = useState<string[]>([academicRecords[0].id]);
  const toggle = (id: string) => setOpen((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));

  const completed = academicRecords.filter((t) => t.status === 'Completed');
  const earnedSubjects = completed.flatMap((t) => t.subjects);
  const unitsEarned = earnedSubjects.reduce((s, x) => s + x.units, 0);
  const cumulative = termGwa(earnedSubjects);
  const programUnits = prospectus.flatMap((t) => t.subjects).reduce((s, x) => s + x.units, 0);

  const stats = [
    { value: cumulative.toFixed(2), label: 'Cumulative GWA', hint: ratingFor(cumulative), cls: 'bg-primary text-white' },
    { value: unitsEarned, label: 'Units Earned', hint: `of ${programUnits} total`, cls: 'bg-blue-50 text-link' },
    { value: completed.length, label: 'Semesters', hint: 'Completed', cls: 'bg-teal-50 text-teal-700' },
    { value: portalStudent.studentId, label: 'Student No.', hint: portalStudent.program, cls: 'bg-chip text-muted-foreground' },
  ];

  return (
    <PortalPage
      title="Academic Records"
      subtitle={`Official academic history for ${portalStudent.fullName}`}
      action={<OutlineAction icon={<Download className="size-[13px]" />} onClick={() => window.print()}>Export TOR</OutlineAction>}
    >
      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className={cn('rounded-2xl px-5 py-5', s.cls)}>
            <p className="truncate font-display text-xl leading-[25px] font-bold">{s.value}</p>
            <p className="mt-1 text-[9px] leading-[13.5px] font-semibold tracking-[0.9px] uppercase opacity-60">{s.label}</p>
            <p className="text-[10px] leading-[15px] opacity-70">{s.hint}</p>
          </div>
        ))}
      </div>

      <div id="print-area" className="space-y-3">
        {academicRecords.map((term) => (
          <TermCard key={term.id} term={term} isOpen={open.includes(term.id)} onToggle={() => toggle(term.id)} />
        ))}
      </div>

      <p className="mt-8 text-center text-[10px] leading-[15px] text-hint">
        This is an unofficial record. For the official Transcript of Records (TOR), visit the Registrar’s Office.
      </p>
    </PortalPage>
  );
}

function TermCard({ term, isOpen, onToggle }: { term: RecordTerm; isOpen: boolean; onToggle: () => void }) {
  const inProgress = term.status === 'In Progress';
  const units = term.subjects.reduce((s, x) => s + x.units, 0);
  const passed = term.subjects.filter((s) => s.grade !== null && s.grade >= 75).length;
  const gwa = termGwa(term.subjects);

  return (
    <PortalCard>
      <button onClick={onToggle} aria-expanded={isOpen} className="flex w-full items-center gap-4 px-6 py-4 text-left hover:bg-slate-50/50">
        <FileText className="size-[15px] shrink-0 text-link" />
        <span className="min-w-0 flex-1">
          <span className="block text-sm leading-5 font-bold text-primary">{term.label}</span>
          <span className="block text-[11px] leading-[16.5px] text-hint">{term.academicYear}</span>
        </span>
        {inProgress ? (
          <span className="rounded-full border border-amber-300 bg-amber-50 px-2.5 py-1 text-[10px] leading-[15px] font-bold text-amber-700">In Progress</span>
        ) : (
          <>
            <span className="hidden items-center gap-1.5 text-xs leading-4 text-muted-foreground sm:flex">
              <TrendingUp className="size-3" /> {passed}/{term.subjects.length} Passed
            </span>
            <span className="rounded-md bg-blue-50 px-3 py-0.5 text-sm leading-5 font-bold text-blue-700">GWA {gwa.toFixed(2)}</span>
          </>
        )}
        <ChevronDown className={cn('size-4 shrink-0 text-muted-foreground transition-transform', isOpen && 'rotate-180')} />
      </button>

      {isOpen && (
        <div className="animate-fade-in overflow-x-auto border-t border-primary/[0.06]">
          <table className="w-full min-w-[760px] text-left">
            <thead>
              <tr className="bg-[#f8fafd] text-[10px] leading-[15px] font-bold tracking-[1px] text-hint uppercase">
                <th className="py-3 pr-4 pl-6">Subject Code</th>
                <th className="py-3 pr-4">Subject Title</th>
                <th className="py-3 pr-4 text-center">Units</th>
                <th className="py-3 pr-4 text-center">Grade</th>
                <th className="py-3 pr-4">Rating</th>
                <th className="py-3 pr-6">Remarks</th>
              </tr>
            </thead>
            <tbody>
              {term.subjects.map((s) => {
                const rating = s.grade !== null ? ratingFor(s.grade) : null;
                const style = rating ? ratingStyles[rating] : null;
                return (
                  <tr key={s.code} className="h-[53.5px] border-b border-primary/[0.04]">
                    <td className="py-2 pr-4 pl-6 font-mono text-xs leading-4 font-bold text-primary">{s.code}</td>
                    <td className="py-2 pr-4 text-sm leading-5 text-primary">{s.title}</td>
                    <td className="py-2 pr-4 text-center text-sm leading-5 font-semibold text-primary">{s.units}</td>
                    <td className="py-2 pr-4 text-center">
                      {style ? (
                        <span className={cn('inline-block min-w-[38px] rounded-md px-2 text-sm leading-[21px] font-bold', style.box)}>{s.grade}</span>
                      ) : (
                        <span className="text-sm text-slate-300">—</span>
                      )}
                    </td>
                    <td className="w-[180px] py-2 pr-4">
                      {style && rating ? (
                        <>
                          <GradeBar value={s.grade ?? 0} barClass={style.bar} />
                          <p className="mt-0.5 text-[10px] leading-[15px] text-hint">{rating}</p>
                        </>
                      ) : (
                        <p className="text-[10px] leading-[15px] text-hint">Not yet graded</p>
                      )}
                    </td>
                    <td className="py-2 pr-6">
                      {s.grade === null ? (
                        <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] leading-[15px] font-semibold text-amber-700">Ongoing</span>
                      ) : s.grade >= 75 ? (
                        <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] leading-[15px] font-semibold text-emerald-700">Passed</span>
                      ) : (
                        <span className="rounded-full bg-red-50 px-2 py-0.5 text-[10px] leading-[15px] font-semibold text-red-700">Failed</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="bg-[#f8fafd]">
                <td className="py-3 pl-6" colSpan={2}>
                  <span className="flex items-center gap-2 text-xs leading-4 font-bold text-primary">
                    <Award className="size-3.5 text-accent" /> Term Summary
                  </span>
                </td>
                <td className="py-3 pr-4 text-center text-sm leading-5 font-bold text-primary">{units}</td>
                <td className="py-3 pr-4 text-center" colSpan={2}>
                  {inProgress ? (
                    <span className="text-xs text-hint">Grades pending</span>
                  ) : (
                    <span className="rounded-md bg-blue-50 px-3 py-0.5 text-sm leading-5 font-bold text-blue-700">GWA {gwa.toFixed(2)}</span>
                  )}
                </td>
                <td className="py-3 pr-6 text-xs leading-4 text-emerald-600">{inProgress ? '' : `${passed}/${term.subjects.length} Passed`}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </PortalCard>
  );
}
