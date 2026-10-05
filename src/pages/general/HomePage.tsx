import type { ComponentType } from 'react';
import { Bell, BookOpen, Building2, CalendarDays, ChevronRight, Clock, GraduationCap, HeartPulse, MapPin, PlaneTakeoff, Trophy } from 'lucide-react';
import { MediaTile, SectionTitle, StatsBand, Wrap } from '../../components/general/PublicUI';
import { AlertCardSkeleton, EventRowSkeleton, NewsCardSkeleton, NoticeCardSkeleton } from '../../components/skeletons/PublicSkeletons';
import { SITE_TODAY } from '../../data/mockData';
import { TRAINING_PHOTO } from '../../data/siteData';
import { cn, formatDate } from '../../lib/format';
import { publicQueries } from '../../lib/queries';
import { useQuery } from '../../lib/query';
import { Link, navigate } from '../../lib/router';
import type { AnnouncementTopic } from '../../types/oasis';
import { eventTagStyle } from './EventsPage';

// eslint-disable-next-line react-refresh/only-export-components
export const topicIcon: Record<AnnouncementTopic, ComponentType<{ className?: string }>> = {
  Academic: BookOpen,
  Facilities: Building2,
  Licensure: PlaneTakeoff,
  Health: HeartPulse,
  Scholarships: Trophy,
  Events: CalendarDays,
  Admissions: GraduationCap,
};

