import { useState, type FormEvent } from 'react';
import { AlertCircle, Bot, CheckCircle2, ChevronDown, Clock, Send, XCircle } from 'lucide-react';
import { getBotReply } from '../../../components/general/ChatbotWidget';
import { FilterButtons, PageHead, SearchInput, StaffSelect, shortDate } from '../../../components/staff/StaffUI';
import { Pill, type PillTone } from '../../../components/portal/PortalUI';
import { Button } from '../../../components/ui/Button';
import { EmptyState } from '../../../components/ui/Card';
import { Textarea } from '../../../components/ui/FormField';
import type { Inquiry, InquiryStatus } from '../../../data/staffData';
import { useStaffEdit, useStaffList } from '../../../hooks/useStaff';
import { cn } from '../../../lib/format';

const statusStyle: Record<InquiryStatus, { tone: PillTone; icon: typeof Clock }> = {
  Open: { tone: 'blue', icon: Clock },
  Responded: { tone: 'emerald', icon: CheckCircle2 },
  Pending: { tone: 'amber', icon: AlertCircle },
  Closed: { tone: 'slate', icon: XCircle },
};

const CHANNELS = ['all', 'online', 'student'] as const;
const STATUSES: (InquiryStatus | 'All statuses')[] = ['All statuses', 'Open', 'Pending', 'Responded', 'Closed'];
const SUGGESTIONS = ['Admission requirements', 'Tuition fees', 'Scholarship info', 'Enrollment deadline', 'Programs offered'];

/** Inquiries inbox shared by the Administrator and Registrar panels. */
export function InquiriesPage() {
  const inquiries = useStaffList('inquiries');
  const [query, setQuery] = useState('');
  const [channel, setChannel] = useState<(typeof CHANNELS)[number]>('all');
  const [status, setStatus] = useState<(typeof STATUSES)[number]>('All statuses');
  const [openId, setOpenId] = useState<string | null>(null);

  const q = query.trim().toLowerCase();
  const list = inquiries.filter(
    (i) =>
      (channel === 'all' || i.channel === channel) &&
      (status === 'All statuses' || i.status === status) &&
      (!q || `${i.subject} ${i.from} ${i.message}`.toLowerCase().includes(q)),
  );
  const openCount = inquiries.filter((i) => i.status === 'Open').length;

  return (
    <div className="mx-auto grid w-full max-w-[1280px] gap-5 px-4 py-6 sm:px-6 xl:grid-cols-[1fr_320px]">
      <div className="min-w-0">
        <PageHead title="Inquiries" subtitle={`${openCount} open · ${inquiries.length} total`} />
        <div className="flex flex-wrap items-center gap-2 pt-4">
          <SearchInput value={query} onChange={setQuery} placeholder="Search inquiries…" />
          <FilterButtons options={CHANNELS} value={channel} onChange={setChannel} label="Filter by channel" />
          <StaffSelect value={status} onChange={(e) => setStatus(e.target.value as (typeof STATUSES)[number])} aria-label="Filter by status" className="w-36">
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </StaffSelect>
        </div>

        <div className="space-y-3 pt-4">
          {list.length === 0 && (
            <div className="rounded-[10px] border border-primary/[0.08] bg-white">
              <EmptyState icon={<Clock className="size-5" />} title="No inquiries match your filters" />
            </div>
          )}
          {list.map((i) => <InquiryCard key={i.id} inquiry={i} open={openId === i.id} onToggle={() => setOpenId(openId === i.id ? null : i.id)} />)}
        </div>
      </div>

      <AssistantPanel />
    </div>
  );
}

