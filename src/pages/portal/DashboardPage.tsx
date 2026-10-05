import type { ComponentType } from 'react';
import { ArrowRight, BookOpen, CalendarDays, ChartNoAxesColumn, CheckCircle2, ClipboardCheck, ClipboardList, Clock, CreditCard, FileText, GraduationCap, Megaphone, TrendingUp, Upload, UserRound, Wallet } from 'lucide-react';
import { PortalCard, ratingStyles } from '../../components/portal/PortalUI';
import { PORTAL_TODAY, portalStudent, ratingFor } from '../../data/portalData';
import { useAssessmentSummary, useGrades, usePortalAnnouncements, usePortalEvents, useSubjects } from '../../hooks/useData';
import { cn, peso } from '../../lib/format';
import { Link, navigate } from '../../lib/router';

const DAY = 86_400_000;
const daysUntil = (iso: string) => Math.round((new Date(`${iso}T00:00:00`).getTime() - new Date(`${PORTAL_TODAY}T00:00:00`).getTime()) / DAY);
const shortDate = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

/** Quick-access tiles (colours from the Figma dashboard). */
const QUICK: { to: string; label: string; icon: ComponentType<{ className?: string }>; color: string }[] = [
  { to: '/portal/profile', label: 'My Profile', icon: UserRound, color: '#475569' },
  { to: '/portal/study-load', label: 'Study Load', icon: BookOpen, color: '#1a5cad' },
  { to: '/portal/schedule', label: 'Schedule', icon: Clock, color: '#7c3aed' },
  { to: '/portal/grades', label: 'Grades', icon: ChartNoAxesColumn, color: '#0d9488' },
  { to: '/portal/assessments', label: 'Assessments', icon: ClipboardList, color: '#ea580c' },
  { to: '/portal/records', label: 'Records', icon: FileText, color: '#0891b2' },
  { to: '/portal/prospectus', label: 'Prospectus', icon: GraduationCap, color: '#db2777' },
  { to: '/portal/calendar', label: 'Calendar', icon: CalendarDays, color: '#051830' },
  { to: '/portal/enrollment', label: 'Enrollment', icon: ClipboardCheck, color: '#16a34a' },
  { to: '/portal/balance', label: 'Balance', icon: Wallet, color: '#dc2626' },
  { to: '/portal/payments', label: 'Payments', icon: CreditCard, color: '#b45309' },
  { to: '/portal/requirements', label: 'Requirements', icon: Upload, color: '#9333ea' },
];

