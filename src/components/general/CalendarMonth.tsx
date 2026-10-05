import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../../lib/format';
import type { CalendarEvent, CalendarEventType } from '../../types/oasis';
import { Tooltip } from '../ui/Tooltip';

// Colors follow the Figma School Calendar legend (Academic, Holiday, Exam, Activity, Enrollment).
export const eventTypeStyles: Record<CalendarEventType, { dot: string; chip: string; label: string }> = {
  Academic: { dot: 'bg-blue-500', chip: 'bg-blue-50 text-blue-700 ring-blue-600/20', label: 'Academic' },
  Holiday: { dot: 'bg-red-500', chip: 'bg-red-50 text-red-700 ring-red-600/20', label: 'Holiday' },
  Examination: { dot: 'bg-amber-500', chip: 'bg-amber-50 text-amber-700 ring-amber-600/25', label: 'Exam' },
  Event: { dot: 'bg-green-500', chip: 'bg-green-50 text-green-700 ring-green-600/20', label: 'Activity' },
  Enrollment: { dot: 'bg-purple-500', chip: 'bg-purple-50 text-purple-700 ring-purple-600/20', label: 'Enrollment' },
  Licensure: { dot: 'bg-accent', chip: 'bg-gold-50 text-gold-700 ring-gold-500/30', label: 'Licensure' },
};

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const isoOf = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Returns true when an event (possibly multi-day) covers the given ISO date. */
export const eventCovers = (e: CalendarEvent, iso: string) => iso >= e.start && iso <= (e.end ?? e.start);

interface CalendarMonthProps {
  events: CalendarEvent[];
  initialMonth?: Date;
  selected?: string;
  onSelect?: (iso: string) => void;
  compact?: boolean;
  today?: string;
  hideLegend?: boolean;
}

export function CalendarMonth({ events, initialMonth = new Date(2026, 8, 1), selected, onSelect, compact, today = '2026-09-30', hideLegend }: CalendarMonthProps) {
  const [cursor, setCursor] = useState(new Date(initialMonth.getFullYear(), initialMonth.getMonth(), 1));

  const cells = useMemo(() => {
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const start = new Date(first);
    start.setDate(first.getDate() - first.getDay());
    return Array.from({ length: 42 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  }, [cursor]);

  const monthLabel = cursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm font-bold text-navy-950">{monthLabel}</p>
        <div className="flex gap-1">
          <Tooltip content="Previous month" labelOnly>
            <button onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))} className="grid size-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-100" aria-label="Previous month">
              <ChevronLeft className="size-4" />
            </button>
          </Tooltip>
          <Tooltip content="Next month" labelOnly>
            <button onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))} className="grid size-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-100" aria-label="Next month">
              <ChevronRight className="size-4" />
            </button>
          </Tooltip>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold uppercase tracking-wider text-slate-400">
        {WEEKDAYS.map((d) => <div key={d} className="py-1">{compact ? d[0] : d}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((d) => {
          const iso = isoOf(d);
          const inMonth = d.getMonth() === cursor.getMonth();
          const dayEvents = events.filter((e) => eventCovers(e, iso));
          const isSelected = selected === iso;
          const isToday = iso === today;
          return (
            <button
              key={iso}
              onClick={() => onSelect?.(iso)}
              className={cn(
                'relative flex flex-col items-center rounded-xl border text-sm transition-colors',
                compact ? 'h-10 justify-center' : 'h-20 items-stretch p-1.5 text-left',
                inMonth ? 'border-slate-100 bg-white text-slate-700 hover:border-navy-200' : 'border-transparent bg-slate-50/60 text-slate-300',
                isSelected && 'border-navy-500 bg-navy-50 ring-2 ring-navy-100',
              )}
            >
              <span className={cn('text-xs font-semibold', isToday && 'grid size-6 place-items-center rounded-full bg-gold-400 text-navy-950', !compact && 'self-start')}>
                {d.getDate()}
              </span>
              {compact ? (
                dayEvents.length > 0 && (
                  <span className="absolute bottom-1 flex gap-0.5">
                    {dayEvents.slice(0, 3).map((e) => <span key={e.id} className={cn('size-1 rounded-full', eventTypeStyles[e.type].dot)} />)}
                  </span>
                )
              ) : (
                <span className="mt-1 space-y-0.5 overflow-hidden">
                  {dayEvents.slice(0, 2).map((e) => (
                    <span key={e.id} className={cn('block truncate rounded px-1 py-px text-[10px] font-semibold ring-1 ring-inset', eventTypeStyles[e.type].chip, !inMonth && 'opacity-40')}>
                      {e.title}
                    </span>
                  ))}
                  {dayEvents.length > 2 && <span className="block text-[10px] text-slate-400">+{dayEvents.length - 2} more</span>}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {!hideLegend && (
        <div className="mt-3 flex flex-wrap gap-3">
          {(Object.keys(eventTypeStyles) as CalendarEventType[]).map((t) => (
            <span key={t} className="flex items-center gap-1.5 text-[11px] text-slate-500">
              <span className={cn('size-2 rounded-full', eventTypeStyles[t].dot)} /> {eventTypeStyles[t].label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
