import { useState } from 'react';
import { CalendarPlus, ChevronRight, ClipboardList, List, MapPin, PlaneTakeoff } from 'lucide-react';
import { CalendarMonth, eventCovers, eventTypeStyles } from '../../components/general/CalendarMonth';
import { Em, PageHero, Wrap } from '../../components/general/PublicUI';
import { Tooltip } from '../../components/ui/Tooltip';
import { SITE_TODAY } from '../../data/mockData';
import { useCalendar } from '../../hooks/useData';
import { cn, formatDate } from '../../lib/format';
import { downloadIcs } from '../../lib/ics';
import { navigate } from '../../lib/router';
import type { CalendarEventType } from '../../types/oasis';

type View = 'calendar' | 'list' | 'licensure';

const LEGEND: CalendarEventType[] = ['Academic', 'Holiday', 'Examination', 'Event', 'Enrollment', 'Licensure'];

const views: { id: View; label: string; icon: typeof ClipboardList }[] = [
  { id: 'calendar', label: 'Academic School Year', icon: ClipboardList },
  { id: 'list', label: 'All Dates (List)', icon: List },
  { id: 'licensure', label: 'Licensure Exam Windows', icon: PlaneTakeoff },
];

const range = (start: string, end?: string) =>
  end ? `${formatDate(start, { month: 'short', day: 'numeric' })} – ${formatDate(end, { month: 'short', day: 'numeric', year: 'numeric' })}` : formatDate(start, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });

