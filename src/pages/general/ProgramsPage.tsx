import { useState, type ComponentType } from 'react';
import { Award, BookOpen, ChevronRight, Clock, DollarSign, FileText, Link2, Printer } from 'lucide-react';
import { Em, PageHero, Wrap } from '../../components/general/PublicUI';
import { Modal } from '../../components/ui/Modal';
import { programs } from '../../data/mockData';
import { feeGroups } from '../../data/portalData';
import { DOWN_PAYMENT } from '../../data/siteData';
import { cn, peso } from '../../lib/format';
import { navigate, useLocation } from '../../lib/router';
import type { Course, Program, ProgramCode } from '../../types/oasis';

type Tab = 'overview' | 'curriculum' | 'fees' | 'prospectus';

const tabs: { id: Tab; label: string; icon: ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Overview', icon: BookOpen },
  { id: 'curriculum', label: 'Curriculum', icon: FileText },
  { id: 'fees', label: 'Tuition & Fees', icon: DollarSign },
  { id: 'prospectus', label: 'Prospectus', icon: Award },
];

const unitsOf = (p: Program) => p.curriculum.flatMap((t) => t.courses).reduce((s, c) => s + c.units, 0);
const years = (p: Program) => p.duration.split(' ·')[0].replace(' Years', '-Year Program');

