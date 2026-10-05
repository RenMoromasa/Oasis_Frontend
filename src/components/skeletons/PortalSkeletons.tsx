import type { ReactNode } from 'react';
import { portalStudent } from '../../data/portalData';
import { cn } from '../../lib/format';
import { InfoNote, PortalCard, PortalPage } from '../portal/PortalUI';
import { Skeleton, SkeletonCircle, SkeletonLine, SkeletonRegion, SkeletonTable, SkeletonText } from '../ui/Skeleton';

/* ─────────────────────────────────────────────────────────────
   Student-portal skeletons. Each one renders the real PortalPage
   frame (title and subtitle come from the signed-in session, so
   they never shimmer) and mirrors the page body's grid, padding
   and row heights so nothing shifts when the data arrives.
   ───────────────────────────────────────────────────────────── */

const times = (n: number) => Array.from({ length: n }, (_, i) => i);
const term = `${portalStudent.semester} · ${portalStudent.academicYear}`;

const HEAD = 'bg-[#f8fafd] text-[10px] leading-[15px] font-bold tracking-[0.5px] text-hint uppercase';

/** Header row inside a PortalCard (same box as CardSection). */
function CardHead({ right = true }: { right?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-primary/[0.06] px-5 py-4">
      <SkeletonLine lh="h-[15px]" w="w-32" />
      {right && <SkeletonLine lh="h-4" w="w-16" />}
    </div>
  );
}

/** Coloured stat tile placeholder. `dark` mirrors the navy first tile. */
function Tile({ className, dark, children }: { className: string; dark?: boolean; children: ReactNode }) {
  return <div className={cn('rounded-2xl', dark ? 'bg-primary' : 'bg-white ring-1 ring-primary/[0.07] ring-inset', className)}>{children}</div>;
}

const ActionSkeleton = () => <Skeleton className="h-[34px] w-[112px] rounded-md" />;

function Region({ children }: { children: ReactNode }) {
  return <SkeletonRegion label="Loading your records">{children}</SkeletonRegion>;
}

/* ───────── Dashboard ───────── */

export function DashboardSkeleton() {
  return (
    <div className="mx-auto w-full max-w-[1280px] px-4 py-7 sm:px-6">
      <Region>
        <div className="mb-5 rounded-2xl bg-primary px-6 py-5">
          <SkeletonLine lh="h-[15px]" w="w-40" tone="dark" />
          <SkeletonLine lh="h-8" w="w-72" tone="dark" className="mt-1" />
          <SkeletonLine lh="h-4" w="w-96 max-w-full" tone="dark" />
        </div>
        <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {times(4).map((i) => (
            <PortalCard key={i} className="px-5 py-4">
              <Skeleton className="size-8 rounded-[10px]" />
              <SkeletonLine lh="h-8" w="w-16" className="mt-3" />
              <SkeletonLine lh="h-4" w="w-24" />
              <SkeletonLine lh="h-[16.5px]" w="w-20" />
            </PortalCard>
          ))}
        </div>
        <SkeletonLine lh="h-[15px]" w="w-24" className="mb-2" />
        <div className="mb-4 grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {times(12).map((i) => (
            <div key={i} className="flex flex-col items-center gap-1.5 rounded-2xl border border-primary/[0.07] bg-white px-2 py-4 shadow-sm">
              <Skeleton className="size-9 rounded-[10px]" />
              <SkeletonLine lh="h-4" w="w-16" />
              <SkeletonLine lh="h-[15px]" w="w-14" />
            </div>
          ))}
        </div>
        <div className="mb-6 flex gap-2"><Skeleton className="h-[34px] w-56 rounded-md" /><Skeleton className="h-[34px] w-60 rounded-md" /></div>
        <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
          <PortalCard>
            <div className="border-b border-primary/[0.06] px-5 py-4"><SkeletonLine lh="h-5" w="w-28" /><SkeletonLine lh="h-[15px]" w="w-64" /></div>
            {times(7).map((i) => (
              <div key={i} className="flex items-center gap-4 border-b border-primary/[0.04] px-5 py-2.5">
                <div className="flex-1"><SkeletonLine lh="h-4" w="w-16" /><SkeletonLine lh="h-[15px]" w="w-44" /></div>
                <SkeletonLine lh="h-5" w="w-8" />
                <Skeleton className="h-5 w-20 rounded-full" />
              </div>
            ))}
          </PortalCard>
          <PortalCard className="self-start">
            <div className="border-b border-primary/[0.06] px-5 py-4"><SkeletonLine lh="h-5" w="w-36" /></div>
            {times(4).map((i) => (
              <div key={i} className="border-b border-primary/[0.04] px-5 py-3">
                <SkeletonLine lh="h-[19px]" w="w-32" />
                <SkeletonLine lh="h-4" w="w-4/5" className="mt-1" />
                <SkeletonLine lh="h-[15px]" w="w-20" />
              </div>
            ))}
          </PortalCard>
        </div>
      </Region>
    </div>
  );
}

