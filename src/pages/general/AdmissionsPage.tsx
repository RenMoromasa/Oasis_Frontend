import { useState, type ComponentType } from 'react';
import { CalendarDays, CheckCircle2, ClipboardList, CreditCard, Download, ExternalLink, FileText, Info, Send } from 'lucide-react';
import { Em, PageHero, Wrap } from '../../components/general/PublicUI';
import { useOASIS } from '../../context/OASISContext';
import { institution } from '../../data/mockData';
import { admissionRequirements, bareNumber, downloadableForms, DOWN_PAYMENT, enrollmentSchedule, enrollmentSteps } from '../../data/siteData';
import { cn, peso } from '../../lib/format';
import { navigate, useLocation } from '../../lib/router';

type Section = 'requirements' | 'forms' | 'steps' | 'schedule';

const sections: { id: Section; label: string; icon: ComponentType<{ className?: string }> }[] = [
  { id: 'requirements', label: 'Requirements', icon: ClipboardList },
  { id: 'forms', label: 'Downloadable Forms', icon: Download },
  { id: 'steps', label: 'Enrollment Steps', icon: CheckCircle2 },
  { id: 'schedule', label: 'Enrollment Schedule', icon: CalendarDays },
];

const reqIcons = [FileText, CheckCircle2, ClipboardList, FileText, CheckCircle2];