export function ProgramsPage() {
  const { path, query } = useLocation();
  const code: ProgramCode = path.split('/')[2]?.toUpperCase() === 'AVT' ? 'AVT' : 'AMT';
  const tabParam = query.get('tab') as Tab | null;
  const [tab, setTab] = useState<Tab>(tabParam && tabs.some((t) => t.id === tabParam) ? tabParam : 'overview');
  const [course, setCourse] = useState<Course | null>(null);

  const program = programs.find((p) => p.code === code)!;
  const allCourses = program.curriculum.flatMap((t) => t.courses);
  const totalUnits = unitsOf(program);
  const feesTotal = feeGroups.flatMap((g) => g.items).reduce((s, i) => s + i.amount, 0);

  return (
    <>
      <PageHero crumb="Programs" title={<>Academic <Em>Programs</Em></>} subtitle="Two-year, CAAP-aligned technical programs with hands-on hangar and avionics shop training." />

      <Wrap className="grid gap-8 py-12 lg:grid-cols-[280px_1fr]">
        {/* Program picker */}
        <aside className="space-y-3">
          <p className="pb-1 text-[10px] leading-[15px] font-semibold tracking-[1px] text-primary uppercase">Our Programs</p>
          {programs.map((p) => {
            const active = p.code === code;
            return (
              <button
                key={p.code}
                onClick={() => navigate(`/programs/${p.code}`)}
                aria-current={active}
                className={cn('w-full rounded-md border p-4 text-left transition-colors', active ? 'border-link bg-navy-50' : 'border-primary/10 bg-white hover:border-primary/25')}
              >
                <p className="flex items-center gap-2 text-[11px] leading-4 font-semibold tracking-[1px] text-primary uppercase">
                  <span className={cn('size-1.5 rounded-full', active ? 'bg-primary' : 'bg-link')} /> {p.tag}
                </p>
                <p className="pt-1.5 text-[15px] leading-5 font-semibold text-primary">{p.name}</p>
                <p className="flex items-center gap-3 pt-2 text-[11px] text-link">
                  <span className="flex items-center gap-1"><Clock className="size-3" /> {years(p)}</span>
                  <span className="flex items-center gap-1"><BookOpen className="size-3" /> {unitsOf(p)} units</span>
                </p>
              </button>
            );
          })}
          <div className="rounded-md border border-amber-200 bg-[#fef7ea] p-4 text-xs leading-5 text-muted-foreground">
            Both programs are <strong className="text-primary">2-year technical courses</strong> recognized by CHED and accredited as CAAP licensure pathways.
          </div>
        </aside>

        {/* Program detail */}
        <div className="min-w-0">
          <div className="flex min-h-[224px] flex-col justify-end rounded-md bg-primary p-6">
            <p className="text-[11px] font-semibold tracking-[1px] text-white/80 uppercase">{program.tag}</p>
            <h2 className="font-display pt-2 text-[26px] leading-8 font-light text-white">{program.name}</h2>
            <p className="flex flex-wrap items-center gap-4 pt-2 text-xs text-white/60">
              <span className="flex items-center gap-1"><Clock className="size-3" /> {years(program)}</span>
              <span className="flex items-center gap-1"><BookOpen className="size-3" /> {totalUnits} total units</span>
            </p>
          </div>

          <div className="mt-4 flex gap-1 overflow-x-auto overflow-y-hidden border-b border-primary/10" role="tablist">
            {tabs.map((t) => (
              <button
                key={t.id}
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={cn(
                  '-mb-px flex items-center gap-2 border-b-2 px-4 py-3 text-[15px] whitespace-nowrap',
                  tab === t.id ? 'border-accent font-semibold text-primary' : 'border-transparent text-link hover:text-primary',
                )}
              >
                <t.icon className="size-3.5" /> {t.label}
              </button>
            ))}
          </div>

          <div className="pt-6">
            {tab === 'overview' && (
              <div className="animate-fade-in">
                <p className="text-sm leading-6 text-muted-foreground">{program.shortDescription}</p>
                <div className="grid gap-8 pt-6 md:grid-cols-2">
                  <div>
                    <p className="text-sm font-semibold text-primary">Program Outcomes</p>
                    <ul className="space-y-2 pt-3">
                      {program.outcomes.map((o) => (
                        <li key={o} className="flex gap-2.5 text-sm leading-5 text-muted-foreground"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" /> {o}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-primary">Career Opportunities</p>
                    <ul className="space-y-2 pt-3">
                      {program.careers.map((c) => (
                        <li key={c} className="flex gap-2.5 text-sm leading-5 text-muted-foreground"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-link" /> {c}</li>
                      ))}
                    </ul>
                  </div>
                </div>
                <button onClick={() => navigate('/licensure')} className="mt-8 flex w-full items-center justify-between gap-4 rounded-md bg-chip px-4 py-4 text-left hover:bg-navy-50">
                  <span>
                    <span className="block text-sm font-semibold text-primary">Licensure Examination</span>
                    <span className="block text-xs text-link">{program.licensure} — conducted by the Civil Aviation Authority of the Philippines</span>
                  </span>
                  <Award className="size-6 shrink-0 text-accent" />
                </button>
              </div>
            )}

            {tab === 'curriculum' && (
              <div className="animate-fade-in space-y-6">
                {program.curriculum.map((term) => {
                  const units = term.courses.reduce((s, c) => s + c.units, 0);
                  return (
                    <div key={`${term.yearLevel}-${term.semester}`} className="overflow-hidden rounded-md border border-primary/10">
                      <div className="flex items-center justify-between bg-chip px-4 py-3">
                        <p className="text-sm font-semibold text-primary">{term.yearLevel === 1 ? 'First' : 'Second'} Year · {term.semester}</p>
                        <span className="text-xs font-semibold text-link">{units} units</span>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[560px] text-sm">
                          <thead>
                            <tr className="text-[10px] tracking-[0.5px] text-hint uppercase">
                              <th className="px-4 py-2 text-left font-bold">Code</th>
                              <th className="px-2 py-2 text-left font-bold">Descriptive Title</th>
                              <th className="px-2 py-2 text-center font-bold">Lec</th>
                              <th className="px-2 py-2 text-center font-bold">Lab</th>
                              <th className="px-2 py-2 text-center font-bold">Units</th>
                              <th className="px-4 py-2 text-left font-bold">Pre-req</th>
                            </tr>
                          </thead>
                          <tbody>
                            {term.courses.map((c) => (
                              <tr key={c.code} onClick={() => setCourse(c)} className="cursor-pointer border-t border-primary/5 hover:bg-chip/60">
                                <td className="px-4 py-2.5 font-mono text-xs font-bold text-primary">{c.code}</td>
                                <td className="px-2 py-2.5 text-primary">{c.title}</td>
                                <td className="px-2 py-2.5 text-center text-muted-foreground">{c.lectureHours}</td>
                                <td className="px-2 py-2.5 text-center text-muted-foreground">{c.labHours}</td>
                                <td className="px-2 py-2.5 text-center font-bold text-primary">{c.units}</td>
                                <td className="px-4 py-2.5 text-xs text-muted-foreground">{c.prerequisites.join(', ') || '—'}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  );
                })}
                <p className="text-xs text-hint">Tip: click any subject to see its prerequisites and the subjects it unlocks.</p>
              </div>
            )}

            {tab === 'fees' && (
              <div className="animate-fade-in">
                <p className="text-sm leading-6 text-muted-foreground">Estimated fees for one semester with a regular 20-unit load. Your official assessment is issued upon admission.</p>
                <div className="mt-5 overflow-hidden rounded-md border border-primary/10">
                  {feeGroups.map((g) => (
                    <div key={g.category}>
                      <p className="bg-chip px-4 py-2 text-[11px] font-bold tracking-[0.5px] text-link uppercase">{g.category}</p>
                      {g.items.map((i) => (
                        <div key={i.label} className="flex justify-between gap-4 border-t border-primary/5 px-4 py-2.5 text-sm">
                          <span className="text-muted-foreground">{i.label}</span>
                          <span className="font-semibold text-primary">{peso(i.amount)}</span>
                        </div>
                      ))}
                    </div>
                  ))}
                  <div className="flex justify-between bg-primary px-4 py-3 text-sm font-bold">
                    <span className="text-white">Estimated Total per Semester</span>
                    <span className="text-accent">{peso(feesTotal)}</span>
                  </div>
                </div>
                <p className="mt-4 rounded-md border border-amber-200 bg-[#fef7ea] px-4 py-3 text-xs leading-5 text-muted-foreground">
                  A minimum down payment of <strong className="text-primary">{peso(DOWN_PAYMENT)}</strong> is required upon enrollment. The balance may be paid in installments over-the-counter, via GCash, or bank transfer.
                </p>
              </div>
            )}

            {tab === 'prospectus' && (
              <div className="animate-fade-in">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm text-muted-foreground">{program.curriculum.length} semesters · {allCourses.length} subjects · {totalUnits} units, plus on-the-job training.</p>
                  <button onClick={() => window.print()} className="flex items-center gap-2 rounded border border-link px-4 py-2 text-sm text-primary hover:bg-chip">
                    <Printer className="size-4" /> Print / Save as PDF
                  </button>
                </div>
                <div id="print-area" className="mt-5 grid gap-4 sm:grid-cols-2">
                  <p className="hidden text-lg font-bold print:block sm:col-span-2">{program.name} — Prospectus</p>
                  {program.curriculum.map((term) => (
                    <div key={`${term.yearLevel}${term.semester}`} className="rounded-md border border-primary/10 p-4">
                      <p className="text-xs font-bold tracking-[0.5px] text-link uppercase">{term.yearLevel === 1 ? '1st' : '2nd'} Year · {term.semester}</p>
                      <ul className="space-y-1 pt-3">
                        {term.courses.map((c) => (
                          <li key={c.code} className="flex justify-between gap-3 text-xs">
                            <span className="text-primary"><span className="font-mono font-bold">{c.code}</span> {c.title}</span>
                            <span className="shrink-0 text-muted-foreground">{c.units} u</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
                <button onClick={() => navigate('/admissions/apply')} className="mt-6 flex items-center gap-2 rounded bg-accent px-5 py-3 text-sm font-semibold text-primary hover:bg-gold-300">
                  Apply for {program.tag} <ChevronRight className="size-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </Wrap>

      <Modal
        open={course !== null}
        onClose={() => setCourse(null)}
        title={course ? `${course.code} — ${course.title}` : ''}
        description={course ? `${course.lectureHours} lec hrs · ${course.labHours} lab hrs · ${course.units} units` : ''}
        icon={<Link2 className="size-5" />}
      >
        {course && (
          <div className="space-y-4 text-sm">
            <div>
              <p className="font-semibold text-primary">Prerequisites</p>
              <p className="pt-1 text-muted-foreground">{course.prerequisites.length ? course.prerequisites.map((p) => `${p} (${allCourses.find((c) => c.code === p)?.title ?? '—'})`).join(', ') : 'None'}</p>
            </div>
            <div>
              <p className="font-semibold text-primary">Required for</p>
              <p className="pt-1 text-muted-foreground">
                {allCourses.filter((c) => c.prerequisites.includes(course.code)).map((c) => `${c.code} ${c.title}`).join(', ') || 'Not a prerequisite of other subjects'}
              </p>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
