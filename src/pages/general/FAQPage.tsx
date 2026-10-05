import { useState } from 'react';
import { ChevronDown, ChevronRight, MessageCircle } from 'lucide-react';
import { openChatbot } from '../../components/general/ChatbotWidget';
import { Em, PageHero } from '../../components/general/PublicUI';
import { institution } from '../../data/mockData';
import { useFaqs } from '../../hooks/useData';
import { bareNumber } from '../../data/siteData';
import { cn } from '../../lib/format';

export function FAQPage() {
  const faqs = useFaqs();
  const [open, setOpen] = useState<string[]>([]);
  const allOpen = open.length === faqs.length;
  const toggle = (id: string) => setOpen((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));

  return (
    <>
      <PageHero crumb="FAQ" title={<>Frequently Asked <Em>Questions</Em></>} subtitle="Quick answers about tuition, admissions, payments, school records, and licensure examinations." />

      <div className="mx-auto w-full max-w-[768px] px-6 py-14">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="h-6 w-1 rounded-full bg-accent" aria-hidden />
            <h2 className="font-display text-xl leading-7 font-semibold text-primary">{faqs.length} Questions</h2>
          </div>
          <button onClick={() => setOpen(allOpen ? [] : faqs.map((f) => f.id))} className="text-xs leading-4 font-bold text-link hover:underline">
            {allOpen ? 'Collapse all' : 'Expand all'}
          </button>
        </div>

        <div className="space-y-3 pt-8">
          {faqs.map((f) => {
            const isOpen = open.includes(f.id);
            return (
              <div key={f.id} className={cn('overflow-hidden rounded-[10px] border transition-colors', isOpen ? 'border-link/30' : 'border-primary/10')}>
                <button onClick={() => toggle(f.id)} aria-expanded={isOpen} className="flex w-full items-center justify-between gap-4 bg-white px-6 py-5 text-left hover:bg-chip/40">
                  <span className="text-base leading-[22px] font-semibold text-primary">{f.question}</span>
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-chip text-primary">
                    <ChevronDown className={cn('size-[15px] transition-transform duration-200', isOpen && 'rotate-180')} />
                  </span>
                </button>
                <div className={cn('grid transition-all duration-300', isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}>
                  <div className="overflow-hidden">
                    <p className="px-6 pb-5 text-sm leading-6 text-muted-foreground">{f.answer}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-12 flex flex-wrap items-center gap-4 rounded-[10px] border border-primary/8 bg-chip p-6">
          <span className="grid size-11 shrink-0 place-items-center rounded-[10px] bg-link/15 text-link"><MessageCircle className="size-[22px]" /></span>
          <div className="min-w-0 flex-1">
            <p className="text-sm leading-5 font-semibold text-primary">Still have questions?</p>
            <p className="pt-0.5 text-xs leading-[19.5px] font-bold text-muted-foreground">
              Our Admissions and Registrar’s offices are happy to assist. Reach us at{' '}
              <a href={`mailto:${institution.email}`} className="text-link hover:underline">{institution.email}</a> or call{' '}
              <span className="text-primary">{bareNumber(institution.phone)}</span>.
            </p>
          </div>
          <button onClick={openChatbot} className="flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm leading-5 font-semibold text-white hover:bg-navy-900">
            Chatbot <ChevronRight className="size-3.5" />
          </button>
        </div>
      </div>
    </>
  );
}