/** Generates a simple printable form (text) so "Download" works without a server. */
function downloadForm(name: string, file: string) {
  const body = [
    institution.name.toUpperCase(),
    institution.address,
    '',
    name.toUpperCase(),
    '',
    'Full Name: ________________________________________',
    'Program:   [ ] AMT   [ ] AVIONICS',
    'Contact No.: ______________________  Email: ______________________',
    'Address: __________________________________________________________',
    '',
    'Signature over printed name: ______________________   Date: __________',
    '',
    `Submit to the Admissions Office · ${institution.officeHours} · ${institution.phone}`,
  ].join('\r\n');
  const url = URL.createObjectURL(new Blob([body], { type: 'text/plain;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `${file}.txt`;
  a.click();
  URL.revokeObjectURL(url);
}

export function AdmissionsPage() {
  const { query } = useLocation();
  const { isAuthenticated } = useOASIS();
  const initial = query.get('section') as Section | null;
  const [section, setSection] = useState<Section>(initial && sections.some((s) => s.id === initial) ? initial : 'requirements');
  const portalTarget = isAuthenticated ? '/portal' : '/login';
  const active = sections.find((s) => s.id === section)!;

  return (
    <>
      <PageHero crumb="Admissions" title={<>Join <Em>Orson Aerospace</Em></>} subtitle="Everything you need to apply, enroll, and start your aviation training for AY 2027–2028." />

      {/* OASIS banner */}
      <section className="bg-link">
        <Wrap className="flex flex-wrap items-center justify-between gap-4 py-4">
          <div className="flex items-center gap-3">
            <span className="grid size-8 place-items-center rounded bg-white/15 text-white"><ExternalLink className="size-4" /></span>
            <div>
              <p className="text-sm leading-5 font-semibold text-white">OASIS — {institution.systemFull}</p>
              <p className="text-xs leading-4 text-white/65">Apply online, upload requirements, and track your admission status.</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => navigate('/admissions/apply')} className="flex items-center gap-2 rounded border border-white/30 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10">
              <Send className="size-3.5" /> Apply Online
            </button>
            <button onClick={() => navigate(portalTarget)} className="flex items-center gap-2 rounded bg-accent px-5 py-2.5 text-sm font-semibold text-primary hover:bg-gold-300">
              Go to OASIS Portal <ExternalLink className="size-3.5" />
            </button>
          </div>
        </Wrap>
      </section>

      <Wrap className="grid gap-10 py-12 lg:grid-cols-[240px_1fr]">
        <aside className="space-y-4">
          <p className="text-[10px] leading-[15px] font-semibold tracking-[1px] text-primary uppercase">Sections</p>
          <nav className="flex flex-col gap-1" aria-label="Admissions sections">
            {sections.map((s) => (
              <button
                key={s.id}
                onClick={() => setSection(s.id)}
                aria-current={section === s.id}
                className={cn('flex items-center gap-3 rounded px-4 py-3 text-left text-sm leading-5 font-medium', section === s.id ? 'bg-primary text-white' : 'text-primary hover:bg-chip')}
              >
                <s.icon className={cn('size-[15px]', section === s.id ? 'text-accent' : 'text-link')} /> {s.label}
              </button>
            ))}
          </nav>
          <div className="rounded-md border border-amber-200 bg-[#fef7ea] p-4">
            <p className="flex items-center gap-2 text-xs font-semibold text-primary"><CreditCard className="size-3.5 text-accent" /> Down Payment Required</p>
            <p className="pt-2 text-xs leading-5 text-muted-foreground">
              A minimum down payment of <strong className="text-primary">{peso(DOWN_PAYMENT).replace('.00', '')}</strong> is required upon enrollment to confirm your slot.
            </p>
          </div>
          <div className="rounded-md border border-primary/10 p-4">
            <p className="flex items-center gap-2 text-xs font-semibold text-primary"><Info className="size-3.5 text-link" /> Need Help?</p>
            <p className="pt-2 text-xs leading-5 text-link">
              Visit the Admissions Office, {institution.officeHours}, or call <strong className="text-primary">{bareNumber(institution.phone)}</strong>.
            </p>
          </div>
        </aside>

        <div className="min-w-0">
          <div className="flex items-center gap-3">
            <span className="h-6 w-1 rounded-full bg-accent" aria-hidden />
            <h2 className="font-display text-2xl leading-8 font-light text-primary">
              {section === 'requirements' ? 'Admission Requirements' : active.label}
            </h2>
          </div>

          {section === 'requirements' && (
            <div className="animate-fade-in">
              <p className="pt-2 pl-4 text-sm text-link">Prepare these documents before submitting your application. Scans can be uploaded online through OASIS.</p>
              <ul className="mt-6 space-y-3">
                {admissionRequirements.map((r, i) => {
                  const Icon = reqIcons[i % reqIcons.length];
                  return (
                    <li key={r.name} className="flex items-start gap-4 rounded-md border border-primary/10 bg-white px-5 py-5">
                      <span className="grid size-9 shrink-0 place-items-center rounded bg-chip text-link"><Icon className="size-4" /></span>
                      <span>
                        <span className="block text-sm leading-5 font-semibold text-primary">{r.name}</span>
                        <span className="block pt-0.5 text-xs text-muted-foreground">{r.note}</span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {section === 'forms' && (
            <ul className="mt-6 animate-fade-in space-y-3">
              {downloadableForms.map((f) => (
                <li key={f.file} className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-primary/10 px-5 py-4">
                  <span className="flex items-center gap-3">
                    <FileText className="size-4 text-link" />
                    <span>
                      <span className="block text-sm font-semibold text-primary">{f.name}</span>
                      <span className="block text-xs text-muted-foreground">{f.note}</span>
                    </span>
                  </span>
                  <button onClick={() => downloadForm(f.name, f.file)} className="flex items-center gap-1.5 rounded border border-link px-3 py-1.5 text-xs font-semibold text-link hover:bg-chip">
                    <Download className="size-3.5" /> Download
                  </button>
                </li>
              ))}
            </ul>
          )}

          {section === 'steps' && (
            <ol className="mt-6 animate-fade-in space-y-3">
              {enrollmentSteps.map((s, i) => (
                <li key={s.title} className="flex gap-4 rounded-md border border-primary/10 px-5 py-4">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-sm font-bold text-accent">{i + 1}</span>
                  <span>
                    <span className="block text-sm font-semibold text-primary">{s.title}</span>
                    <span className="block pt-0.5 text-xs leading-5 text-muted-foreground">{s.text}</span>
                  </span>
                </li>
              ))}
            </ol>
          )}

          {section === 'schedule' && (
            <div className="mt-6 animate-fade-in overflow-hidden rounded-md border border-primary/10">
              <table className="w-full text-sm">
                <thead className="bg-chip text-[10px] tracking-[0.5px] text-link uppercase">
                  <tr><th className="px-4 py-2.5 text-left">Activity</th><th className="px-4 py-2.5 text-left">Dates</th><th className="hidden px-4 py-2.5 text-left sm:table-cell">Notes</th></tr>
                </thead>
                <tbody>
                  {enrollmentSchedule.map((r) => (
                    <tr key={r.period} className="border-t border-primary/5">
                      <td className="px-4 py-3 font-semibold text-primary">{r.period}</td>
                      <td className="px-4 py-3 text-muted-foreground">{r.dates}</td>
                      <td className="hidden px-4 py-3 text-xs text-hint sm:table-cell">{r.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-md bg-primary px-6 py-6">
            <div className="flex items-center gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-md bg-accent/20 text-accent"><CreditCard className="size-6" /></span>
              <div>
                <p className="text-base leading-6 font-semibold text-white">Enrollment Down Payment</p>
                <p className="text-sm leading-5 text-white/55">Pay the {peso(DOWN_PAYMENT).replace('.00', '')} down payment online and upload your proof of payment.</p>
              </div>
            </div>
            <button onClick={() => navigate(portalTarget)} className="flex items-center gap-2 rounded bg-accent px-5 py-2.5 text-sm font-semibold text-primary hover:bg-gold-300">
              Pay via OASIS <ExternalLink className="size-3.5" />
            </button>
          </div>
        </div>
      </Wrap>
    </>
  );
}
