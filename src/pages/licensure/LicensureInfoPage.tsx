import { useState } from 'react';
import { ArrowRight, BookOpenCheck, CalendarClock, ClipboardCheck, FileText, Hammer, PenLine, Search, Wallet } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card, CardHeader } from '../../components/ui/Card';
import { Tabs } from '../../components/ui/Tabs';
import { caapWindows, feeSchedules, licensurePrograms } from '../../data/mockData';
import { peso } from '../../lib/format';
import { navigate } from '../../lib/router';
import type { ExamProgram, ExamType } from '../../types/oasis';

const programLabel: Record<ExamProgram, string> = { AMT: 'AMT', AVT: 'AVT', PPL: 'PPL', EXT: 'External Graduate' };

export function LicensureInfoPage() {
  const [prog, setProg] = useState<Exclude<ExamProgram, 'EXT'>>('AMT');
  const info = licensurePrograms.find((p) => p.code === prog)!;

  return (
    <div>
      <section className="bg-runway text-white">
        <div className="mx-auto max-w-7xl px-6 py-16">
          <Badge tone="gold" className="bg-gold-400/15 text-gold-200 ring-gold-300/30">Licensure & Assessment Unit</Badge>
          <h1 className="mt-4 max-w-3xl text-4xl font-extrabold tracking-tight sm:text-5xl">CAAP Licensure Examinations</h1>
          <p className="mt-4 max-w-2xl text-lg text-navy-200">
            OACTI hosts theoretical and practical licensure examinations for AMT, AVT, and PPL candidates — including graduates of other CAAP-approved schools. Reserve your slot online in four simple steps.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" variant="accent" iconRight={<ArrowRight className="size-4" />} onClick={() => navigate('/licensure/register')}>Reserve an Exam Slot</Button>
            <Button size="lg" variant="light" icon={<Search className="size-4" />} onClick={() => navigate('/licensure/status')}>Track Reservation / Print Permit</Button>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-10 px-6 py-12">
        {/* Exam types */}
        <div className="grid gap-6 md:grid-cols-2">
          {[
            { type: 'Theoretical', icon: PenLine, text: 'Written, multiple-choice knowledge tests administered per subject. Examinees may take all subjects or only the subjects they still need to pass. AMT has 7 subjects; AVT has 6.', points: ['Computer-based / paper-based', '50–80 items per subject', '70% passing rate per subject'] },
            { type: 'Practical', icon: Hammer, text: 'Hands-on skills assessment and oral examination conducted by CAAP inspectors in the OACTI hangar and avionics shop. Requires a passing theoretical result.', points: ['Task-based hangar / bench assessment', 'Oral exam with CAAP inspector', 'Complete PPE required'] },
          ].map((t) => (
            <Card key={t.type} className="p-7">
              <div className="flex items-center gap-3">
                <div className="grid size-12 place-items-center rounded-2xl bg-navy-900 text-gold-300"><t.icon className="size-6" /></div>
                <h2 className="text-xl font-bold text-navy-950">{t.type} Examination</h2>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-slate-600">{t.text}</p>
              <ul className="mt-4 flex flex-wrap gap-2">{t.points.map((p) => <Badge key={p} tone="navy">{p}</Badge>)}</ul>
            </Card>
          ))}
        </div>

        {/* CAAP windows */}
        <Card>
          <CardHeader icon={<CalendarClock className="size-4" />} title="CAAP Schedule Windows" subtitle="Examination blocks released by the Civil Aviation Authority of the Philippines" />
          <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
            {caapWindows.map((w) => (
              <div key={w.id} className="rounded-2xl border border-slate-200 p-4">
                <Badge tone={w.type === 'Theoretical' ? 'info' : 'success'}>{w.type}</Badge>
                <p className="mt-2 font-bold text-navy-950">{w.name}</p>
                <p className="text-sm text-slate-600">{w.dates}</p>
                <p className="mt-2 text-xs font-semibold text-gold-700">Registration: {w.registration}</p>
              </div>
            ))}
          </div>
        </Card>

        <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
          {/* Subjects */}
          <Card>
            <CardHeader
              icon={<BookOpenCheck className="size-4" />}
              title="Examination Subjects"
              action={
                <Tabs<Exclude<ExamProgram, 'EXT'>>
                  value={prog}
                  onChange={setProg}
                  items={[{ value: 'AMT', label: 'AMT' }, { value: 'AVT', label: 'AVT' }, { value: 'PPL', label: 'PPL' }]}
                />
              }
            />
            <div className="p-5">
              <p className="text-sm text-slate-500">{info.description}</p>
              {(['Theoretical', 'Practical'] as ExamType[]).map((type) => (
                <div key={type} className="mt-5">
                  <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">{type} · {info.subjects[type].length} subjects</p>
                  <ul className="divide-y divide-slate-100 rounded-2xl ring-1 ring-slate-200">
                    {info.subjects[type].map((s) => (
                      <li key={s.code} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
                        <span><span className="mr-2 font-mono text-xs font-bold text-navy-700">{s.code}</span>{s.title}</span>
                        <span className="whitespace-nowrap text-xs text-slate-500">{s.items} items · {s.durationMinutes} min</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Card>

          <div className="space-y-6">
            {/* Fee schedule */}
            <Card className="overflow-hidden">
              <CardHeader icon={<Wallet className="size-4" />} title="Fee Schedule" subtitle="Per examinee, per reservation" />
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-4 py-2.5 text-left">Program</th>
                      <th className="px-4 py-2.5 text-left">Type</th>
                      <th className="px-4 py-2.5 text-right">Per subject</th>
                      <th className="px-4 py-2.5 text-right">Orientation</th>
                      <th className="px-4 py-2.5 text-right">Processing</th>
                    </tr>
                  </thead>
                  <tbody>
                    {feeSchedules.map((f) => (
                      <tr key={`${f.program}-${f.examType}`} className="border-t border-slate-100">
                        <td className="px-4 py-2 font-semibold">{programLabel[f.program]}</td>
                        <td className="px-4 py-2 text-slate-600">{f.examType}</td>
                        <td className="px-4 py-2 text-right font-mono">{peso(f.perSubject)}</td>
                        <td className="px-4 py-2 text-right font-mono">{peso(f.orientationFee)}</td>
                        <td className="px-4 py-2 text-right font-mono">{peso(f.processingFee)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="border-t border-slate-100 px-4 py-3 text-xs text-slate-500">Example: full AMT theoretical (7 subjects) = 7 × ₱1,500 + ₱1,000 orientation + ₱500 processing = <strong>{peso(12_000)}</strong>.</p>
            </Card>

            {/* Requirements */}
            <Card className="p-5">
              <p className="mb-3 flex items-center gap-2 text-sm font-bold text-navy-950"><ClipboardCheck className="size-4 text-gold-500" /> Documentary Requirements</p>
              <ul className="space-y-2 text-sm text-slate-600">
                {['Transcript of Records (TOR)', 'Certificate of Graduation or CHED/TESDA Special Order', 'Recent 2x2 ID photo (white background)', 'Proof of payment (GCash or bank transfer)'].map((r) => (
                  <li key={r} className="flex gap-2"><FileText className="mt-0.5 size-4 shrink-0 text-emerald-600" /> {r}</li>
                ))}
              </ul>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