/* ───────── Announcements ───────── */

export function PortalAnnouncementsSkeleton() {
  return (
    <PortalPage width="narrow" title="Announcements" subtitle="School-wide announcements and notices">
      <Region>
        <div className="mb-5 flex flex-wrap gap-2">
          {['w-[62px]', 'w-[68px]', 'w-[78px]', 'w-[58px]', 'w-[108px]'].map((w, i) => <Skeleton key={i} className={cn('h-8 rounded-full', w)} />)}
        </div>
        <div className="space-y-3">
          {times(6).map((i) => (
            <div key={i} className="overflow-hidden rounded-2xl border border-primary/[0.07] bg-white shadow-sm">
            <div className="flex items-start gap-4 px-6 py-5">
              <Skeleton className="size-8 shrink-0 rounded-md" />
              <div className="min-w-0 flex-1">
                <SkeletonLine lh="h-[17.5px]" w="w-24" />
                <SkeletonLine lh="h-[19.25px]" w={i % 2 ? 'w-3/5' : 'w-4/5'} className="mt-1" />
                <SkeletonLine lh="h-[15px]" w="w-24" className="mt-0.5" />
              </div>
              <SkeletonCircle className="mt-0.5 size-5 shrink-0" />
            </div>
            {i === 0 && (
              <div className="border-t border-primary/5 px-6 pt-5 pb-5">
                <SkeletonText lines={3} lh="h-[22.75px]" />
                <div className="mt-4 border-t border-primary/5 pt-4"><SkeletonLine lh="h-[15px]" w="w-72" /></div>
              </div>
            )}
            </div>
          ))}
        </div>
      </Region>
    </PortalPage>
  );
}

/* ───────── Study Load ───────── */

const SUBJECT_HEADERS = [
  { label: '', className: 'w-[56px] py-3 pl-6' },
  { label: 'Subject Code', className: 'py-3 pr-4' },
  { label: 'Subject Title', className: 'py-3 pr-4' },
  { label: 'Type', className: 'py-3 pr-4' },
  { label: 'Units', className: 'py-3 pr-4 text-center' },
  { label: 'Instructor', className: 'py-3 pr-4' },
  { label: 'Schedule', className: 'py-3 pr-4' },
  { label: 'Room', className: 'py-3 pr-6' },
];

export function StudyLoadSkeleton() {
  const info = [
    ['Student Name', portalStudent.fullName],
    ['Student ID', portalStudent.studentId],
    ['Program', portalStudent.program],
    ['Year / Section', `${portalStudent.yearLevel} · ${portalStudent.section}`],
    ['Semester', portalStudent.semester],
    ['Academic Year', portalStudent.academicYear],
    ['Status', portalStudent.status],
    ['Adviser', portalStudent.adviser],
  ];
  return (
    <PortalPage title="Study Load" subtitle={term} action={<ActionSkeleton />}>
      <Region>
        <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          {times(4).map((i) => (
            <Tile key={i} dark={i === 0} className="flex flex-col items-center px-4 py-[18px]">
              <SkeletonLine lh="h-9" w="w-10" tone={i === 0 ? 'dark' : 'light'} />
              <SkeletonLine lh="h-[16.5px]" w="w-20" tone={i === 0 ? 'dark' : 'light'} />
            </Tile>
          ))}
        </div>
        <PortalCard>
          {/* Session data — shown for real */}
          <dl className="grid grid-cols-2 gap-x-4 gap-y-4 border-b border-primary/[0.07] bg-[#f8fafd] px-6 py-5 md:grid-cols-4">
            {info.map(([label, value]) => (
              <div key={label}>
                <dt className="text-[9px] leading-3 font-bold tracking-[0.9px] text-hint uppercase">{label}</dt>
                <dd className="mt-1 text-xs leading-[16.5px] font-semibold text-primary">{value}</dd>
              </div>
            ))}
          </dl>
          <SkeletonTable
            headers={SUBJECT_HEADERS}
            rows={7}
            rowClass="h-24 border-b border-primary/5"
            headClass="border-b border-primary/[0.07] text-[10px] leading-[15px] font-bold tracking-[0.5px] text-hint uppercase"
            tableClass="w-full min-w-[900px] text-left"
            cellWidths={['w-1.5', 'w-16', 'w-36', 'w-16', 'w-6 mx-auto', 'w-28', 'w-24', 'w-24']}
          />
          <div className="border-t border-primary/5 bg-[#f8fafd] px-6 py-3"><SkeletonLine lh="h-[15px]" w="w-3/4" /></div>
        </PortalCard>
      </Region>
    </PortalPage>
  );
}

