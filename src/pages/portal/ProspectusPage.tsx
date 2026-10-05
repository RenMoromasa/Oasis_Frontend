import { useState } from 'react';
import { ArrowRight, CheckCircle2, Circle, Clock } from 'lucide-react';
import { PortalPage } from '../../components/portal/PortalUI';
import { portalStudent, type ProspectusTerm } from '../../data/portalData';
import { useAcademicHistory } from '../../hooks/useData';
import { cn } from '../../lib/format';

const dotClass: Record<ProspectusTerm['status'], string> = {
  Completed: 'bg-emerald-500',
  Current: 'bg-link',
  Upcoming: 'bg-slate-300',
};

export function ProspectusPage() {
  const { records: academicRecords, prospectus } = useAcademicHistory();
  /** Grade lookup for completed subjects (from Academic Records). */
  const gradeOf = (code: string) => academicRecords.flatMap((t) => t.subjects).find((s) => s.code === code)?.grade ?? null;
  const [open, setOpen] = useState<string | null>(null);

  const all = prospectus.flatMap((t) => t.subjects.map((s) => ({ ...s, status: t.status })));
  const totalUnits = all.reduce((s, x) => s + x.units, 0);
  const earned = all.filter((s) => s.status === 'Completed').reduce((s, x) => s + x.units, 0);
  const pct = Math.round((earned / totalUnits) * 100);
  const counts = {
    completed: all.filter((s) => s.status === 'Completed').length,
    inProgress: all.filter((s) => s.status === 'Current').length,
    remaining: all.filter((s) => s.status === 'Upcoming').length,
  };

  return (
    <PortalPage width="narrow" title="Prospectus" subtitle={portalStudent.programName}>
      <div className="mb-6 rounded-2xl bg-primary px-6 py-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-[10px] leading-[15px] font-bold tracking-[1px] text-white/40 uppercase">Overall Progress</p>
            <p className="mt-1 font-display font-bold text-white">
              <span className="text-3xl leading-9">{earned}</span>
              <span className="text-lg leading-7 font-normal text-white/40"> / {totalUnits} units</span>
            </p>
          </div>
          <p className="text-lg leading-7 font-bold text-accent">{pct}%</p>
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full rounded-full bg-accent transition-all duration-700" style={{ width: `${pct}%` }} />
        </div>
        <div className="mt-5 flex gap-6">
          {[
            { v: counts.completed, l: 'Completed', c: 'text-emerald-400' },
            { v: counts.inProgress, l: 'In Progress', c: 'text-[#6fa8e8]' },
            { v: counts.remaining, l: 'Remaining', c: 'text-white/40' },
          ].map((s) => (
            <div key={s.l}>
              <p className={cn('text-lg leading-7 font-bold', s.c)}>{s.v}</p>
              <p className="text-[9px] leading-[13.5px] tracking-[0.9px] text-white/30 uppercase">{s.l}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {prospectus.map((term) => {
          const units = term.subjects.reduce((s, x) => s + x.units, 0);
          const done = term.status === 'Completed' ? term.subjects.length : 0;
          const isOpen = open === term.id;
          return (
            <div
              key={term.id}
              className={cn(
                'overflow-hidden rounded-2xl border bg-white shadow-sm',
                term.status === 'Current' ? 'border-link/30 ring-1 ring-link/10' : 'border-primary/[0.07]',
              )}
            >
              <button onClick={() => setOpen(isOpen ? null : term.id)} aria-expanded={isOpen} className="flex w-full items-center gap-4 px-6 py-[18px] text-left hover:bg-slate-50/50">
                <span className={cn('size-2 shrink-0 rounded-full', dotClass[term.status])} />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm leading-5 font-semibold text-primary">{term.label}</span>
                  <span className="block text-[10px] leading-[15px] text-hint">
                    {done}/{term.subjects.length} subjects · {units} units
                    {term.status === 'Current' && <span className="font-semibold text-link"> · Current</span>}
                  </span>
                </span>
                <ArrowRight className={cn('size-3.5 shrink-0 text-hint transition-transform', isOpen && 'rotate-90')} />
              </button>
              {isOpen && (
                <ul className="animate-fade-in divide-y divide-primary/5 border-t border-primary/[0.06]">
                  {term.subjects.map((s) => {
                    const grade = term.status === 'Completed' ? gradeOf(s.code) : null;
                    return (
                      <li key={s.code} className="flex items-center gap-4 px-6 py-3">
                        {term.status === 'Completed' ? (
                          <CheckCircle2 className="size-3.5 shrink-0 text-emerald-500" />
                        ) : term.status === 'Current' ? (
                          <Clock className="size-3.5 shrink-0 text-link" />
                        ) : (
                          <Circle className="size-3.5 shrink-0 text-slate-300" />
                        )}
                        <span className="w-16 shrink-0 font-mono text-[11px] font-bold text-primary">{s.code}</span>
                        <span className="min-w-0 flex-1 text-xs leading-4 text-primary">{s.title}</span>
                        {grade !== null && <span className="text-xs font-bold text-emerald-600">{grade}</span>}
                        <span className="w-14 shrink-0 text-right text-[11px] text-muted-foreground">{s.units} units</span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </PortalPage>
  );
}