function InquiryCard({ inquiry: i, open, onToggle }: { inquiry: Inquiry; open: boolean; onToggle: () => void }) {
  const { update } = useStaffEdit('inquiries');
  const [reply, setReply] = useState(i.response ?? '');
  const st = statusStyle[i.status];
  const StatusIcon = st.icon;

  const send = () => {
    if (!reply.trim()) return;
    update(i.id, { response: reply.trim(), status: 'Responded' }, `Reply sent to ${i.from}`);
  };

  return (
    <article className={cn('rounded-[10px] border bg-white transition-colors', open ? 'border-link/30' : 'border-primary/[0.08]')}>
      <button type="button" onClick={onToggle} aria-expanded={open} className="flex w-full items-center gap-3 p-4 text-left hover:bg-slate-50/60">
        <Pill tone={st.tone} className="text-[9px] uppercase">{i.channel}</Pill>
        <span className="min-w-0 flex-1">
          <span className="block text-sm leading-5 font-semibold text-primary">{i.subject}</span>
          <span className="block text-xs leading-[18px] font-medium text-muted-foreground">{i.from} · {shortDate(i.date)}</span>
        </span>
        <Pill tone={st.tone} icon={<StatusIcon className="size-[9px]" />} className="text-[9px]">{i.status}</Pill>
        <ChevronDown className={cn('size-3.5 shrink-0 text-hint transition-transform', open && 'rotate-180')} />
      </button>

      {open && (
        <div className="animate-fade-in space-y-3 border-t border-primary/[0.06] px-4 pt-3 pb-4">
          <p className="text-[10px] leading-4 text-hint">{i.email}</p>
          <p className="rounded-md bg-chip px-3 py-2.5 text-xs leading-5 text-primary">{i.message}</p>
          <label className="block">
            <span className="text-[10px] font-bold tracking-[0.9px] text-hint uppercase">Response</span>
            <Textarea rows={3} value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Write a reply…" className="mt-1 text-xs" />
          </label>
          <div className="flex flex-wrap justify-end gap-2">
            {i.status !== 'Closed' && (
              <Button size="sm" variant="outline" onClick={() => update(i.id, { status: 'Closed' }, 'Inquiry closed')}>Close inquiry</Button>
            )}
            <Button size="sm" icon={<Send className="size-3.5" />} disabled={!reply.trim() || reply.trim() === i.response} onClick={send}>
              {i.response ? 'Update reply' : 'Send reply'}
            </Button>
          </div>
        </div>
      )}
    </article>
  );
}

interface Msg {
  from: 'bot' | 'me';
  text: string;
}

/** Embedded OASIS Assistant — same intent matcher as the public AERO helpdesk. */
function AssistantPanel() {
  const [messages, setMessages] = useState<Msg[]>([{ from: 'bot', text: 'Hello! I am OASIS Assistant. Ask me about admission requirements, tuition fees, programs, enrollment, or scholarships.' }]);
  const [draft, setDraft] = useState('');

  const ask = (text: string) => {
    if (!text.trim()) return;
    setMessages((m) => [...m, { from: 'me', text }, { from: 'bot', text: getBotReply(text) }]);
    setDraft('');
  };
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    ask(draft);
  };

  return (
    <aside className="flex h-[min(780px,calc(100vh-96px))] flex-col overflow-hidden rounded-[10px] border border-primary/[0.08] bg-white xl:sticky xl:top-[72px]">
      <div className="flex items-center gap-2.5 bg-primary px-4 py-3.5">
        <span className="grid size-7 place-items-center rounded-full bg-accent text-primary"><Bot className="size-3.5" /></span>
        <span>
          <span className="block text-xs leading-4 font-bold text-white">OASIS Assistant</span>
          <span className="block text-[9px] leading-[14px] text-white/40">AI Chatbot · Online</span>
        </span>
      </div>
      <div className="flex-1 space-y-3 overflow-y-auto p-3" aria-live="polite">
        {messages.map((m, idx) => (
          <p key={idx} className={cn('max-w-[85%] rounded-[10px] px-3 py-2 text-xs leading-5', m.from === 'bot' ? 'bg-chip text-primary' : 'ml-auto w-fit bg-primary text-white')}>
            {m.text}
          </p>
        ))}
      </div>
      <div className="flex flex-wrap gap-1.5 px-3 pb-2">
        {SUGGESTIONS.map((s) => (
          <button key={s} type="button" onClick={() => ask(s)} className="rounded-full border border-blue-200 bg-blue-50 px-2 py-1 text-[9px] font-semibold text-link hover:bg-blue-100">{s}</button>
        ))}
      </div>
      <form onSubmit={onSubmit} className="flex gap-2 border-t border-primary/[0.06] p-3">
        <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Ask a question…" aria-label="Ask the assistant" className="h-[34px] flex-1 rounded-md border border-primary/10 bg-[#f8fafd] px-3 text-xs text-primary placeholder:text-primary/50 focus:border-link focus:outline-none" />
        <button type="submit" disabled={!draft.trim()} aria-label="Send" className="grid size-[34px] place-items-center rounded-md bg-primary text-white disabled:opacity-40"><Send className="size-[13px]" /></button>
      </form>
    </aside>
  );
}