/* ───────── Schedule ───────── */

export function ScheduleSkeleton() {
  return (
    <PortalPage width="wide" title="Weekly Schedule" subtitle={term}>
      <Region>
        <div className="mb-5 flex flex-wrap gap-2">
          {times(7).map((i) => <Skeleton key={i} className={cn('h-[29px] rounded-full', i % 2 ? 'w-56' : 'w-48')} />)}
        </div>
        <PortalCard className="mb-6">
          <div className="overflow-x-auto">
            <div className="grid min-w-[860px] grid-cols-[59px_repeat(5,minmax(0,1fr))]">
              <div className="h-12 border-r border-b border-primary/[0.07]" />
              {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map((d, i) => (
                <div key={d} className={cn('grid h-12 place-items-center border-b border-primary/[0.07]', i < 4 && 'border-r')}>
                  <span className="text-xs leading-4 font-bold tracking-[1.2px] text-primary uppercase">{d}</span>
                </div>
              ))}
              <div className="h-[672px] border-r border-primary/[0.07]" />
              {times(5).map((c) => (
                <div key={c} className={cn('relative h-[660px]', c < 4 && 'border-r border-primary/[0.07]')}>
                  {[60 + c * 30, 300 - c * 20, 480].map((top, k) => (
                    <Skeleton key={k} className="absolute inset-x-1 rounded-md" style={{ top, height: k === 1 ? 116 : 86 }} />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </PortalCard>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {times(7).map((i) => (
            <div key={i} className="flex gap-4 rounded-[10px] border border-primary/[0.07] bg-white px-4 py-4 shadow-sm">
              <Skeleton className="w-1 shrink-0 rounded-full" />
              <div className="min-w-0 flex-1">
                <SkeletonLine lh="h-[15px]" w="w-16" />
                <SkeletonLine lh="h-[19.25px]" w="w-4/5" />
                <SkeletonLine lh="h-[15px]" w="w-32" className="mt-1" />
                <SkeletonLine lh="h-[15px]" w="w-28" className="mt-0.5" />
              </div>
            </div>
          ))}
        </div>
      </Region>
    </PortalPage>
  );
}

/* ───────── Grades ───────── */

export function GradesSkeleton() {
  return (
    <PortalPage title="Grades" subtitle={`${term} · ${portalStudent.programName}`}>
      <Region>
        <div className="mb-6 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl bg-primary px-6 py-6">
            <SkeletonLine lh="h-[15px]" w="w-40" tone="dark" />
            <SkeletonLine lh="h-12" w="w-28" tone="dark" className="mt-2" />
            <SkeletonLine lh="h-5" w="w-20" tone="dark" className="mt-1" />
            <SkeletonLine lh="h-[15px]" w="w-24" tone="dark" className="mt-0.5" />
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-4 rounded-2xl border border-primary/[0.07] bg-white px-6 py-6 md:col-span-2">
            {times(4).map((i) => (
              <div key={i}>
                <SkeletonLine lh="h-8" w="w-10" />
                <SkeletonLine lh="h-[16.5px]" w="w-28" />
              </div>
            ))}
          </div>
        </div>
        <PortalCard className="mb-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-primary/[0.07] px-6 py-4">
            <p className="text-sm leading-5 font-semibold text-primary">Subject Grades</p>
            <SkeletonLine lh="h-[15px]" w="w-64" />
          </div>
          <SkeletonTable
            headers={[
              { label: 'Subject Code', className: 'py-3 pr-4 pl-6' },
              { label: 'Subject Title', className: 'w-[287px] py-3 pr-10' },
              { label: 'Units', className: 'py-3 pr-4 text-center' },
              { label: 'Prelim', className: 'py-3 pr-4 text-center' },
              { label: 'Midterm', className: 'py-3 pr-4 text-center' },
              { label: 'Final Grade', className: 'py-3 pr-4 text-center' },
              { label: 'Rating', className: 'py-3 pr-6' },
            ]}
            rows={7}
            rowClass="h-[59px] border-b border-primary/5"
            headClass={cn('border-b border-primary/[0.06]', HEAD)}
            tableClass="w-full min-w-[820px] text-left"
            cellWidths={['w-14', 'w-48', 'w-4 mx-auto', 'w-6 mx-auto', 'w-6 mx-auto', 'w-6 mx-auto', 'w-16']}
          />
        </PortalCard>
        <div className="rounded-2xl border border-primary/[0.07] bg-white px-5 py-5">
          <p className="text-[10px] leading-[15px] font-bold tracking-[1px] text-hint uppercase">Grading Scale</p>
          <div className="mt-3 flex flex-wrap gap-2">{times(5).map((i) => <Skeleton key={i} className="h-[29.5px] w-36 rounded-full" />)}</div>
        </div>
      </Region>
    </PortalPage>
  );
}

/* ───────── Assessments ───────── */

export function AssessmentsSkeleton() {
  return (
    <PortalPage width="narrow" title="Assessments" subtitle={`Quizzes, examinations, and submissions · ${portalStudent.semester}`}>
      <Region>
        <div className="mb-5 flex gap-2"><Skeleton className="h-8 w-[88px] rounded-full" /><Skeleton className="h-8 w-14 rounded-full" /></div>
        <div className="space-y-3">
          {times(6).map((i) => (
            <PortalCard key={i} className="flex items-center gap-4 px-6 py-5">
              <Skeleton className="w-1.5 self-stretch rounded-full" />
              <Skeleton className="size-8 shrink-0 rounded-md" />
              <div className="min-w-0 flex-1">
                <SkeletonLine lh="h-5" w="w-3/5" />
                <SkeletonLine lh="h-[15px]" w="w-2/5" />
                <SkeletonLine lh="h-4" w="w-48" className="mt-1" />
              </div>
              <Skeleton className="h-[19px] w-20 rounded-full" />
            </PortalCard>
          ))}
        </div>
      </Region>
    </PortalPage>
  );
}

/* ───────── Academic records ───────── */

export function AcademicRecordsSkeleton() {
  return (
    <PortalPage title="Academic Records" subtitle={`Official academic history for ${portalStudent.fullName}`} action={<ActionSkeleton />}>
      <Region>
        <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          {times(4).map((i) => (
            <Tile key={i} dark={i === 0} className="px-5 py-5">
              <SkeletonLine lh="h-[25px]" w="w-20" tone={i === 0 ? 'dark' : 'light'} />
              <SkeletonLine lh="h-[13.5px]" w="w-24" tone={i === 0 ? 'dark' : 'light'} className="mt-1" />
              <SkeletonLine lh="h-[15px]" w="w-16" tone={i === 0 ? 'dark' : 'light'} />
            </Tile>
          ))}
        </div>
        <div className="space-y-3">
          {times(3).map((i) => (
            <PortalCard key={i}>
              <div className="flex items-center gap-4 px-6 py-4">
                <Skeleton className="size-[15px] shrink-0" />
                <div className="min-w-0 flex-1">
                  <SkeletonLine lh="h-5" w="w-56" />
                  <SkeletonLine lh="h-[16.5px]" w="w-24" />
                </div>
                <Skeleton className="h-5 w-24 rounded-md" />
                <Skeleton className="size-4 shrink-0" />
              </div>
              {i === 0 && (
                <div className="border-t border-primary/[0.06]">
                  <SkeletonTable
                    headers={['Subject Code', 'Subject Title', 'Units', 'Grade', 'Rating', 'Remarks'].map((label, k) => ({
                      label,
                      className: cn('py-3 pr-4', k === 0 && 'pl-6', (k === 2 || k === 3) && 'text-center', k === 5 && 'pr-6'),
                    }))}
                    rows={8}
                    rowClass="h-[53.5px] border-b border-primary/[0.04]"
                    headClass="bg-[#f8fafd] text-[10px] leading-[15px] font-bold tracking-[1px] text-hint uppercase"
                    tableClass="w-full min-w-[760px] text-left"
                    cellWidths={['w-14', 'w-48', 'w-4 mx-auto', 'w-9 mx-auto', 'w-32', 'w-14']}
                    footerClass="py-3.5"
                  />
                </div>
              )}
            </PortalCard>
          ))}
        </div>
        <SkeletonLine lh="h-[15px]" w="w-96 max-w-full" className="mx-auto mt-8" />
      </Region>
    </PortalPage>
  );
}

/* ───────── Prospectus ───────── */

export function ProspectusSkeleton() {
  return (
    <PortalPage width="narrow" title="Prospectus" subtitle={portalStudent.programName}>
      <Region>
        <div className="mb-6 rounded-2xl bg-primary px-6 py-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <SkeletonLine lh="h-[15px]" w="w-32" tone="dark" />
              <SkeletonLine lh="h-9" w="w-40" tone="dark" className="mt-1" />
            </div>
            <SkeletonLine lh="h-7" w="w-12" tone="dark" />
          </div>
          <Skeleton tone="dark" className="mt-4 h-2 rounded-full" />
          <div className="mt-5 flex gap-6">
            {times(3).map((i) => (
              <div key={i}>
                <SkeletonLine lh="h-7" w="w-8" tone="dark" />
                <SkeletonLine lh="h-[13.5px]" w="w-16" tone="dark" />
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-3">
          {times(8).map((i) => (
            <div key={i} className="flex items-center gap-4 rounded-2xl border border-primary/[0.07] bg-white px-6 py-[18px] shadow-sm">
              <SkeletonCircle className="size-2 shrink-0" />
              <div className="min-w-0 flex-1">
                <SkeletonLine lh="h-5" w="w-48" />
                <SkeletonLine lh="h-[15px]" w="w-36" />
              </div>
              <Skeleton className="size-3.5 shrink-0" />
            </div>
          ))}
        </div>
      </Region>
    </PortalPage>
  );
}

/* ───────── Calendar ───────── */

export function CalendarSkeleton() {
  return (
    <PortalPage width="wide" title="Academic Calendar" subtitle={term}>
      <Region>
        <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
          <PortalCard>
            <div className="flex items-center justify-between border-b border-primary/[0.07] px-6 py-5">
              <Skeleton className="size-7 rounded-md" />
              <SkeletonLine lh="h-6" w="w-32" />
              <Skeleton className="size-7 rounded-md" />
            </div>
            <div className="grid grid-cols-7 border-b border-primary/[0.07]">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <div key={d} className="py-3 text-center text-[10px] leading-[15px] tracking-[0.5px] text-hint uppercase">{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7">
              {times(35).map((i) => (
                <div key={i} className={cn('flex h-[88px] flex-col items-center border-b border-primary/[0.07] pt-5 sm:h-[129px]', i % 7 !== 6 && 'border-r')}>
                  <SkeletonCircle className="size-7 opacity-70" />
                </div>
              ))}
            </div>
            <div className="px-6 py-5">
              <SkeletonLine lh="h-[15px]" w="w-32" />
              <SkeletonLine lh="h-4" w="w-48" className="mt-2" />
            </div>
          </PortalCard>
          <div className="space-y-4">
            <PortalCard className="px-5 py-5">
              <SkeletonLine lh="h-[15px]" w="w-24" />
              <div className="mt-3 space-y-2">{times(5).map((i) => <SkeletonLine key={i} lh="h-4" w="w-36" />)}</div>
            </PortalCard>
            <PortalCard>
              <div className="border-b border-primary/[0.07] px-5 py-4"><SkeletonLine lh="h-5" w="w-32" /></div>
              {times(6).map((i) => (
                <div key={i} className="flex items-center gap-3 border-b border-primary/5 px-5 py-3.5 last:border-b-0">
                  <Skeleton className="h-[41.5px] w-9 shrink-0 rounded-md" />
                  <div className="min-w-0 flex-1">
                    <SkeletonLine lh="h-4" w="w-4/5" />
                    <SkeletonLine lh="h-[15px]" w="w-20" className="mt-0.5" />
                  </div>
                </div>
              ))}
            </PortalCard>
          </div>
        </div>
      </Region>
    </PortalPage>
  );
}

/* ───────── Enrollment ───────── */

export function EnrollmentSkeleton() {
  return (
    <PortalPage title="Enrollment Information" subtitle={term} action={<ActionSkeleton />}>
      <Region>
        <div className="space-y-6">
          <div className="flex items-center gap-4 rounded-2xl bg-emerald-500/15 px-6 py-5">
            <SkeletonCircle className="size-10 shrink-0" />
            <div className="flex-1">
              <SkeletonLine lh="h-5" w="w-40" />
              <SkeletonLine lh="h-4" w="w-3/4" />
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <PortalCard>
              <CardHead right={false} />
              <div className="px-5 py-2">
                {times(7).map((i) => (
                  <div key={i} className={cn('flex items-center justify-between gap-4 py-2.5', i < 6 && 'border-b border-primary/5')}>
                    <SkeletonLine lh="h-[16.5px]" w="w-24" />
                    <SkeletonLine lh="h-4" w="w-28" />
                  </div>
                ))}
              </div>
            </PortalCard>
            <PortalCard>
              <CardHead right={false} />
              <div className="px-5 py-2">
                {times(3).map((i) => (
                  <div key={i} className={cn('flex items-center justify-between gap-4 py-3', i < 2 && 'border-b border-primary/5')}>
                    <SkeletonLine lh="h-4" w="w-44" />
                    <Skeleton className="h-[17px] w-14 rounded-full" />
                  </div>
                ))}
              </div>
              <div className="px-5 pt-2 pb-5"><SkeletonLine lh="h-[16.25px]" w="w-4/5" /></div>
            </PortalCard>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {[
              { role: 'Academic Adviser', name: portalStudent.adviser },
              { role: 'Registrar', name: portalStudent.registrar },
            ].map((c) => (
              <div key={c.role} className="rounded-2xl bg-primary px-5 py-5">
                <p className="text-[9px] leading-[13.5px] font-bold tracking-[0.9px] text-white/40 uppercase">{c.role}</p>
                <p className="mt-1 text-sm leading-5 font-semibold text-white">{c.name}</p>
                <SkeletonLine lh="h-[16.5px]" w="w-4/5" tone="dark" className="mt-1.5" />
              </div>
            ))}
          </div>
          <PortalCard>
            <div className="flex items-center justify-between gap-3 px-6 py-4">
              <SkeletonLine lh="h-[15px]" w="w-32" />
              <Skeleton className="h-6 w-16 rounded-full" />
            </div>
            <SkeletonTable
              headers={[{ label: '', className: 'w-[52px] py-3 pl-5' }, ...['Code', 'Subject Title', 'Type', 'Units', 'Schedule', 'Instructor', 'Room'].map((label, k) => ({ label, className: cn('py-3 pr-4', k === 3 && 'text-center', k === 6 && 'pr-6') }))]}
              rows={7}
              rowClass="h-[65px] border-b border-primary/5"
              headClass={HEAD}
              tableClass="w-full min-w-[880px] text-left"
              cellWidths={['w-[3px]', 'w-14', 'w-40', 'w-12', 'w-4 mx-auto', 'w-24', 'w-28', 'w-24']}
            />
          </PortalCard>
          <InfoNote>
            This enrollment record is for {portalStudent.semester}, {portalStudent.academicYear}. Any changes to subject load must be approved by your Academic Adviser and submitted to the Registrar within the prescribed add/drop period.
          </InfoNote>
        </div>
      </Region>
    </PortalPage>
  );
}

/* ───────── Balance & fees ───────── */

export function BalanceSkeleton() {
  return (
    <PortalPage title="Assessment & Balance" subtitle={term} action={<ActionSkeleton />}>
      <Region>
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-5 rounded-2xl bg-primary px-7 py-6">
            <div>
              <SkeletonLine lh="h-[15px]" w="w-24" tone="dark" />
              <SkeletonLine lh="h-10" w="w-48" tone="dark" className="mt-1" />
              <SkeletonLine lh="h-4" w="w-64" tone="dark" className="mt-1.5" />
            </div>
            <div className="w-40 rounded-[10px] bg-white/10 px-5 py-4">
              <SkeletonLine lh="h-[15px]" w="w-16" tone="dark" />
              <Skeleton tone="dark" className="mt-2 h-2 rounded-full" />
              <SkeletonLine lh="h-4" w="w-20" tone="dark" className="mt-1.5" />
            </div>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <PortalCard>
              <CardHead />
              {[1, 1, 4, 1].map((count, g) => (
                <div key={g}>
                  <div className="flex items-center justify-between border-b border-primary/[0.04] bg-[#f8fafd] px-5 py-2.5">
                    <Skeleton className="h-[19px] w-28 rounded-full" />
                    <SkeletonLine lh="h-4" w="w-16" />
                  </div>
                  {times(count).map((i) => (
                    <div key={i} className="flex items-center justify-between gap-4 border-b border-primary/[0.04] px-5 py-3">
                      <SkeletonLine lh="h-4" w="w-36" />
                      <SkeletonLine lh="h-4" w="w-16" />
                    </div>
                  ))}
                </div>
              ))}
              <div className="flex items-center justify-between bg-primary px-5 py-4">
                <SkeletonLine lh="h-4" w="w-28" tone="dark" />
                <SkeletonLine lh="h-5" w="w-20" tone="dark" />
              </div>
            </PortalCard>
            <div className="space-y-5">
              <PortalCard>
                <CardHead right={false} />
                <div className="px-6 py-3">
                  {times(3).map((i) => (
                    <div key={i} className={cn('flex items-center justify-between py-3.5', i < 2 && 'border-b border-primary/5')}>
                      <SkeletonLine lh="h-4" w="w-32" />
                      <SkeletonLine lh="h-5" w="w-20" />
                    </div>
                  ))}
                </div>
              </PortalCard>
              <Skeleton className="h-[62px] rounded-[10px] bg-amber-100/60" />
              <PortalCard>
                <CardHead right={false} />
                <div className="space-y-4 px-6 py-5">
                  {times(3).map((i) => (
                    <div key={i} className="flex items-start gap-3">
                      <Skeleton className="size-7 shrink-0 rounded-md" />
                      <div className="flex-1">
                        <SkeletonLine lh="h-4" w="w-28" />
                        <SkeletonLine lh="h-[15px]" w="w-4/5" />
                      </div>
                    </div>
                  ))}
                </div>
              </PortalCard>
            </div>
          </div>
          <InfoNote>
            Always request an official receipt (OR) for every payment. Keep all receipts for your records. The Finance Office is located at the Administration Building, Ground Floor.
          </InfoNote>
        </div>
      </Region>
    </PortalPage>
  );
}

/* ───────── Payment history ───────── */

export function PaymentHistorySkeleton() {
  return (
    <PortalPage title="Payment History" subtitle={term} action={<ActionSkeleton />}>
      <Region>
        <div className="mb-6 grid gap-4 md:grid-cols-3">
          {times(3).map((i) => (
            <Tile key={i} dark={i === 0} className={cn('px-6 py-6', i === 2 && 'border border-red-100')}>
              <SkeletonLine lh="h-8" w="w-32" tone={i === 0 ? 'dark' : 'light'} />
              <SkeletonLine lh="h-[15px]" w="w-28" tone={i === 0 ? 'dark' : 'light'} className="mt-2" />
              <SkeletonLine lh="h-4" w="w-36" tone={i === 0 ? 'dark' : 'light'} />
            </Tile>
          ))}
        </div>
        <PortalCard className="mb-6">
          <CardHead right={false} />
          <SkeletonTable
            headers={['Ref. No.', 'Date', 'Description', 'Method', 'Amount', 'Receipt No.', 'Status'].map((label, k) => ({ label, className: cn('py-3 pr-4', k === 0 && 'pl-6', k === 6 && 'pr-6') }))}
            rows={3}
            rowClass="h-[57px] border-b border-primary/5"
            headClass={HEAD}
            tableClass="w-full min-w-[860px] text-left"
            cellWidths={['w-20', 'w-20', 'w-40', 'w-14', 'w-20', 'w-24', 'w-20']}
          />
        </PortalCard>
        <div className="mb-6 overflow-hidden rounded-2xl border border-amber-200 bg-white shadow-sm">
          <div className="border-b border-amber-100 bg-amber-50 px-6 py-3.5"><SkeletonLine lh="h-[15px]" w="w-48" /></div>
          <div className="flex items-center justify-between gap-4 px-6 py-4">
            <div><SkeletonLine lh="h-5" w="w-48" /><SkeletonLine lh="h-4" w="w-28" /></div>
            <SkeletonLine lh="h-5" w="w-20" />
          </div>
        </div>
        <InfoNote>
          If you believe there is a discrepancy in your payment records, please contact the Finance Office with your official receipts. Office hours: Monday–Friday, 8:00 AM – 4:00 PM.
        </InfoNote>
      </Region>
    </PortalPage>
  );
}

/* ───────── Requirements ───────── */

export function RequirementsSkeleton() {
  return (
    <PortalPage width="narrow" title="Submitted Requirements" subtitle="Status of all documents required for admission and enrollment">
      <Region>
        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {times(4).map((i) => (
            <Tile key={i} className="flex flex-col items-center px-4 py-[18px]">
              <SkeletonLine lh="h-8" w="w-8" />
              <SkeletonLine lh="h-[15px]" w="w-16" className="mt-0.5" />
            </Tile>
          ))}
        </div>
        <PortalCard className="mb-6 px-6 py-5">
          <div className="flex justify-between"><SkeletonLine lh="h-4" w="w-36" /><SkeletonLine lh="h-4" w="w-20" /></div>
          <Skeleton className="mt-3 h-2 rounded-full" />
          <SkeletonLine lh="h-[15px]" w="w-3/4" className="mt-2" />
        </PortalCard>
        <div className="space-y-6">
          {[6, 4].map((rows, g) => (
            <PortalCard key={g}>
              <div className="flex items-center justify-between gap-3 border-b border-primary/[0.06] bg-[#f8fafd] px-6 py-4">
                <SkeletonLine lh="h-4" w="w-44" />
                <SkeletonLine lh="h-[15px]" w="w-16" />
              </div>
              <ul className="px-6">
                {times(rows).map((i) => (
                  <li key={i} className={cn('flex items-start gap-4 py-5', i < rows - 1 && 'border-b border-primary/5')}>
                    <Skeleton className="size-8 shrink-0 rounded-md" />
                    <div className="min-w-0 flex-1">
                      <SkeletonLine lh="h-5" w="w-3/5" />
                      {!(g === 1 && i === rows - 1) && <SkeletonLine lh="h-[15px]" w="w-32" className="mt-0.5" />}
                      <SkeletonLine lh="h-[16.5px]" w="w-1/2" className="mt-1" />
                    </div>
                    <Skeleton className="h-[19px] w-16 rounded-full" />
                  </li>
                ))}
              </ul>
            </PortalCard>
          ))}
        </div>
        <Skeleton className="mt-6 h-[70px] rounded-[10px] bg-amber-100/60" />
      </Region>
    </PortalPage>
  );
}

/* ───────── Generic (Profile, Licensure — code chunk only) ───────── */

export function PortalPageSkeleton() {
  return (
    <SkeletonRegion label="Loading page" className="mx-auto w-full max-w-[1024px] px-4 py-7 sm:px-6">
      <SkeletonLine lh="h-7" w="w-48" />
      <SkeletonLine lh="h-5" w="w-72" className="mt-0.5 mb-6" />
      <div className="grid gap-6 lg:grid-cols-3">
        <PortalCard className="h-80 p-6 lg:row-span-2">
          <SkeletonCircle className="mx-auto size-24" />
          <SkeletonLine lh="h-6" w="w-40" className="mx-auto mt-4" />
          <SkeletonText lines={3} className="mt-6" />
        </PortalCard>
        {times(2).map((i) => (
          <PortalCard key={i} className="p-5 lg:col-span-2">
            <SkeletonLine lh="h-5" w="w-44" />
            <div className="mt-5 grid gap-5 sm:grid-cols-3">{times(6).map((k) => <SkeletonText key={k} lines={2} lastWidth="w-1/2" />)}</div>
          </PortalCard>
        ))}
      </div>
    </SkeletonRegion>
  );
}
