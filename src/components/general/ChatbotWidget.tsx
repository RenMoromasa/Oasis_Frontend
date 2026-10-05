import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Bot, MessageCircle, RotateCcw, Send, Sparkles, X } from 'lucide-react';
import { chatbotFallback, chatbotGreeting, chatbotIntents, chatbotSuggestions } from '../../data/mockData';
import { cn, uid } from '../../lib/format';
import type { ChatMessage } from '../../types/oasis';
import { Tooltip } from '../ui/Tooltip';

const timeNow = () => new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

/** Keyword-scored intent matcher — stands in for the AI helpdesk backend. */
export function getBotReply(input: string) {
  const text = input.toLowerCase();
  let best = { score: 0, reply: chatbotFallback };
  for (const intent of chatbotIntents) {
    const score = intent.keywords.reduce((s, k) => (text.includes(k) ? s + k.length : s), 0);
    if (score > best.score) best = { score, reply: intent.reply };
  }
  return best.reply;
}

const OPEN_EVENT = 'oasis:open-chatbot';

/** Opens the floating helpdesk from anywhere in the app. */
// eslint-disable-next-line react-refresh/only-export-components
export const openChatbot = () => window.dispatchEvent(new Event(OPEN_EVENT));

const seedHistory: ChatMessage[] = [
  ...chatbotGreeting,
  { id: 'cm-1', from: 'user', text: 'What time is the registrar open?', time: '09:01' },
  { id: 'cm-2', from: 'bot', text: getBotReply('office hours'), time: '09:01' },
];

export function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(seedHistory);
  const [draft, setDraft] = useState('');
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, typing, open]);

  const send = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || typing) return;
    setMessages((m) => [...m, { id: uid('cm'), from: 'user', text: trimmed, time: timeNow() }]);
    setDraft('');
    setTyping(true);
    window.setTimeout(() => {
      setMessages((m) => [...m, { id: uid('cm'), from: 'bot', text: getBotReply(trimmed), time: timeNow() }]);
      setTyping(false);
    }, 700 + Math.random() * 600);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    send(draft);
  };

  return (
    <div className="no-print">
      {/* Launcher */}
      <button
        onClick={() => setOpen((o) => !o)}
        className={cn(
          'fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full bg-navy-900 py-3 pl-3 pr-5 text-sm font-semibold text-white shadow-xl shadow-navy-900/30 transition-all hover:bg-navy-800',
          open && 'pointer-events-none scale-90 opacity-0',
        )}
        aria-label="Open AI helpdesk"
      >
        <span className="relative grid size-8 place-items-center rounded-full bg-gold-400 text-navy-950">
          <MessageCircle className="size-4" />
          <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full bg-emerald-400 ring-2 ring-navy-900" />
        </span>
        Ask AERO
      </button>

      {/* Slide-out panel */}
      <div
        className={cn(
          'fixed bottom-0 right-0 z-50 flex h-[min(640px,100dvh)] w-full flex-col overflow-hidden bg-white shadow-2xl shadow-navy-950/30 transition-all duration-300 sm:bottom-5 sm:right-5 sm:w-[380px] sm:rounded-3xl',
          open ? 'translate-x-0 opacity-100' : 'pointer-events-none translate-x-[110%] opacity-0',
        )}
        role="dialog"
        aria-label="AI Helpdesk"
        aria-hidden={!open}
        inert={!open}
      >
        <div className="bg-runway relative px-5 pb-5 pt-4 text-white">
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-2xl bg-gold-400 text-navy-950">
              <Bot className="size-5" />
            </div>
            <div className="flex-1">
              <p className="font-bold">AERO Helpdesk</p>
              <p className="flex items-center gap-1.5 text-xs text-navy-200">
                <span className="size-1.5 rounded-full bg-emerald-400" /> Online · replies instantly
              </p>
            </div>
            <Tooltip content="Reset conversation" side="bottom" labelOnly>
              <button onClick={() => setMessages(chatbotGreeting)} className="rounded-lg p-1.5 text-navy-200 hover:bg-white/10 hover:text-white" aria-label="Reset conversation">
                <RotateCcw className="size-4" />
              </button>
            </Tooltip>
            <Tooltip content="Close helpdesk" side="bottom" labelOnly>
              <button onClick={() => setOpen(false)} className="rounded-lg p-1.5 text-navy-200 hover:bg-white/10 hover:text-white" aria-label="Close helpdesk">
                <X className="size-5" />
              </button>
            </Tooltip>
          </div>
        </div>

        <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-slate-50 px-4 py-4">
          {messages.map((m) => (
            <div key={m.id} className={cn('flex gap-2', m.from === 'user' && 'justify-end')}>
              {m.from === 'bot' && (
                <div className="mt-1 grid size-7 shrink-0 place-items-center rounded-full bg-navy-900 text-gold-300">
                  <Sparkles className="size-3.5" />
                </div>
              )}
              <div className="max-w-[80%]">
                <div
                  className={cn(
                    'rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed',
                    m.from === 'bot' ? 'rounded-tl-md bg-white text-slate-700 ring-1 ring-slate-200' : 'rounded-tr-md bg-navy-800 text-white',
                  )}
                >
                  {m.text}
                </div>
                <p className={cn('mt-1 text-[10px] text-slate-400', m.from === 'user' && 'text-right')}>{m.time}</p>
              </div>
            </div>
          ))}
          {typing && (
            <div className="flex gap-2">
              <div className="grid size-7 place-items-center rounded-full bg-navy-900 text-gold-300">
                <Sparkles className="size-3.5" />
              </div>
              <div className="flex items-center gap-1 rounded-2xl rounded-tl-md bg-white px-4 py-3 ring-1 ring-slate-200">
                {[0, 150, 300].map((d) => (
                  <span key={d} className="size-1.5 animate-bounce rounded-full bg-slate-400" style={{ animationDelay: `${d}ms` }} />
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-slate-100 bg-white px-3 pb-3 pt-2">
          <div className="mb-2 flex gap-1.5 overflow-x-auto pb-1">
            {chatbotSuggestions.map((s) => (
              <button
                key={s}
                onClick={() => send(s)}
                className="whitespace-nowrap rounded-full border border-navy-100 bg-navy-50 px-3 py-1 text-xs font-medium text-navy-700 hover:bg-navy-100"
              >
                {s}
              </button>
            ))}
          </div>
          <form onSubmit={onSubmit} className="flex items-center gap-2">
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Type your question…"
              className="h-11 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm focus:border-navy-400 focus:bg-white focus:outline-none"
              aria-label="Message"
            />
            <Tooltip content="Send message" labelOnly>
              <button type="submit" disabled={!draft.trim() || typing} className="grid size-11 place-items-center rounded-xl bg-gold-400 text-navy-950 hover:bg-gold-300 disabled:opacity-40" aria-label="Send">
                <Send className="size-4" />
              </button>
            </Tooltip>
          </form>
          <p className="mt-2 text-center text-[10px] text-slate-400">AERO is an automated assistant. Verify official matters with the Registrar.</p>
        </div>
      </div>
    </div>
  );
}
