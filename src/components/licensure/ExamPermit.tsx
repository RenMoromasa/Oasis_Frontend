import { CalendarDays, Clock, MapPin, ShieldCheck } from 'lucide-react';
import { institution, licensurePrograms } from '../../data/mockData';
import { formatDate, formatDateTime } from '../../lib/format';
import type { LicensureRegistration } from '../../types/oasis';
import { BrandMark } from '../ui/Brand';
import { Barcode } from './Barcode';

export function ExamPermit({ registration }: { registration: LicensureRegistration }) {
  const r = registration;
  const programName = licensurePrograms.find((p) => p.code === r.program)?.name ?? r.program;
  const initials = r.examineeName.split(' ').filter(Boolean).map((n) => n[0]).slice(0, 2).join('');
  const totalMinutes = r.subjects.reduce((s, x) => s + x.durationMinutes, 0);

  return (
    <article className="relative mx-auto max-w-3xl overflow-hidden rounded-3xl border-2 border-navy-900 bg-white shadow-xl print:rounded-none print:shadow-none">
      {/* Header */}
      <header className="flex items-center gap-4 bg-navy-950 px-7 py-5 text-white">
        <BrandMark className="size-16 ring-2 ring-gold-300/60" />
        <div className="flex-1">
          <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-gold-300">{institution.name}</p>
          <h2 className="text-xl font-extrabold tracking-tight">Licensure Examination Permit</h2>
          <p className="text-xs text-navy-300">CAAP-accredited Testing Center · {r.slot.caapWindow}</p>
        </div>
        <div className="text-right">
          <p className="text-[10px] uppercase tracking-widest text-navy-300">Serial ID</p>
          <p className="font-mono text-sm font-bold text-gold-300">{r.serialId}</p>
        </div>
      </header>
      <div className="h-1.5 bg-gradient-to-r from-gold-400 via-gold-300 to-emerald-500" />

      <div className="relative grid gap-6 p-7 sm:grid-cols-[140px_1fr]">
        {/* Photo */}
        <div className="flex flex-col items-center gap-2">
          {r.documents.idPhoto?.previewUrl ? (
            <img src={r.documents.idPhoto.previewUrl} alt="Examinee" className="size-[132px] rounded-xl border-2 border-slate-200 object-cover" />
          ) : (
            <div className="grid size-[132px] place-items-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 text-3xl font-extrabold text-slate-400">{initials}</div>
          )}
          <p className="text-[10px] uppercase tracking-wider text-slate-400">2x2 ID Photo</p>
        </div>

        {/* Details */}
        <div className="space-y-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Examinee</p>
            <p className="text-2xl font-extrabold uppercase tracking-tight text-navy-950">{r.examineeName}</p>
            <p className="text-sm text-slate-600">
              {programName}{r.externalTrack && ` (${r.externalTrack} track)`} · <strong>{r.examType}</strong> Examination
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="flex items-center gap-1 text-[10px] font-bold uppercase text-slate-400"><CalendarDays className="size-3" /> Date</p>
              <p className="mt-0.5 text-sm font-bold text-slate-800">{formatDate(r.slot.date, { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' })}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="flex items-center gap-1 text-[10px] font-bold uppercase text-slate-400"><Clock className="size-3" /> Session</p>
              <p className="mt-0.5 text-sm font-bold text-slate-800">{r.slot.session} · {r.slot.time}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="flex items-center gap-1 text-[10px] font-bold uppercase text-slate-400"><MapPin className="size-3" /> Venue</p>
              <p className="mt-0.5 text-sm font-bold text-slate-800">{r.slot.venue}</p>
            </div>
          </div>
        </div>

        {/* Validation stamp */}
        {r.status === 'Confirmed' && (
          <div className="pointer-events-none absolute right-8 top-4 hidden -rotate-12 sm:block">
            <div className="grid size-28 place-items-center rounded-full border-4 border-double border-emerald-600/80 text-center text-emerald-700/90">
              <div>
                <ShieldCheck className="mx-auto size-6" />
                <p className="text-[11px] font-extrabold uppercase leading-tight tracking-wider">Validated</p>
                <p className="text-[8px] font-bold uppercase">OACTI Licensure Unit</p>
                <p className="text-[8px] font-bold">{r.confirmedAt ? formatDate(r.confirmedAt, { month: 'short', day: 'numeric', year: 'numeric' }) : ''}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Subjects */}
      <div className="px-7">
        <table className="w-full overflow-hidden rounded-xl text-sm ring-1 ring-slate-200">
          <thead className="bg-slate-100 text-[10px] uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-3 py-2 text-left">#</th>
              <th className="px-3 py-2 text-left">Code</th>
              <th className="px-3 py-2 text-left">Subject</th>
              <th className="px-3 py-2 text-center">Items</th>
              <th className="px-3 py-2 text-center">Duration</th>
            </tr>
          </thead>
          <tbody>
            {r.subjects.map((s, i) => (
              <tr key={s.code} className="border-t border-slate-100">
                <td className="px-3 py-2 text-slate-400">{i + 1}</td>
                <td className="px-3 py-2 font-mono text-xs font-bold text-navy-800">{s.code}</td>
                <td className="px-3 py-2 font-medium text-slate-800">{s.title}</td>
                <td className="px-3 py-2 text-center">{s.items}</td>
                <td className="px-3 py-2 text-center">{s.durationMinutes} min</td>
              </tr>
            ))}
            <tr className="border-t border-slate-200 bg-slate-50 font-bold">
              <td className="px-3 py-2" colSpan={3}>{r.subjects.length} subject(s)</td>
              <td className="px-3 py-2 text-center">{r.subjects.reduce((s, x) => s + x.items, 0)}</td>
              <td className="px-3 py-2 text-center">{totalMinutes} min</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="grid gap-6 p-7 sm:grid-cols-[1fr_260px]">
        <div className="text-xs text-slate-600">
          <p className="mb-1.5 font-bold uppercase tracking-wider text-slate-500">Examination reminders</p>
          <ul className="list-disc space-y-0.5 pl-4">
            <li>Arrive at least 30 minutes before your session. Late examinees will not be admitted.</li>
            <li>Present this permit and one (1) valid government-issued ID.</li>
            <li>Bring black ballpoint pens, a non-programmable calculator, and pencil.</li>
            <li>Mobile phones, smart watches, and reviewers are strictly prohibited inside the room.</li>
          </ul>
          <div className="mt-6 flex items-end gap-8">
            <div className="w-48 border-t border-slate-400 pt-1 text-center text-[10px] text-slate-500">Licensure Examination Coordinator</div>
            <div className="text-[10px] text-slate-400">Issued: {r.confirmedAt ? formatDateTime(r.confirmedAt) : '—'}</div>
          </div>
        </div>
        <div className="flex flex-col justify-end">
          <Barcode value={r.serialId} />
          <p className="mt-2 text-center text-[10px] text-slate-400">Paid {r.payment.channel} · Ref {r.payment.referenceNumber}</p>
        </div>
      </div>
    </article>
  );
}
