import { useState, type FormEvent } from 'react';
import { ChevronRight, Clock, ExternalLink, Mail, MapPin, Phone } from 'lucide-react';
import { Em, PageHero, Wrap } from '../../components/general/PublicUI';
import { useOASIS } from '../../context/OASISContext';
import { institution } from '../../data/mockData';
import { cn } from '../../lib/format';

const mapEmbed = `https://www.google.com/maps?q=${encodeURIComponent(institution.address)}&output=embed`;

const blank = { name: '', email: '', subject: '', message: '' };

export function ContactPage() {
  const { pushToast } = useOASIS();
  const [form, setForm] = useState(blank);
  const [errors, setErrors] = useState<Partial<Record<keyof typeof blank, string>>>({});

  const cards = [
    { label: 'Our Location', icon: MapPin, tone: 'bg-amber-50 text-amber-600', body: <a href={institution.mapUrl} target="_blank" rel="noopener noreferrer" className="hover:text-link hover:underline">{institution.address}</a> },
    { label: 'Our Phone', icon: Phone, tone: 'bg-blue-50 text-link', body: <>{institution.phone}<br />{institution.mobile}</> },
    { label: 'Our Email', icon: Mail, tone: 'bg-emerald-50 text-emerald-600', body: <a href={`mailto:${institution.email}`} className="hover:text-link hover:underline">{institution.email}</a> },
    { label: 'Office Hours', icon: Clock, tone: 'bg-purple-50 text-purple-600', body: institution.officeHours },
  ];

  const set = (k: keyof typeof blank, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const err: typeof errors = {};
    if (form.name.trim().length < 2) err.name = 'Please enter your name.';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) err.email = 'Please enter a valid email.';
    if (!form.subject.trim()) err.subject = 'Please add a subject.';
    if (form.message.trim().length < 10) err.message = 'Please write at least 10 characters.';
    setErrors(err);
    if (Object.keys(err).length) return;
    // No backend in the prototype: hand the message to the visitor's email app, addressed to the school.
    const body = `${form.message}\n\n— ${form.name} (${form.email})`;
    window.location.href = `mailto:${institution.email}?subject=${encodeURIComponent(form.subject)}&body=${encodeURIComponent(body)}`;
    pushToast({ tone: 'success', title: 'Opening your email app', message: `Your message is addressed to ${institution.email}.` });
    setForm(blank);
  };

  const input = (k: keyof typeof blank) =>
    cn('w-full rounded-md border bg-white px-3.5 text-sm text-primary placeholder:text-hint focus:border-link focus:ring-3 focus:ring-link/15 focus:outline-none', errors[k] ? 'border-red-300' : 'border-primary/15');

  return (
    <>
      <PageHero crumb="Contact Us" title={<>We&apos;d Love to <Em>Hear from You</Em></>} subtitle="Questions about admissions, programs, payments, or licensure exams? Reach out and our offices will get back to you." />

      <Wrap className="grid gap-10 py-14 lg:grid-cols-2">
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            {cards.map((c) => (
              <div key={c.label} className="flex gap-4 rounded-md border border-primary/10 bg-white p-5">
                <span className={cn('grid size-10 shrink-0 place-items-center rounded-md', c.tone)}><c.icon className="size-[18px]" /></span>
                <div className="min-w-0">
                  <p className="text-[10px] leading-[15px] font-semibold tracking-[1px] text-link uppercase">{c.label}</p>
                  <p className="pt-1 text-sm leading-5 break-words text-primary">{c.body}</p>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={onSubmit} noValidate className="rounded-md border border-primary/10 bg-white p-6">
            <div className="flex items-center gap-3">
              <span className="h-6 w-1 rounded-full bg-accent" aria-hidden />
              <h2 className="font-display text-xl leading-7 font-semibold text-primary">Send Us a Message</h2>
            </div>
            <div className="grid gap-4 pt-5 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-medium text-primary">Full Name</span>
                <input value={form.name} onChange={(e) => set('name', e.target.value)} className={cn(input('name'), 'mt-1.5 h-[42px]')} autoComplete="name" />
                {errors.name && <span className="text-[11px] text-red-600">{errors.name}</span>}
              </label>
              <label className="block">
                <span className="text-xs font-medium text-primary">Email Address</span>
                <input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} className={cn(input('email'), 'mt-1.5 h-[42px]')} autoComplete="email" />
                {errors.email && <span className="text-[11px] text-red-600">{errors.email}</span>}
              </label>
              <label className="block sm:col-span-2">
                <span className="text-xs font-medium text-primary">Subject</span>
                <input value={form.subject} onChange={(e) => set('subject', e.target.value)} className={cn(input('subject'), 'mt-1.5 h-[42px]')} />
                {errors.subject && <span className="text-[11px] text-red-600">{errors.subject}</span>}
              </label>
              <label className="block sm:col-span-2">
                <span className="text-xs font-medium text-primary">Message</span>
                <textarea value={form.message} onChange={(e) => set('message', e.target.value)} placeholder="Write your message here…" rows={5} className={cn(input('message'), 'mt-1.5 py-3')} />
                {errors.message && <span className="text-[11px] text-red-600">{errors.message}</span>}
              </label>
            </div>
            <button type="submit" className="mt-5 flex w-full items-center justify-center gap-2 rounded-md bg-accent py-3 text-sm font-semibold text-primary hover:bg-gold-300">
              Send Message <ChevronRight className="size-4" />
            </button>
          </form>
        </div>

        <div>
          <div className="flex items-center gap-3">
            <span className="h-6 w-1 rounded-full bg-link" aria-hidden />
            <h2 className="font-display text-xl leading-7 font-semibold text-primary">Find Us on the Map</h2>
          </div>
          <div className="mt-5 overflow-hidden rounded-md border border-primary/10 shadow-md">
            <iframe title="Map to Orson Aerospace College and Technology" src={mapEmbed} className="h-[480px] w-full border-0 bg-[#eeeeee]" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3">
            <p className="flex items-center gap-1.5 text-xs text-link"><MapPin className="size-3.5 text-accent" /> {institution.address}</p>
            <a href={institution.mapUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs font-semibold text-link hover:underline">
              Get directions <ExternalLink className="size-3" />
            </a>
          </div>
        </div>
      </Wrap>
    </>
  );
}