export function SchoolCalendarPage() {
  const { events: calendarEvents, caapWindows } = useCalendar();
  const [view, setView] = useState<View>('calendar');
  const [hidden, setHidden] = useState<CalendarEventType[]>([]);
  const [selected, setSelected] = useState(SITE_TODAY);

  const visible = calendarEvents.filter((e) => !hidden.includes(e.type)).sort((a, b) => a.start.localeCompare(b.start));
  const dayEvents = visible.filter((e) => eventCovers(e, selected));
  const toggleType = (t: CalendarEventType) => setHidden((h) => (h.includes(t) ? h.filter((x) => x !== t) : [...h, t]));

  return (
    <>
      <PageHero crumb="School Calendar" title={<>Academic Calendar<br /><Em>AY 2026–2027</Em></>} subtitle="Classes, examinations, holidays, enrollment periods, and CAAP licensure exam blocks." />

      {/* Legend — doubles as a filter */}
      <div className="border-b border-primary/8 bg-chip">
        <Wrap className="flex flex-wrap items-center gap-x-4 gap-y-2 py-4">
          {LEGEND.map((t) => (
            <Tooltip key={t} side="bottom" content={hidden.includes(t) ? `Show ${eventTypeStyles[t].label} dates` : `Hide ${eventTypeStyles[t].label} dates`}>
              <button
                onClick={() => toggleType(t)}
                aria-pressed={!hidden.includes(t)}
                className={cn('flex items-center gap-2 rounded px-1 text-xs leading-4 text-muted-foreground transition-opacity hover:text-primary', hidden.includes(t) && 'line-through opacity-40')}
              >
                <span className={cn('size-2.5 rounded-full', eventTypeStyles[t].dot)} /> {eventTypeStyles[t].label}
              </button>
            </Tooltip>
          ))}
          <span className="text-[11px] text-hint">· click a type to hide/show it</span>
        </Wrap>
      </div>

      <Wrap className="grid gap-8 py-12 lg:grid-cols-[240px_1fr]">
        <nav className="flex flex-col gap-1 pt-3" aria-label="Calendar views">
          {views.map((v) => (
            <button
              key={v.id}
              onClick={() => setView(v.id)}
              aria-current={view === v.id}
              className={cn('flex items-center gap-3 rounded px-4 py-3 text-left text-sm leading-5 font-medium', view === v.id ? 'bg-primary text-white' : 'text-primary hover:bg-chip')}
            >
              <v.icon className={cn('size-[15px]', view === v.id ? 'text-accent' : 'text-link')} /> {v.label}
            </button>
          ))}
        </nav>

        <div className="rounded-md bg-white p-5 shadow-xl ring-1 ring-primary/5 sm:p-7">
          {view === 'calendar' && (
            <div className="grid gap-6 xl:grid-cols-[1fr_260px]">
              <CalendarMonth events={visible} initialMonth={new Date(`${SITE_TODAY}T00:00:00`)} selected={selected} onSelect={setSelected} today={SITE_TODAY} hideLegend />
              <aside className="rounded-md bg-chip p-4">
                <p className="text-[10px] font-bold tracking-[1px] text-link uppercase">{formatDate(selected, { weekday: 'long', month: 'long', day: 'numeric' })}</p>
                {dayEvents.length === 0 ? (
                  <p className="pt-3 text-sm text-muted-foreground">No scheduled activities.</p>
                ) : (
                  <ul className="space-y-3 pt-3">
                    {dayEvents.map((e) => (
                      <li key={e.id} className="rounded bg-white p-3">
                        <span className={cn('rounded px-1.5 py-0.5 text-[10px] font-semibold ring-1 ring-inset', eventTypeStyles[e.type].chip)}>{eventTypeStyles[e.type].label}</span>
                        <p className="pt-1.5 text-sm font-semibold text-primary">{e.title}</p>
                        <p className="text-xs text-muted-foreground">{e.description}</p>
                        {e.location && <p className="flex items-center gap-1 pt-1 text-[11px] text-hint"><MapPin className="size-3" /> {e.location}</p>}
                      </li>
                    ))}
                  </ul>
                )}
              </aside>
            </div>
          )}

          {view === 'list' && (
            <ul className="divide-y divide-primary/5">
              {visible.map((e) => (
                <li key={e.id} className="flex flex-wrap items-center gap-4 py-3">
                  <span className={cn('size-2.5 rounded-full', eventTypeStyles[e.type].dot)} />
                  <span className="w-52 shrink-0 text-xs font-semibold text-link">{range(e.start, e.end)}</span>
                  <span className="min-w-0 flex-1 text-sm text-primary">{e.title}</span>
                  <span className="text-[11px] text-hint">{eventTypeStyles[e.type].label}</span>
                </li>
              ))}
            </ul>
          )}

          {view === 'licensure' && (
            <div className="grid gap-4 sm:grid-cols-2">
              {caapWindows.map((w) => (
                <div key={w.id} className="rounded-md border border-primary/10 p-5">
                  <span className={cn('rounded px-2 py-0.5 text-[10px] font-semibold', w.type === 'Theoretical' ? 'bg-blue-50 text-blue-700' : 'bg-green-50 text-green-700')}>{w.type}</span>
                  <p className="font-display pt-3 text-lg font-semibold text-primary">{w.name}</p>
                  <p className="text-sm text-muted-foreground">{w.dates}</p>
                  <p className="pt-2 text-xs font-semibold text-gold-700">Registration: {w.registration}</p>
                </div>
              ))}
              <button onClick={() => navigate('/licensure/register')} className="flex items-center justify-center gap-2 rounded-md border-2 border-dashed border-link/30 p-5 text-sm font-semibold text-link hover:bg-chip sm:col-span-2">
                Reserve a licensure exam slot <ChevronRight className="size-4" />
              </button>
            </div>
          )}
        </div>
      </Wrap>

      {/* Printable version (used by "Download PDF") */}
      <div id="print-area" className="hidden print:block">
        <h1 className="mb-1 text-2xl font-bold">Academic Calendar AY 2026–2027</h1>
        <p className="mb-4 text-sm">Orson Aerospace College and Technology, Inc.</p>
        <table className="w-full text-sm">
          <tbody>
            {calendarEvents.slice().sort((a, b) => a.start.localeCompare(b.start)).map((e) => (
              <tr key={e.id} className="border-b">
                <td className="py-1 pr-4 whitespace-nowrap">{range(e.start, e.end)}</td>
                <td className="py-1 pr-4">{e.title}</td>
                <td className="py-1">{eventTypeStyles[e.type].label}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section className="bg-link">
        <Wrap className="flex flex-wrap items-center justify-between gap-5 py-10">
          <div>
            <p className="text-base leading-6 font-semibold text-white">Download the Full Academic Calendar</p>
            <p className="text-sm leading-5 text-white/65">Get the complete AY 2026–2027 calendar in PDF format, or add every date to your phone’s calendar.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button onClick={() => downloadIcs(calendarEvents, 'oacti-academic-calendar-2026-2027')} className="flex items-center gap-2 rounded border border-white/30 px-5 py-3 text-sm leading-5 font-semibold text-white hover:bg-white/10">
              <CalendarPlus className="size-4" /> Add to My Calendar
            </button>
            <button onClick={() => window.print()} className="flex items-center gap-2 rounded bg-accent px-6 py-3 text-sm leading-5 font-semibold text-primary hover:bg-gold-300">
              Download PDF <ChevronRight className="size-4" />
            </button>
          </div>
        </Wrap>
      </section>
    </>
  );
}
