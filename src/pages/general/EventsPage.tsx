import { useState } from 'react';
import { CalendarDays, CalendarPlus, ChevronDown, Clock, MapPin, Tag } from 'lucide-react';
import { Em, PageHero, Wrap } from '../../components/general/PublicUI';
import { SITE_TODAY } from '../../data/mockData';
import { useCalendar } from '../../hooks/useData';
import { cn } from '../../lib/format';
import { downloadIcs } from '../../lib/ics';
import type { CalendarEvent } from '../../types/oasis';

type EventTag = NonNullable<CalendarEvent['tag']>;

// eslint-disable-next-line react-refresh/only-export-components
export const eventTagStyle: Record<EventTag, string> = {
  Ceremony: 'bg-purple-50 text-purple-700',
  Academic: 'bg-blue-50 text-blue-700',
  Community: 'bg-green-50 text-green-700',
  Exam: 'bg-amber-50 text-amber-700',
  Licensure: 'bg-gold-50 text-gold-700',
  Holiday: 'bg-red-50 text-red-700',
};

const RECENT_DAYS = 60;
const daysBetween = (a: string, b: string) => Math.round((new Date(`${a}T00:00:00`).getTime() - new Date(`${b}T00:00:00`).getTime()) / 86_400_000);

/** Splits events relative to SITE_TODAY: upcoming (not yet ended), recent (ended ≤60 days ago), past. */
function groupEvents(events: CalendarEvent[]) {
  const byDate = [...events].sort((a, b) => a.start.localeCompare(b.start));
  const upcoming = byDate.filter((e) => (e.end ?? e.start) >= SITE_TODAY);
  const ended = byDate.filter((e) => (e.end ?? e.start) < SITE_TODAY).reverse();
  return {
    upcoming,
    recent: ended.filter((e) => daysBetween(SITE_TODAY, e.end ?? e.start) <= RECENT_DAYS),
    past: ended.filter((e) => daysBetween(SITE_TODAY, e.end ?? e.start) > RECENT_DAYS),
  };
}

