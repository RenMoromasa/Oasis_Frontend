import { useEffect, useMemo, useState } from 'react';
import { Bell, ExternalLink, Facebook, Filter, Megaphone, Search, X } from 'lucide-react';
import { Em, PageHero, Wrap } from '../../components/general/PublicUI';
import { EmptyState } from '../../components/ui/Card';
import { Modal } from '../../components/ui/Modal';
import { FACEBOOK_NAME, FACEBOOK_URL } from '../../data/siteData';
import { usePublicAnnouncements } from '../../hooks/useData';
import { cn, formatDate } from '../../lib/format';
import { navigate, useLocation } from '../../lib/router';
import type { Announcement, AnnouncementTopic } from '../../types/oasis';
import { Tooltip } from '../../components/ui/Tooltip';

type Filter = 'All' | AnnouncementTopic;

const TOPICS: AnnouncementTopic[] = ['Academic', 'Facilities', 'Licensure', 'Health', 'Scholarships', 'Events', 'Admissions'];

// eslint-disable-next-line react-refresh/only-export-components
export const topicPill: Record<AnnouncementTopic, string> = {
  Academic: 'bg-blue-50 text-blue-700',
  Facilities: 'bg-emerald-50 text-emerald-700',
  Licensure: 'bg-amber-50 text-amber-700',
  Health: 'bg-pink-50 text-pink-700',
  Scholarships: 'bg-purple-50 text-purple-700',
  Events: 'bg-sky-50 text-sky-700',
  Admissions: 'bg-indigo-50 text-indigo-700',
};

const fbPlugin = `https://www.facebook.com/plugins/page.php?href=${encodeURIComponent(FACEBOOK_URL)}&tabs=timeline&width=340&height=460&small_header=true&adapt_container_width=true&hide_cover=false&show_facepile=false`;

function AnnouncementCard({ a, onOpen }: { a: Announcement; onOpen: (a: Announcement) => void }) {
  const isUrgent = a.category === 'Urgent';
  return (
    <button
      onClick={() => onOpen(a)}
      className={cn('flex h-full flex-col rounded-md border p-5 text-left transition-shadow hover:shadow-md', isUrgent ? 'border-red-200 bg-red-50/40' : 'border-primary/10 bg-white')}
    >
      <div className="flex w-full items-start justify-between gap-3">
        <span className="flex flex-wrap gap-1.5">
          {isUrgent && <span className="rounded bg-red-100 px-2 py-0.5 text-[10px] leading-[15px] font-semibold text-red-700 uppercase">Urgent</span>}
          <span className={cn('rounded px-2 py-0.5 text-[10px] leading-[15px] font-semibold', topicPill[a.topic])}>{a.topic}</span>
        </span>
        <span className="shrink-0 text-[11px] text-muted-foreground">{formatDate(a.date, { month: 'long', day: 'numeric', year: 'numeric' })}</span>
      </div>
      <p className={cn('pt-3 text-sm leading-5 font-semibold', isUrgent ? 'text-red-800' : 'text-primary')}>{a.title}</p>
      <p className="flex-1 pt-2 text-xs leading-5 text-muted-foreground">{a.summary}</p>
      <p className="mt-4 w-full border-t border-primary/8 pt-3 text-[10px] tracking-[0.5px] text-hint uppercase">
        {isUrgent ? 'Official notice' : a.author}
      </p>
    </button>
  );
}

