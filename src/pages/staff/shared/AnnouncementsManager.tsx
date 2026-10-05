import { useState } from 'react';
import { Calendar, CalendarX, Eye, Megaphone, Pencil, Plus, Trash2 } from 'lucide-react';
import { Pill, type PillTone } from '../../../components/portal/PortalUI';
import { CountTile, PageHead, PrimaryAction, StaffSelect, shortDate } from '../../../components/staff/StaffUI';
import { Button } from '../../../components/ui/Button';
import { EmptyState } from '../../../components/ui/Card';
import { Field, Input, Select, Textarea } from '../../../components/ui/FormField';
import { IconButton } from '../../../components/ui/IconButton';
import { Modal } from '../../../components/ui/Modal';
import { useOASIS } from '../../../context/OASISContext';
import { STAFF_TODAY, staffUsers, type StaffAnnouncement, type StaffAnnouncementAudience, type StaffAnnouncementCategory, type StaffAnnouncementStatus } from '../../../data/staffData';
import { useStaffEdit, useStaffList } from '../../../hooks/useStaff';
import { cn, uid } from '../../../lib/format';
import { useLocation } from '../../../lib/router';

const categoryTone: Record<StaffAnnouncementCategory, { pill: PillTone; box: string }> = {
  Academic: { pill: 'blue', box: 'border-blue-200 bg-blue-50 text-link' },
  Admin: { pill: 'purple', box: 'border-purple-200 bg-purple-50 text-purple-700' },
  Event: { pill: 'teal', box: 'border-teal-200 bg-teal-50 text-teal-700' },
  Urgent: { pill: 'red', box: 'border-red-200 bg-red-50 text-red-700' },
};
const statusTone: Record<StaffAnnouncementStatus, PillTone> = { Published: 'emerald', Draft: 'amber', Expired: 'slate' };
const audienceCls: Record<StaffAnnouncementAudience, string> = { Students: 'bg-link/10 text-link', Staff: 'bg-accent/15 text-[#b87a00]', All: 'bg-primary/[0.08] text-primary' };

const CATEGORIES: StaffAnnouncementCategory[] = ['Academic', 'Admin', 'Event', 'Urgent'];
const AUDIENCES: StaffAnnouncementAudience[] = ['Students', 'Staff', 'All'];

type Draft = Pick<StaffAnnouncement, 'title' | 'body' | 'category' | 'audience' | 'expires'>;
const blank: Draft = { title: '', body: '', category: 'Academic', audience: 'Students', expires: '' };

