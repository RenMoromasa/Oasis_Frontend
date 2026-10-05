import { useState, type ComponentType } from 'react';
import { AlertCircle, BookOpen, CalendarDays, Megaphone, Settings } from 'lucide-react';
import { PortalPage } from '../../components/portal/PortalUI';
import { EmptyState } from '../../components/ui/Card';
import type { PortalAnnouncementCategory } from '../../data/portalData';
import { usePortalAnnouncements } from '../../hooks/useData';
import { useMarkAnnouncementRead } from '../../hooks/usePortalMutations';
import { cn } from '../../lib/format';

type Filter = 'All' | PortalAnnouncementCategory;

const categoryStyle: Record<PortalAnnouncementCategory, { icon: ComponentType<{ className?: string }>; box: string; pill: string }> = {
  Urgent: { icon: AlertCircle, box: 'bg-red-50 border-red-200 text-red-700', pill: 'bg-red-50 border-red-200 text-red-700' },
  Academic: { icon: BookOpen, box: 'bg-blue-50 border-blue-200 text-blue-700', pill: 'bg-blue-50 border-blue-200 text-blue-700' },
  Event: { icon: CalendarDays, box: 'bg-purple-50 border-purple-200 text-purple-700', pill: 'bg-purple-50 border-purple-200 text-purple-700' },
  Administrative: { icon: Settings, box: 'bg-slate-100 border-slate-200 text-slate-600', pill: 'bg-slate-100 border-slate-200 text-slate-600' },
};

const FILTERS: Filter[] = ['All', 'Urgent', 'Academic', 'Event', 'Administrative'];

export function PortalAnnouncementsPage() {
  const { items: portalAnnouncements, unreadIds: unreadAnnouncementIds } = usePortalAnnouncements();
  const markRead = useMarkAnnouncementRead();
  const [filter, setFilter] = useState<Filter>('All');
  const [expanded, setExpanded] = useState<string[]>([portalAnnouncements[0].id]);

  const list = portalAnnouncements.filter((a) => filter === 'All' || a.category === filter);

  const toggle = (id: string) => {
    setExpanded((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
    if (unreadAnnouncementIds.includes(id)) markRead.mutate(id);
  };

  return (
    <PortalPage
      width="narrow"
      title="Announcements"
      subtitle="School-wide announcements and notices"
      badge={
        unreadAnnouncementIds.length > 0 && (
          <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] leading-[15px] font-bold text-primary">{unreadAnnouncementIds.length} new</span>
        )
      }
    >
      <div className="mb-5 flex flex-wrap gap-2" role="tablist" aria-label="Filter announcements">
        {FILTERS.map((f) => (
          <button
            key={f}
            role="tab"
            aria-selected={filter === f}
            onClick={() => setFilter(f)}
            className={cn(
              'rounded-full px-4 py-2 text-xs leading-4 font-semibold transition-colors',
              filter === f ? 'bg-primary text-white' : 'bg-chip text-muted-foreground hover:bg-primary/10',
            )}
          >
            {f === 'All' ? `All (${portalAnnouncements.length})` : f}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {list.length === 0 && (
          <div className="rounded-2xl border border-primary/[0.07] bg-white">
            <EmptyState icon={<Megaphone className="size-5" />} title="No announcements in this category" />
          </div>
        )}
        {list.map((a) => {
          const style = categoryStyle[a.category];
          const Icon = style.icon;
          const isOpen = expanded.includes(a.id);
          const isNew = unreadAnnouncementIds.includes(a.id);
          return (
            <article
              key={a.id}
              className={cn('overflow-hidden rounded-2xl border bg-white shadow-sm transition-colors', isNew || isOpen ? 'border-accent/40' : 'border-primary/[0.07]')}
            >
              <button onClick={() => toggle(a.id)} aria-expanded={isOpen} className="flex w-full items-start gap-4 px-6 py-5 text-left hover:bg-slate-50/50">
                <span className={cn('grid size-8 shrink-0 place-items-center rounded-md border', style.box)}>
                  <Icon className="size-[13px]" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    {isNew && <span className="rounded-full bg-accent/10 px-2 py-px text-[9px] leading-[13.5px] font-bold tracking-[0.9px] text-accent uppercase">New</span>}
                    <span className={cn('rounded-full border px-2 py-px text-[9px] leading-[13.5px] font-bold tracking-[0.225px] uppercase', style.pill)}>{a.category}</span>
                  </span>
                  <span className="mt-1 block text-sm leading-[19.25px] font-semibold text-primary">{a.title}</span>
                  <span className="mt-0.5 block text-[10px] leading-[15px] text-hint">{a.date}</span>
                </span>
                <span
                  className={cn(
                    'mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border-2 text-[10px] leading-[15px] font-bold',
                    isOpen ? 'border-primary bg-primary text-white' : 'border-hairline text-hint',
                  )}
                  aria-hidden
                >
                  {isOpen ? '−' : '+'}
                </span>
              </button>
              {isOpen && (
                <div className="animate-fade-in border-t border-primary/5 px-6 pt-5 pb-5">
                  <p className="text-sm leading-[22.75px] text-muted-foreground">{a.body}</p>
                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-primary/5 pt-4 text-[10px] leading-[15px] text-hint">
                    <span>Posted: {a.date}</span>
                    <span className="text-base leading-none text-hairline">·</span>
                    <span>Orson Aerospace College and Technology, Inc.</span>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </PortalPage>
  );
}
