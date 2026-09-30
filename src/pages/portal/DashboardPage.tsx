import { ArrowRight, BookOpen, CalendarCheck, FileCheck2, MapPin, PlaneTakeoff, TrendingUp, Wallet } from 'lucide-react';
import { ColorBar, PortalCard, PortalPage, SectionLabel } from '../../components/portal/PortalUI';
import { useOASIS } from '../../context/OASISContext';
import { currentGrades, PORTAL_TODAY, portalAnnouncements, portalEvents, portalStudent, portalSubjects, ratingFor, type Day } from '../../data/portalData';
import { cn, formatTime, peso } from '../../lib/format';
import { Link, navigate } from '../../lib/router';
import { useAssessmentSummary } from './BalancePage';

const DAY_KEYS: (Day | null)[] = [null, 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', null];

export function DashboardPage() {
  const { requirements, unreadAnnouncementIds } = useOASIS();
  const { balance, pct } = useAssessmentSummary();

  const today = new Date(`${PORTAL_TODAY}T00:00:00`);
  const dayKey = DAY_KEYS[today.getDay()];
  const todaysClasses = dayKey ? portalSubjects.filter((s) => s.days.includes(dayKey)).sort((a, b) => a.start.localeCompare(b.start)) : [];

  const units = portalSubjects.reduce((s, x) => s + x.units, 0);
  const gwa = currentGrades.reduce((s, g) => s + (g.prelim ?? 0) * portalSubjects.find((x) => x.code === g.code)!.units, 0) / units;
  const verified = requirements.filter((r) => r.status === 'Verified').length;
  const upcoming = portalEvents.filter((e) => e.date > PORTAL_TODAY).slice(0, 4);

  const metrics = [
    { label: 'GWA (Prelim)', value: gwa.toFixed(2), hint: ratingFor(gwa), icon: TrendingUp, to: '/portal/grades', cls: 'bg-primary text-white', hintCls: 'text-accent' },
    { label: 'Enrolled Units', value: units, hint: `${portalSubjects.length} subjects`, icon: BookOpen, to: '/portal/study-load', cls: 'bg-blue-50 text-link', hintCls: 'opacity-70' },
    { label: 'Attendance', value: '97.2%', hint: 'This semester', icon: CalendarCheck, to: '/portal/schedule', cls: 'bg-teal-50 text-teal-700', hintCls: 'opacity-70' },
    { label: 'Requirements', value: `${verified}/${requirements.length}`, hint: 'Verified', icon: FileCheck2, to: '/portal/requirements', cls: 'bg-amber-50 text-amber-700', hintCls: 'opacity-70' },
  ];

  return (
    <PortalPage title={`Welcome back, ${portalStudent.firstName.split(' ')[0]}!`} subtitle={`${portalStudent.yearLevel} · ${portalStudent.section} · ${portalStudent.semester}, ${portalStudent.academicYear}`}>
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {metrics.map((m) => (
          <button key={m.label} onClick={() => navigate(m.to)} className={cn('rounded-2xl px-5 py-5 text-left transition-transform hover:-translate-y-0.5', m.cls)}>
            <m.icon className="size-4 opacity-70" />
            <p className="mt-3 font-display text-2xl leading-8 font-bold">{m.value}</p>
            <p className="text-[9px] leading-[13.5px] font-semibold tracking-[0.9px] uppercase opacity-60">{m.label}</p>
            <p className={cn('text-[11px] leading-4', m.hintCls)}>{m.hint}</p>
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <PortalCard>
          <div className="flex items-center justify-between border-b border-primary/[0.06] px-5 py-4">
            <div>
              <SectionLabel>Today’s Classes</SectionLabel>
              <p className="text-xs text-primary">{today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
            </div>
            <Link to="/portal/schedule" className="flex items-center gap-1 text-xs font-semibold text-link hover:underline">Full schedule <ArrowRight className="size-3" /></Link>
          </div>
          {todaysClasses.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-hint">No classes today.</p>
          ) : (
            <ul className="divide-y divide-primary/5">
              {todaysClasses.map((s) => (
                <li key={s.code} className="flex items-center gap-4 px-5 py-3.5">
                  <ColorBar color={s.color} className="h-9" />
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-[10px] text-hint">{formatTime(s.start)} – {formatTime(s.end)}</p>
                    <p className="text-sm leading-5 font-semibold text-primary">{s.code} · {s.title}</p>
                    <p className="flex items-center gap-1 text-[11px] text-muted-foreground"><MapPin className="size-3" /> {s.room} · {s.instructor}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </PortalCard>

        <div className="space-y-6">
          <div className="rounded-2xl bg-primary px-6 py-5">
            <p className="text-[10px] leading-[15px] font-bold tracking-[1px] text-white/50 uppercase">Balance Due</p>
            <p className="mt-1 font-display text-3xl leading-9 font-bold text-white">{peso(balance)}</p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/20"><div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} /></div>
            <div className="mt-3 flex items-center justify-between">
              <p className="text-xs text-white/60">{pct}% settled</p>
              <Link to="/portal/balance" className="flex items-center gap-1 text-xs font-semibold text-accent hover:underline"><Wallet className="size-3" /> View fees</Link>
            </div>
          </div>

          <PortalCard>
            <div className="flex items-center justify-between border-b border-primary/[0.06] px-5 py-4">
              <SectionLabel>Upcoming Events</SectionLabel>
              <Link to="/portal/calendar" className="text-xs font-semibold text-link hover:underline">Calendar</Link>
            </div>
            <ul className="divide-y divide-primary/5">
              {upcoming.map((e) => (
                <li key={e.id} className="flex items-center justify-between gap-3 px-5 py-3">
                  <span className="text-xs font-semibold text-primary">{e.title}</span>
                  <span className="shrink-0 text-[10px] text-hint">{new Date(`${e.date}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                </li>
              ))}
            </ul>
          </PortalCard>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <PortalCard>
          <div className="flex items-center justify-between border-b border-primary/[0.06] px-5 py-4">
            <SectionLabel>Announcements</SectionLabel>
            <Link to="/portal/announcements" className="text-xs font-semibold text-link hover:underline">View all</Link>
          </div>
          <ul className="divide-y divide-primary/5">
            {portalAnnouncements.slice(0, 3).map((a) => (
              <li key={a.id} className="px-5 py-3">
                <p className="flex items-center gap-2 text-[10px] text-hint">
                  {unreadAnnouncementIds.includes(a.id) && <span className="rounded-full bg-accent/10 px-1.5 font-bold tracking-[0.9px] text-accent uppercase">New</span>}
                  {a.category} · {a.date}
                </p>
                <p className="text-sm leading-5 font-semibold text-primary">{a.title}</p>
              </li>
            ))}
          </ul>
        </PortalCard>

        <PortalCard className="flex flex-col justify-between px-6 py-5">
          <div>
            <SectionLabel>Licensure Examination</SectionLabel>
            <p className="mt-2 text-sm leading-5 font-semibold text-primary">CAAP theoretical & practical exam reservations</p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">Reserve a CAAP examination slot, upload credentials, and print your examination permit once confirmed.</p>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button onClick={() => navigate('/portal/licensure')} className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-navy-900">
              <PlaneTakeoff className="size-3.5" /> My Reservations
            </button>
            <button onClick={() => navigate('/licensure/register')} className="rounded-md border border-primary/[0.12] px-4 py-2 text-xs font-semibold text-muted-foreground hover:bg-chip">
              Reserve a Slot
            </button>
          </div>
        </PortalCard>
      </div>
    </PortalPage>
  );
}