/** Announcement management shared by the Administrator and Registrar panels. */
export function AnnouncementsManager() {
  const { staffRole } = useOASIS();
  const { path } = useLocation();
  const list = useStaffList('announcements');
  const { add, update, remove } = useStaffEdit('announcements');
  const [category, setCategory] = useState<StaffAnnouncementCategory | 'All categories'>('All categories');
  const [audience, setAudience] = useState<StaffAnnouncementAudience | 'All audiences'>('All audiences');
  const [status, setStatus] = useState<StaffAnnouncementStatus | 'All statuses'>('All statuses');
  const [editing, setEditing] = useState<{ id: string | null; draft: Draft } | null>(null);
  const [viewing, setViewing] = useState<StaffAnnouncement | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<StaffAnnouncement | null>(null);

  const author = staffUsers[staffRole ?? (path.startsWith('/registrar') ? 'registrar' : 'admin')].fullName;
  const count = (s: StaffAnnouncementStatus) => list.filter((a) => a.status === s).length;
  const views = list.reduce((s, a) => s + a.views, 0);
  const shown = list.filter(
    (a) => (category === 'All categories' || a.category === category) && (audience === 'All audiences' || a.audience === audience) && (status === 'All statuses' || a.status === status),
  );

  const save = (publish: boolean) => {
    if (!editing) return;
    const { id, draft } = editing;
    if (id) update(id, { ...draft, ...(publish ? { status: 'Published' as const } : {}) }, 'Announcement updated');
    else add({ ...draft, id: uid('sa'), status: publish ? 'Published' : 'Draft', published: STAFF_TODAY, views: 0, author }, publish ? 'Announcement published' : 'Draft saved');
    setEditing(null);
  };
  const valid = editing && editing.draft.title.trim().length > 3 && editing.draft.body.trim().length > 10 && editing.draft.expires;
  const setDraft = <K extends keyof Draft>(k: K, v: Draft[K]) => setEditing((e) => (e ? { ...e, draft: { ...e.draft, [k]: v } } : e));

  return (
    <div className="mx-auto w-full max-w-[1280px] space-y-5 px-4 py-6 sm:px-6">
      <PageHead
        title="Announcements"
        subtitle={`${count('Published')} published · ${list.length} total`}
        action={<PrimaryAction icon={Plus} onClick={() => setEditing({ id: null, draft: blank })}>New Announcement</PrimaryAction>}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <CountTile value={count('Published')} label="Published" tone="emerald" />
        <CountTile value={count('Draft')} label="Draft" tone="amber" />
        <CountTile value={count('Expired')} label="Expired" tone="slate" />
        <CountTile value={views} label="Total Views" tone="blue" />
      </div>

      <div className="flex flex-wrap gap-2">
        <StaffSelect aria-label="Filter by category" value={category} onChange={(e) => setCategory(e.target.value as typeof category)} className="w-36">
          {['All categories', ...CATEGORIES].map((c) => <option key={c}>{c}</option>)}
        </StaffSelect>
        <StaffSelect aria-label="Filter by audience" value={audience} onChange={(e) => setAudience(e.target.value as typeof audience)} className="w-36">
          {['All audiences', ...AUDIENCES].map((c) => <option key={c}>{c}</option>)}
        </StaffSelect>
        <StaffSelect aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className="w-32">
          {['All statuses', 'Published', 'Draft', 'Expired'].map((c) => <option key={c}>{c}</option>)}
        </StaffSelect>
      </div>

      <div className="space-y-3">
        {shown.length === 0 && (
          <div className="rounded-[10px] border border-primary/[0.08] bg-white"><EmptyState icon={<Megaphone className="size-5" />} title="No announcements match these filters" /></div>
        )}
        {shown.map((a) => (
          <article key={a.id} className="flex gap-3 rounded-[10px] border border-primary/[0.08] bg-white p-5">
            <span className={cn('grid size-8 shrink-0 place-items-center rounded-md border', categoryTone[a.category].box)}><Megaphone className="size-3.5" /></span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap gap-2">
                <Pill tone={categoryTone[a.category].pill} className="text-[9px]">{a.category}</Pill>
                <span className={cn('rounded-full px-2 py-0.5 text-[9px] leading-[14px] font-bold', audienceCls[a.audience])}>{a.audience}</span>
                <Pill tone={statusTone[a.status]} className="text-[9px]">{a.status}</Pill>
              </div>
              <h3 className="pt-1.5 text-sm leading-5 font-bold text-primary">{a.title}</h3>
              <p className="line-clamp-2 pt-1 text-xs leading-5 text-muted-foreground">{a.body}</p>
              <p className="flex flex-wrap gap-x-3 gap-y-1 pt-2 text-[10px] leading-4 text-hint">
                <span className="flex items-center gap-1"><Calendar className="size-[9px]" /> Published: {shortDate(a.published)}</span>
                <span className="flex items-center gap-1"><CalendarX className="size-[9px]" /> Expires: {shortDate(a.expires)}</span>
                {a.views > 0 && <span className="flex items-center gap-1"><Eye className="size-[9px]" /> {a.views} views</span>}
                <span>By: {a.author}</span>
              </p>
            </div>
            <div className="flex shrink-0 items-start gap-1">
              <IconButton label="Preview" icon={<Eye className="size-[13px]" />} onClick={() => setViewing(a)} />
              <IconButton label="Edit" icon={<Pencil className="size-[13px]" />} onClick={() => setEditing({ id: a.id, draft: { title: a.title, body: a.body, category: a.category, audience: a.audience, expires: a.expires } })} />
              {a.status === 'Published' ? (
                <button type="button" onClick={() => update(a.id, { status: 'Draft' }, 'Announcement unpublished')} className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-[9px] font-bold text-slate-500 hover:bg-slate-200">Unpublish</button>
              ) : (
                <button type="button" onClick={() => update(a.id, { status: 'Published', published: STAFF_TODAY }, 'Announcement published')} className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[9px] font-bold text-emerald-700 hover:bg-emerald-100">Publish</button>
              )}
              <IconButton label="Delete" tone="danger" icon={<Trash2 className="size-[13px] text-red-500" />} onClick={() => setConfirmDelete(a)} />
            </div>
          </article>
        ))}
      </div>

      <Modal
        open={editing !== null}
        onClose={() => setEditing(null)}
        size="lg"
        icon={<Megaphone className="size-5" />}
        title={editing?.id ? 'Edit announcement' : 'New announcement'}
        footer={
          <>
            <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
            {!editing?.id && <Button variant="outline" disabled={!valid} onClick={() => save(false)}>Save draft</Button>}
            <Button disabled={!valid} onClick={() => save(true)}>{editing?.id ? 'Save changes' : 'Publish'}</Button>
          </>
        }
      >
        {editing && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Title" htmlFor="an-title" className="sm:col-span-2"><Input id="an-title" value={editing.draft.title} onChange={(e) => setDraft('title', e.target.value)} /></Field>
            <Field label="Category" htmlFor="an-cat"><Select id="an-cat" value={editing.draft.category} onChange={(e) => setDraft('category', e.target.value as StaffAnnouncementCategory)}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</Select></Field>
            <Field label="Audience" htmlFor="an-aud"><Select id="an-aud" value={editing.draft.audience} onChange={(e) => setDraft('audience', e.target.value as StaffAnnouncementAudience)}>{AUDIENCES.map((c) => <option key={c}>{c}</option>)}</Select></Field>
            <Field label="Expires on" htmlFor="an-exp"><Input id="an-exp" type="date" min={STAFF_TODAY} value={editing.draft.expires} onChange={(e) => setDraft('expires', e.target.value)} /></Field>
            <Field label="Message" htmlFor="an-body" className="sm:col-span-2"><Textarea id="an-body" rows={5} value={editing.draft.body} onChange={(e) => setDraft('body', e.target.value)} /></Field>
          </div>
        )}
      </Modal>

      <Modal open={viewing !== null} onClose={() => setViewing(null)} size="lg" icon={<Megaphone className="size-5" />} title={viewing?.title} description={viewing ? `${viewing.author} · ${shortDate(viewing.published)} · ${viewing.audience}` : ''}>
        <p className="text-sm leading-6 text-muted-foreground">{viewing?.body}</p>
      </Modal>

      <Modal
        open={confirmDelete !== null}
        onClose={() => setConfirmDelete(null)}
        size="sm"
        icon={<Trash2 className="size-5" />}
        title="Delete announcement?"
        description={confirmDelete?.title}
        footer={
          <>
            <Button variant="outline" onClick={() => setConfirmDelete(null)}>Cancel</Button>
            <Button variant="danger" onClick={() => { if (confirmDelete) remove(confirmDelete.id, 'Announcement deleted'); setConfirmDelete(null); }}>Delete</Button>
          </>
        }
      >
        <p className="text-sm text-muted-foreground">This removes it from the student portal and public site. This can’t be undone.</p>
      </Modal>
    </div>
  );
}