export function HomePage() {
  // Non-suspending queries: the hero and static sections paint immediately,
  // and each data section shows its own skeleton until its request resolves.
  const { data: announcements } = useQuery(publicQueries.announcements);
  const { data: calendar } = useQuery(publicQueries.calendar);

  const sorted = [...(announcements ?? [])].sort((a, b) => b.date.localeCompare(a.date));
  const alert = sorted.find((a) => a.category === 'Urgent') ?? sorted[0];
  const regular = sorted.filter((a) => a.id !== alert?.id);
  const news = regular.slice(0, 3);
  const notices = alert ? [alert, ...regular.slice(3, 6)] : [];
  const upcoming = (calendar?.events ?? []).filter((e) => e.start >= SITE_TODAY).sort((a, b) => a.start.localeCompare(b.start)).slice(0, 3);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-primary">
        <span className="absolute inset-y-0 left-0 w-2 bg-accent" aria-hidden />
        <Wrap className="grid items-center gap-12 py-16 lg:grid-cols-2 lg:py-24">
          <div>
            <p className="text-xs leading-4 tracking-[2.4px] text-accent uppercase">Aerospace &amp; Technology College</p>
            <h1 className="font-display pt-5 text-5xl leading-[1.1] font-light text-white sm:text-[60px] sm:leading-[66px]">
              Where aviation technicians <em className="italic">earn their wings.</em>
            </h1>
            <p className="max-w-[448px] pt-6 text-lg leading-[29.25px] text-white/65">
              Two-year Aircraft Maintenance and Avionics programs with hands-on hangar training — plus CAAP theoretical and practical licensure examinations on campus.
            </p>
            <div className="flex flex-wrap gap-3 pt-8">
              <button onClick={() => navigate('/apply')} className="flex items-center gap-2 rounded bg-accent px-5 py-3 text-sm leading-5 font-semibold text-primary hover:bg-gold-300">
                Apply for Admission <ChevronRight className="size-4" />
              </button>
              <button onClick={() => navigate('/licensure/register')} className="flex items-center gap-2 rounded bg-link px-5 py-3 text-sm leading-5 font-semibold text-white hover:bg-navy-500">
                Reserve a Licensure Exam Schedule <ChevronRight className="size-4" />
              </button>
            </div>
            <button onClick={() => navigate('/programs')} className="mt-3 rounded border border-white/25 bg-white/10 px-5 py-3 text-sm leading-5 text-white hover:bg-white/20">
              Explore Programs
            </button>
          </div>

          <div className="lg:justify-self-end">
            {!alert ? <AlertCardSkeleton /> : (
            <div className="w-full max-w-[384px] animate-fade-in rounded-md border-t-4 border-accent bg-white p-5 shadow-xl">
              <p className="flex items-center gap-2 text-[11px] leading-[16.5px] tracking-[1.1px] text-muted-foreground uppercase">
                <Bell className="size-[15px] text-accent" /> Latest Alert
              </p>
              <p className="pt-3 text-sm leading-[19.25px] font-semibold text-primary">{alert.title}</p>
              <p className="pt-1 text-xs leading-[19.5px] text-muted-foreground">{alert.summary}</p>
              <Link to={`/announcements?open=${alert.id}`} className="mt-3 inline-flex items-center gap-1 text-xs leading-4 font-semibold text-link hover:underline">
                Learn more <ChevronRight className="size-3" />
              </Link>
            </div>
            )}
          </div>
        </Wrap>
      </section>

      <StatsBand />

      {/* News & Updates */}
      <Wrap className="py-14">
        <SectionTitle action={{ label: 'All news', to: '/announcements' }}>News &amp; Updates</SectionTitle>
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {!announcements && Array.from({ length: 3 }, (_, i) => <NewsCardSkeleton key={i} />)}
          {news.map((a) => {
            const Icon = topicIcon[a.topic];
            return (
              <Link key={a.id} to={`/announcements?open=${a.id}`} className="group overflow-hidden rounded-md border border-primary/10 bg-white transition-shadow hover:shadow-lg">
                <MediaTile icon={<Icon className="size-10 transition-transform group-hover:scale-110" />} className="h-44" />
                <div className="p-5 pb-7">
                  <p className="flex items-center gap-2 text-[11px] leading-[16.5px]">
                    <span className="text-[10px] font-semibold tracking-[1px] text-link uppercase">{a.topic}</span>
                    <span className="text-muted-foreground/35">·</span>
                    <span className="text-muted-foreground">{formatDate(a.date)}</span>
                  </p>
                  <p className="pt-2 text-sm leading-[19.25px] font-semibold text-primary group-hover:text-link">{a.title}</p>
                  <p className="pt-2 text-xs leading-[19.5px] text-muted-foreground">{a.summary}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </Wrap>

      {/* Announcements + Upcoming Events */}
      <Wrap className="grid gap-12 pb-16 lg:grid-cols-[1fr_400px]">
        <section>
          <SectionTitle action={{ label: 'View all', to: '/announcements' }}>Announcements</SectionTitle>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {!announcements && Array.from({ length: 4 }, (_, i) => <NoticeCardSkeleton key={i} />)}
            {notices.map((a) => (
              <Link key={a.id} to={`/announcements?open=${a.id}`} className="rounded-md border border-primary/10 bg-white p-5 pb-7 transition-shadow hover:shadow-md">
                <p className="flex flex-wrap items-center gap-2 text-[11px] leading-[16.5px]">
                  {a.category === 'Urgent' && <span className="rounded bg-red-100 px-1.5 py-0.5 text-[10px] font-semibold tracking-[0.25px] text-red-700 uppercase">Urgent</span>}
                  <span className="text-[10px] font-semibold tracking-[1px] text-link uppercase">{a.topic}</span>
                  <span className="text-muted-foreground/40">·</span>
                  <span className="text-muted-foreground">{formatDate(a.date)}</span>
                </p>
                <p className="pt-2 text-sm leading-[19.25px] font-semibold text-primary">{a.title}</p>
                <p className="pt-1.5 text-xs leading-[19.5px] text-muted-foreground">{a.summary}</p>
              </Link>
            ))}
          </div>
        </section>

        <section>
          <SectionTitle bar="blue" action={{ label: 'Full calendar', to: '/about/calendar' }}>Upcoming Events</SectionTitle>
          <div className="mt-6 space-y-3">
            {!calendar && Array.from({ length: 3 }, (_, i) => <EventRowSkeleton key={i} />)}
            {upcoming.map((e) => {
              const d = new Date(`${e.start}T00:00:00`);
              return (
                <Link key={e.id} to="/events" className="flex gap-4 rounded-md border border-primary/12 bg-white p-4 transition-shadow hover:shadow-md">
                  <div className="w-12 shrink-0 text-center">
                    <p className="text-[10px] leading-[15px] font-semibold tracking-[1.5px] text-accent uppercase">{d.toLocaleDateString('en-US', { month: 'short' })}</p>
                    <p className="font-display text-3xl leading-[30px] font-bold text-primary">{String(d.getDate()).padStart(2, '0')}</p>
                  </div>
                  <div className="min-w-0">
                    {e.tag && <span className={cn('rounded px-1.5 py-0.5 text-[10px] leading-[15px]', eventTagStyle[e.tag])}>{e.tag}</span>}
                    <p className="pt-1 text-sm leading-[19.25px] font-semibold text-primary">{e.title}</p>
                    <p className="flex items-center gap-1.5 pt-1 text-xs leading-[19.5px] text-muted-foreground">
                      <Clock className="size-2.5" /> {e.end ? `${formatDate(e.start, { month: 'short', day: 'numeric' })} – ${formatDate(e.end, { month: 'short', day: 'numeric' })}` : formatDate(e.start)}
                      {e.time && ` · ${e.time}`}
                    </p>
                    {e.location && <p className="flex items-center gap-1.5 text-xs leading-[19.5px] text-muted-foreground"><MapPin className="size-2.5" /> {e.location}</p>}
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </Wrap>

      {/* CTA band */}
      <section className="relative overflow-hidden">
        <img src={TRAINING_PHOTO} alt="" className="absolute inset-0 size-full object-cover" aria-hidden />
        <div className="relative flex flex-col items-center gap-5 bg-[rgba(13,46,98,0.7)] px-6 py-14 text-center">
          <p className="font-display text-xl leading-7 font-light text-white italic sm:text-2xl">Your aviation career starts in the hangar.</p>
          <button onClick={() => navigate('/apply')} className="flex items-center gap-2 rounded bg-accent px-5 py-2 text-sm leading-5 font-semibold text-primary hover:bg-gold-300">
            Apply for Admission <ChevronRight className="size-3.5" />
          </button>
        </div>
      </section>
    </>
  );
}