export function AnnouncementsPage() {
  const announcements = usePublicAnnouncements();
  const { query } = useLocation();
  const [filter, setFilter] = useState<Filter>('All');
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState<Announcement | null>(null);

  const openId = query.get('open');
  useEffect(() => {
    if (openId) setOpen(announcements.find((a) => a.id === openId) ?? null);
  }, [openId, announcements]);

  const results = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...announcements]
      .sort((a, b) => b.date.localeCompare(a.date))
      .filter((a) => filter === 'All' || a.topic === filter)
      .filter((a) => !q || `${a.title} ${a.summary} ${a.body} ${a.author}`.toLowerCase().includes(q));
  }, [announcements, filter, search]);

  const urgent = results.filter((a) => a.category === 'Urgent');
  const regular = results.filter((a) => a.category !== 'Urgent');

  const close = () => {
    setOpen(null);
    if (openId) navigate('/announcements');
  };

  return (
    <>
      <PageHero crumb="Announcements" title={<>Announcements &amp; <Em>Updates</Em></>} subtitle="Official news and advisories from the Registrar, Accounting, Licensure Unit, and school administration." />

      {/* Search + filters */}
      <div className="border-b border-primary/8 bg-chip">
        <Wrap className="flex flex-wrap items-center gap-3 py-4">
          <div className="relative w-full sm:w-60">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-hint" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search announcements…"
              aria-label="Search announcements"
              className="h-9 w-full rounded border border-primary/10 bg-white pr-8 pl-9 text-sm text-primary placeholder:text-hint focus:border-link focus:outline-none"
            />
            {search && (
              <Tooltip content="Clear search" labelOnly>
                <button onClick={() => setSearch('')} className="absolute top-1/2 right-2 -translate-y-1/2 text-hint hover:text-primary" aria-label="Clear search">
                  <X className="size-3.5" />
                </button>
              </Tooltip>
            )}
          </div>
          <Filter className="size-3.5 text-muted-foreground" aria-hidden />
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter by topic">
            {(['All', ...TOPICS] as Filter[]).map((t) => (
              <button
                key={t}
                role="tab"
                aria-selected={filter === t}
                onClick={() => setFilter(t)}
                className={cn('rounded-full border px-3 py-1 text-xs leading-4', filter === t ? 'border-primary bg-primary text-white' : 'border-primary/10 bg-white text-link hover:border-link')}
              >
                {t}
              </button>
            ))}
          </div>
          <span className="ml-auto text-xs text-muted-foreground">{results.length} result{results.length !== 1 && 's'}</span>
        </Wrap>
      </div>

      <Wrap className="grid gap-10 py-12 lg:grid-cols-[1fr_336px]">
        <div className="min-w-0">
          {results.length === 0 && (
            <div className="rounded-md border border-primary/10">
              <EmptyState icon={<Megaphone className="size-5" />} title="No announcements found" message="Try another topic or keyword." />
            </div>
          )}

          {urgent.length > 0 && (
            <section className="mb-10">
              <p className="flex items-center gap-2 text-xs font-semibold tracking-[1.2px] text-red-600 uppercase"><Bell className="size-3.5" /> Urgent Notices</p>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {urgent.map((a) => <AnnouncementCard key={a.id} a={a} onOpen={setOpen} />)}
              </div>
            </section>
          )}

          {regular.length > 0 && (
            <section>
              <div className="flex items-center gap-3">
                <span className="h-5 w-1 rounded-full bg-accent" aria-hidden />
                <h2 className="text-sm font-semibold text-primary">All Announcements</h2>
              </div>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {regular.map((a) => <AnnouncementCard key={a.id} a={a} onOpen={setOpen} />)}
              </div>
            </section>
          )}
        </div>

        <aside>
          <div className="flex items-center gap-3">
            <span className="h-5 w-1 rounded-full bg-link" aria-hidden />
            <h2 className="text-base font-semibold text-primary">Follow Us on Facebook</h2>
          </div>
          <div className="mt-4 overflow-hidden rounded-md border border-primary/10 shadow-sm">
            <div className="flex items-center justify-between gap-3 bg-link px-4 py-3">
              <span className="flex items-center gap-2 text-sm font-semibold text-white"><Facebook className="size-4" /> {FACEBOOK_NAME}</span>
              <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-white/80 underline hover:text-white">
                View Page <ExternalLink className="size-3" />
              </a>
            </div>
            <iframe
              title={`${FACEBOOK_NAME} on Facebook`}
              src={fbPlugin}
              className="h-[460px] w-full border-0 bg-[#eeeeee]"
              loading="lazy"
              allow="encrypted-media"
            />
          </div>
          <p className="pt-2 text-[11px] text-hint">If the feed doesn’t load (e.g. blocked by your browser), use “View Page”.</p>
        </aside>
      </Wrap>

      <Modal
        open={open !== null}
        onClose={close}
        size="lg"
        icon={<Megaphone className="size-5" />}
        title={open?.title}
        description={open ? `${open.author} · ${formatDate(open.date, { month: 'long', day: 'numeric', year: 'numeric' })}` : ''}
      >
        {open && (
          <div>
            <span className={cn('rounded px-2 py-0.5 text-[10px] font-semibold', topicPill[open.topic])}>{open.topic}</span>
            <p className="mt-4 font-medium text-primary">{open.summary}</p>
            <p className="mt-3 leading-relaxed text-muted-foreground">{open.body}</p>
          </div>
        )}
      </Modal>
    </>
  );
}
