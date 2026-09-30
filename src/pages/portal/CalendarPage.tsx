import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { PortalCard, PortalPage, SectionLabel } from '../../components/portal/PortalUI';
import { PORTAL_TODAY, portalEvents, portalStudent, type PortalEventType } from '../../data/portalData';
import { cn } from '../../lib/format';

const typeStyle: Record<PortalEventType, { dot: string; box: string }> = {
  'Exam / Assessment': { dot: 'bg-red-100', box: 'bg-red-100 text-red-700' },
  Holiday: { dot: 'bg-green-100', box: 'bg-green-100 text-green-700' },
  'Submission Deadline': { dot: 'bg-amber-100', box: 'bg-amber-100 text-amber-700' },
  'Activity / Event': { dot: 'bg-purple-100', box: 'bg-purple-100 text-purple-700' },
  Academic: { dot: 'bg-link/10', box: 'bg-link/10 text-link' },
};

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const iso = (y: number, m: number, d: number) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
const parse = (s: string) => new Date(`${s}T00:00:00`);
const longDate = (s: string) => parse(s).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
const shortDate = (s: string) => parse(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

export function CalendarPage() {
  const today = parse(PORTAL_TODAY);
  const [cursor, setCursor] = useState({ y: today.getFullYear(), m: today.getMonth() });
  const [selected, setSelected] = useState(PORTAL_TODAY);

  const cells = useMemo(() => {
    const lead = new Date(cursor.y, cursor.m, 1).getDay();
    const days = new Date(cursor.y, cursor.m + 1, 0).getDate();
    const list: (string | null)[] = [...Array<null>(lead).fill(null), ...Array.from({ length: days }, (_, i) => iso(cursor.y, cursor.m, i + 1))];
    while (list.length % 7) list.push(null);
    return list;
  }, [cursor]);

  const shift = (delta: number) => setCursor(({ y, m }) => {
    const d = new Date(y, m + delta, 1);
    return { y: d.getFullYear(), m: d.getMonth() };
  });

  const eventsOn = (d: string) => portalEvents.filter((e) => e.date === d);
  const selectedEvents = eventsOn(selected);
  const upcoming = portalEvents.filter((e) => e.date > PORTAL_TODAY).slice(0, 6);
  const monthLabel = new Date(cursor.y, cursor.m, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return (
    <PortalPage width="wide" title="Academic Calendar" subtitle={`${portalStudent.semester} · ${portalStudent.academicYear}`}>
      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <PortalCard>
          <div className="flex items-center justify-between border-b border-primary/[0.07] px-6 py-5">
            <button onClick={() => shift(-1)} className="rounded-md p-1.5 text-muted-foreground hover:bg-chip" aria-label="Previous month">
              <ChevronLeft className="size-4" />
            </button>
            <p className="font-display text-base leading-6 font-semibold text-primary">{monthLabel}</p>
            <button onClick={() => shift(1)} className="rounded-md p-1.5 text-muted-foreground hover:bg-chip" aria-label="Next month">
              <ChevronRight className="size-4" />
            </button>
          </div>

          <div className="grid grid-cols-7 border-b border-primary/[0.07]">
            {WEEKDAYS.map((d) => (
              <div key={d} className="py-3 text-center text-[10px] leading-[15px] tracking-[0.5px] text-hint uppercase">{d}</div>
            ))}
          </div>

          <div className="grid grid-cols-7">
            {cells.map((d, i) => {
              if (!d) return <div key={`blank-${i}`} className={cn('h-[88px] border-b border-primary/[0.07] sm:h-[129px]', i % 7 !== 6 && 'border-r')} />;
              const dayEvents = eventsOn(d);
              const isToday = d === PORTAL_TODAY;
              const isSelected = d === selected;
              return (
                <button
                  key={d}
                  onClick={() => setSelected(d)}
                  aria-pressed={isSelected}
                  aria-label={`${longDate(d)}${dayEvents.length ? `, ${dayEvents.length} event(s)` : ''}`}
                  className={cn(
                    'flex h-[88px] flex-col items-center gap-1.5 border-b border-primary/[0.07] pt-5 transition-colors sm:h-[129px]',
                    i % 7 !== 6 && 'border-r',
                    isSelected ? 'bg-navy-50' : 'hover:bg-slate-50',
                  )}
                >
                  <span className={cn('grid size-7 place-items-center rounded-full text-sm leading-5 font-medium', isToday ? 'bg-primary text-white' : 'text-primary')}>
                    {parse(d).getDate()}
                  </span>
                  {dayEvents.length > 0 && (
                    <span className="flex gap-1">
                      {dayEvents.map((e) => <span key={e.id} className={cn('size-1.5 rounded-full', typeStyle[e.type].dot)} />)}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="px-6 py-5">
            <SectionLabel>{longDate(selected)}</SectionLabel>
            {selectedEvents.length === 0 ? (
              <p className="mt-2 text-xs leading-4 text-hint">No events on this day.</p>
            ) : (
              <ul className="mt-2 space-y-2">
                {selectedEvents.map((e) => (
                  <li key={e.id} className="flex items-center gap-2 text-sm text-primary">
                    <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-semibold', typeStyle[e.type].box)}>{e.type}</span>
                    {e.title}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </PortalCard>

        <div className="space-y-4">
          <PortalCard className="px-5 py-5">
            <SectionLabel>Event Types</SectionLabel>
            <ul className="mt-3 space-y-2">
              {(Object.keys(typeStyle) as PortalEventType[]).map((t) => (
                <li key={t} className="flex items-center gap-2 text-xs leading-4 text-muted-foreground">
                  <span className={cn('size-2.5 rounded-full', typeStyle[t].dot)} /> {t}
                </li>
              ))}
            </ul>
          </PortalCard>

          <PortalCard>
            <p className="border-b border-primary/[0.07] px-5 py-4 text-sm leading-5 font-semibold text-primary">Upcoming Events</p>
            <ul>
              {upcoming.map((e) => {
                const d = parse(e.date);
                return (
                  <li key={e.id} className="border-b border-primary/5 last:border-b-0">
                    <button
                      onClick={() => { setSelected(e.date); setCursor({ y: d.getFullYear(), m: d.getMonth() }); }}
                      className="flex w-full items-center gap-3 px-5 py-3.5 text-left hover:bg-slate-50"
                    >
                      <span className={cn('flex w-9 shrink-0 flex-col items-center rounded-md py-1', typeStyle[e.type].box)}>
                        <span className="text-[9px] leading-[13.5px] font-bold uppercase">{d.toLocaleDateString('en-US', { month: 'short' })}</span>
                        <span className="text-lg leading-5 font-bold">{d.getDate()}</span>
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-xs leading-4 font-semibold text-primary">{e.title}</span>
                        <span className="mt-0.5 block text-[10px] leading-[15px] text-hint">{shortDate(e.date)}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </PortalCard>
        </div>
      </div>
    </PortalPage>
  );
}