export function DashboardPage() {
  const portalSubjects = useSubjects();
  const { currentGrades } = useGrades();
  const portalEvents = usePortalEvents();
  const { unreadIds } = usePortalAnnouncements();
  const { balance } = useAssessmentSummary();

  const units = portalSubjects.reduce((s, x) => s + x.units, 0);
  const rows = portalSubjects.map((s) => ({ ...s, prelim: currentGrades.find((g) => g.code === s.code)?.prelim ?? null }));
  const graded = rows.filter((r) => r.prelim !== null);
  const gwa = graded.reduce((s, r) => s + (r.prelim ?? 0) * r.units, 0) / Math.max(1, graded.reduce((s, r) => s + r.units, 0));

  // Upcoming graded work from the academic calendar
  const tasks = portalEvents
    .filter((e) => (e.type === 'Exam / Assessment' || e.type === 'Submission Deadline') && e.date >= PORTAL_TODAY)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((e) => {
      const code = portalSubjects.find((s) => e.title.includes(s.code))?.code;
      const kind = e.type === 'Submission Deadline' ? 'Project' : /midterm|final|major/i.test(e.title) ? 'Major Exam' : 'Quiz';
      return { ...e, code, kind, dueSoon: daysUntil(e.date) <= 7 };
    });
  const dueSoon = tasks.filter((t) => t.dueSoon).length;

  const stats = [
    { icon: TrendingUp, cls: 'bg-blue-50 text-link', value: gwa.toFixed(2), label: 'GWA', hint: 'Prelim period' },
    { icon: BookOpen, cls: 'bg-teal-50 text-teal-600', value: units, label: 'Units Enrolled', hint: 'This semester' },
    { icon: ClipboardList, cls: 'bg-orange-50 text-orange-600', value: tasks.length, label: 'Pending Tasks', hint: `${dueSoon} due · ${tasks.length - dueSoon} upcoming` },
    { icon: CheckCircle2, cls: 'bg-emerald-50 text-emerald-600', value: '97.2%', label: 'Attendance', hint: 'Current rate' },
  ];
  const quickHint: Record<string, string> = {
    'My Profile': 'Personal info', 'Study Load': `${units} units`, Schedule: 'Weekly timetable', Grades: `GWA ${gwa.toFixed(2)}`, Assessments: 'View scores', Records: 'Academic history',
    Prospectus: 'Curriculum map', Calendar: 'Events', Enrollment: 'COR & status', Balance: balance > 0 ? `${peso(balance).replace('.00', '')} due` : 'Fully paid', Payments: 'Payment history', Requirements: 'Submitted docs',
  };
  const kindCls: Record<string, string> = { Project: 'bg-amber-50 text-amber-700', Quiz: 'bg-blue-50 text-link', 'Major Exam': 'bg-red-50 text-red-700' };

  return (
    <div className="mx-auto w-full max-w-[1280px] px-4 py-7 sm:px-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-primary to-[#0d2d5a] px-6 py-5">
        <div>
          <p className="text-[10px] font-bold tracking-[1.5px] text-accent uppercase">{portalStudent.semester} · {portalStudent.academicYear}</p>
          <p className="pt-1 font-display text-2xl font-light text-white">Welcome back, {portalStudent.firstName.split(' ')[0]}!</p>
          <p className="text-xs text-white/50">{portalStudent.yearLevel} · {portalStudent.section} · {portalStudent.programName}</p>
        </div>
        {dueSoon > 0 && (
          <Link to="/portal/assessments" className="flex items-center gap-2 rounded-[10px] border border-accent/30 bg-accent/15 px-4 py-2.5 text-accent hover:bg-accent/25">
            <Clock className="size-4" />
            <span><span className="block text-xs font-bold">{dueSoon} Due Soon</span><span className="block text-[10px] text-accent/70">submission pending</span></span>
          </Link>
        )}
      </div>

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <PortalCard key={s.label} className="px-5 py-4">
            <span className={cn('grid size-8 place-items-center rounded-[10px]', s.cls)}><s.icon className="size-4" /></span>
            <p className="pt-3 font-display text-2xl leading-8 font-bold text-primary">{s.value}</p>
            <p className="text-xs font-semibold text-primary">{s.label}</p>
            <p className="text-[11px] text-hint">{s.hint}</p>
          </PortalCard>
        ))}
      </div>

      <p className="pb-2 text-[10px] font-bold tracking-[1px] text-primary uppercase">Quick Access</p>
      <div className="mb-4 grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {QUICK.map((q) => (
          <Link key={q.to} to={q.to} className="group flex flex-col items-center gap-1.5 rounded-2xl border border-primary/[0.07] bg-white px-2 py-4 text-center shadow-sm transition-shadow hover:shadow-md">
            <span className="grid size-9 place-items-center rounded-[10px] text-white transition-transform group-hover:scale-110" style={{ backgroundColor: q.color }}><q.icon className="size-4" /></span>
            <span className="text-xs font-semibold text-primary">{q.label}</span>
            <span className="text-[10px] text-hint">{quickHint[q.label]}</span>
          </Link>
        ))}
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {balance > 0 && (
          <button type="button" onClick={() => navigate('/portal/balance')} className="flex items-center gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"><Wallet className="size-3.5" /> Balance due: {peso(balance).replace('.00', '')} · Click to view</button>
        )}
        {unreadIds.length > 0 && (
          <button type="button" onClick={() => navigate('/portal/announcements')} className="flex items-center gap-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100"><Megaphone className="size-3.5" /> {unreadIds.length} new announcement{unreadIds.length > 1 ? 's' : ''} · Click to read</button>
        )}
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <PortalCard>
          <div className="flex items-center justify-between gap-3 border-b border-primary/[0.06] px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold text-primary">Prelim Grades</h2>
              <p className="text-[10px] text-hint">Midterm grades will be posted after examination period</p>
            </div>
            <Link to="/portal/grades" className="flex items-center gap-1 text-xs font-semibold text-link hover:underline">View all <ArrowRight className="size-3" /></Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-left">
              <thead>
                <tr className="bg-[#f8fafd] text-[10px] font-bold tracking-[0.5px] text-hint uppercase">
                  <th className="py-2.5 pl-5">Subject</th><th className="px-3 text-center">Units</th><th className="px-3 text-center">Prelim</th><th className="pr-5">Rating</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  const rating = r.prelim !== null ? ratingFor(r.prelim) : null;
                  return (
                    <tr key={r.code} className="border-b border-primary/[0.04]">
                      <td className="py-2.5 pl-5"><p className="text-xs font-bold text-primary">{r.code}</p><p className="text-[10px] text-hint">{r.title}</p></td>
                      <td className="px-3 text-center text-xs text-muted-foreground">{r.units}</td>
                      <td className={cn('px-3 text-center text-sm font-bold', rating ? ratingStyles[rating].text : 'text-hint')}>{r.prelim ?? '—'}</td>
                      <td className="pr-5">{rating && <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-semibold', ratingStyles[rating].pill)}>{rating}</span>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="flex items-center justify-between px-5 py-3 text-[10px] text-hint">Prelim Period Only · Subject to change <span className="text-sm font-bold text-primary">GWA <span className="text-link">{gwa.toFixed(2)}</span></span></p>
        </PortalCard>

        <PortalCard className="self-start">
          <div className="flex items-center justify-between border-b border-primary/[0.06] px-5 py-4">
            <h2 className="text-sm font-semibold text-primary">Upcoming Deadlines</h2>
            <Link to="/portal/assessments" className="flex items-center gap-1 text-xs font-semibold text-link hover:underline">All <ArrowRight className="size-3" /></Link>
          </div>
          <ul>
            {tasks.slice(0, 4).map((t) => (
              <li key={t.id} className="border-b border-primary/[0.04] px-5 py-3">
                <p className="flex items-center gap-2 text-[10px]">
                  <span className={cn('rounded px-1.5 py-0.5 font-bold', kindCls[t.kind])}>{t.kind}</span>
                  {t.code && <span className="font-mono text-hint">{t.code}</span>}
                  <span className={cn('ml-auto rounded-full px-2 py-0.5 font-bold', t.dueSoon ? 'bg-accent/15 text-[#b87a00]' : 'bg-chip text-muted-foreground')}>{t.dueSoon ? 'Due Soon' : 'Upcoming'}</span>
                </p>
                <p className="pt-1 text-xs font-semibold text-primary">{t.title}</p>
                <p className="text-[10px] text-hint">{shortDate(t.date)}</p>
              </li>
            ))}
            {tasks.length === 0 && <li className="px-5 py-8 text-center text-xs text-hint">Nothing due — you’re all caught up.</li>}
          </ul>
          <p className="px-5 py-3 text-[10px] text-hint">Dates come from your academic calendar.</p>
        </PortalCard>
      </div>
    </div>
  );
}
