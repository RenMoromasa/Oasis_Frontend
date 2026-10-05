import { useMemo, useState } from 'react';
import { CalendarClock, ClipboardList, FileText } from 'lucide-react';
import { Pill, PortalCard, PortalPage } from '../../components/portal/PortalUI';
import { EmptyState } from '../../components/ui/Card';
import { PORTAL_TODAY, portalStudent } from '../../data/portalData';
import { usePortalEvents, useSubjects } from '../../hooks/useData';
import { cn } from '../../lib/format';

type Filter = 'Upcoming' | 'Past';

const longDate = (s: string) => new Date(`${s}T00:00:00`).toLocaleDateString('en-US', { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' });

export function AssessmentsPage() {
  const portalEvents = usePortalEvents();
  const portalSubjects = useSubjects();
  const [filter, setFilter] = useState<Filter>('Upcoming');

  /** Quizzes, exams and graded submissions — derived from the academic calendar. */
  const assessments = useMemo(
    () =>
      portalEvents
        .filter((e) => e.type === 'Exam / Assessment' || e.type === 'Submission Deadline')
        .map((e) => {
          const subject = portalSubjects.find((s) => e.title.includes(s.code));
          return { ...e, subject, kind: e.type === 'Exam / Assessment' ? 'Exam / Quiz' : 'Submission' };
        }),
    [portalEvents, portalSubjects],
  );
  const list = assessments.filter((a) => (filter === 'Upcoming' ? a.date >= PORTAL_TODAY : a.date < PORTAL_TODAY));

  return (
    <PortalPage width="narrow" title="Assessments" subtitle={`Quizzes, examinations, and submissions · ${portalStudent.semester}`}>
      <div className="mb-5 flex gap-2" role="tablist">
        {(['Upcoming', 'Past'] as Filter[]).map((f) => (
          <button
            key={f}
            role="tab"
            aria-selected={filter === f}
            onClick={() => setFilter(f)}
            className={cn('rounded-full px-4 py-2 text-xs leading-4 font-semibold transition-colors', filter === f ? 'bg-primary text-white' : 'bg-chip text-muted-foreground hover:bg-primary/10')}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {list.length === 0 && (
          <PortalCard>
            <EmptyState icon={<ClipboardList className="size-5" />} title={`No ${filter.toLowerCase()} assessments`} />
          </PortalCard>
        )}
        {list.map((a) => (
          <PortalCard key={a.id} className="flex items-center gap-4 px-6 py-5">
            <span className="w-1.5 self-stretch rounded-full" style={{ backgroundColor: a.subject?.color ?? '#94a3b8' }} />
            <span className={cn('grid size-8 shrink-0 place-items-center rounded-md border', a.kind === 'Submission' ? 'border-amber-200 bg-amber-50 text-amber-600' : 'border-red-200 bg-red-50 text-red-600')}>
              {a.kind === 'Submission' ? <FileText className="size-3.5" /> : <ClipboardList className="size-3.5" />}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm leading-5 font-semibold text-primary">{a.title}</p>
              <p className="text-[10px] leading-[15px] text-hint">{a.subject ? `${a.subject.code} · ${a.subject.title}` : 'All subjects'}</p>
              <p className="mt-1 flex items-center gap-1 text-[11px] leading-4 text-muted-foreground">
                <CalendarClock className="size-3" /> {longDate(a.date)}
              </p>
            </div>
            <Pill tone={a.kind === 'Submission' ? 'amber' : 'red'}>{a.kind}</Pill>
          </PortalCard>
        ))}
      </div>
    </PortalPage>
  );
}