function EventCard({ e }: { e: CalendarEvent }) {
  const d = new Date(`${e.start}T00:00:00`);
  const end = e.end ? new Date(`${e.end}T00:00:00`) : null;
  return (
    <article className="flex flex-col overflow-hidden rounded-md border border-primary/10 bg-white transition-shadow hover:shadow-lg">
      <div className="relative h-36 bg-[#e8eef6]">
        <div className="absolute top-3 left-3 rounded bg-primary px-2.5 py-1.5 text-center shadow">
          <p className="text-[9px] leading-3 font-bold tracking-[1px] text-accent uppercase">{d.toLocaleDateString('en-US', { month: 'short' })}</p>
          <p className="font-display text-xl leading-6 font-bold text-white">{String(d.getDate()).padStart(2, '0')}</p>
          <p className="text-[8px] leading-3 text-white/50">{d.getFullYear()}</p>
        </div>
        {e.tag && <span className={cn('absolute top-4 right-3 rounded px-2 py-0.5 text-[10px] leading-[15px] font-semibold', eventTagStyle[e.tag])}>{e.tag}</span>}
        {end && (
          <span className="absolute bottom-3 left-3 rounded bg-white/80 px-2 py-0.5 text-[10px] text-primary">
            until {end.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </span>
        )}
        <CalendarDays className="absolute right-4 bottom-4 size-10 text-link/15" aria-hidden />
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-sm leading-5 font-semibold text-primary">{e.title}</h3>
        <p className="flex-1 pt-2 text-xs leading-5 text-link">{e.description}</p>
        <div className="mt-4 space-y-1 border-t border-primary/8 pt-3 text-[11px] leading-4 text-link">
          <p className="flex items-center gap-1.5"><Clock className="size-3 text-accent" /> {e.time ?? 'Whole day'}</p>
          {e.location && <p className="flex items-center gap-1.5"><MapPin className="size-3" /> {e.location}</p>}
        </div>
        <button onClick={() => downloadIcs([e], e.id, e.title)} className="mt-3 flex items-center gap-1.5 self-start text-[11px] font-semibold text-muted-foreground hover:text-link">
          <CalendarPlus className="size-3.5" /> Add to calendar
        </button>
      </div>
    </article>
  );
}

function EventSection({ title, bar, events, tagFilter }: { title: string; bar: 'accent' | 'blue'; events: CalendarEvent[]; tagFilter: EventTag | 'All' }) {
  const list = tagFilter === 'All' ? events : events.filter((e) => e.tag === tagFilter);
  return (
    <section className="py-8">
      <div className="flex items-center gap-3">
        <span className={cn('h-6 w-1 rounded-full', bar === 'accent' ? 'bg-accent' : 'bg-link')} aria-hidden />
        <h2 className="font-display text-2xl leading-8 font-light text-primary">{title}</h2>
        <span className="rounded-full border border-primary/10 bg-chip px-2 py-0.5 text-[11px] text-muted-foreground">{list.length} events</span>
      </div>
      {list.length === 0 ? (
        <p className="pt-6 text-sm text-hint">No {tagFilter === 'All' ? '' : `${tagFilter.toLowerCase()} `}events in this period.</p>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {list.map((e) => <EventCard key={e.id} e={e} />)}
        </div>
      )}
    </section>
  );
}

const TAGS: (EventTag | 'All')[] = ['All', 'Academic', 'Ceremony', 'Community', 'Exam', 'Licensure', 'Holiday'];

export function EventsPage() {
  const { events: calendarEvents } = useCalendar();
  const { upcoming, recent, past } = groupEvents(calendarEvents);
  const [tag, setTag] = useState<EventTag | 'All'>('All');
  const [showPast, setShowPast] = useState(false);

  return (
    <>
      <PageHero
        crumb="Events"
        title={<>Events &amp; <Em>Activities</Em></>}
        subtitle="Ceremonies, academic activities, community events, examinations, and CAAP licensure exam blocks."
        strip={
          <div className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-x-6 gap-y-2 px-6 py-4 text-sm text-white/65 sm:px-8">
            <span className="flex items-center gap-2"><span className="size-1.5 rounded-full bg-accent" /> {upcoming.length} Upcoming</span>
            <span className="flex items-center gap-2"><span className="size-1.5 rounded-full bg-link" /> {recent.length} Recent</span>
            <span className="flex items-center gap-2"><span className="size-1.5 rounded-full bg-white/40" /> {past.length} Past</span>
          </div>
        }
      />

      <Wrap className="pt-8 pb-12">
        <div className="flex flex-wrap items-center gap-2">
          <Tag className="size-3.5 text-accent" aria-hidden />
          {TAGS.map((t) => (
            <button
              key={t}
              onClick={() => setTag(t)}
              aria-pressed={tag === t}
              className={cn('rounded-full border px-3 py-1 text-xs', tag === t ? 'border-primary bg-primary text-white' : 'border-primary/10 text-link hover:border-link')}
            >
              {t}
            </button>
          ))}
        </div>

        <EventSection title="Upcoming Events" bar="accent" events={upcoming} tagFilter={tag} />
        <EventSection title="Recent Events" bar="blue" events={recent} tagFilter={tag} />

        <div className="pt-4">
          <button onClick={() => setShowPast((s) => !s)} aria-expanded={showPast} className="flex items-center gap-2 text-sm font-semibold text-link hover:underline">
            <ChevronDown className={cn('size-4 transition-transform', showPast && 'rotate-180')} />
            {showPast ? 'Hide' : 'Show'} past events ({past.length})
          </button>
          {showPast && <EventSection title="Past Events" bar="blue" events={past} tagFilter={tag} />}
        </div>
      </Wrap>
    </>
  );
}
