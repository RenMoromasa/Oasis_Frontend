import { Em, PageHero, Wrap } from '../general/PublicUI';
import { Skeleton, SkeletonCircle, SkeletonLine, SkeletonRegion, SkeletonText } from '../ui/Skeleton';

/* ─────────────────────────────────────────────────────────────
   Public-site skeletons. Static parts (page heroes, headings) are
   rendered for real so only the data-driven regions shimmer, and
   every placeholder reuses the container classes of the real card.
   ───────────────────────────────────────────────────────────── */

const times = (n: number) => Array.from({ length: n }, (_, i) => i);

/* ───────── Home sections (inline skeletons) ───────── */

export function AlertCardSkeleton() {
  return (
    <div className="w-full max-w-[384px] rounded-md border-t-4 border-accent bg-white p-5 shadow-xl" aria-hidden>
      <SkeletonLine lh="h-[16.5px]" w="w-28" />
      <SkeletonText lines={2} lh="h-[19.25px]" lastWidth="w-1/2" className="pt-3" />
      <SkeletonText lines={2} lh="h-[19.5px]" className="pt-1" />
      <SkeletonLine lh="h-4" w="w-20" className="mt-3" />
    </div>
  );
}

export function NewsCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-md border border-primary/10 bg-white" aria-hidden>
      <Skeleton className="h-44 rounded-none" />
      <div className="p-5 pb-7">
        <SkeletonLine lh="h-[16.5px]" w="w-32" />
        <SkeletonText lines={2} lh="h-[19.25px]" lastWidth="w-3/5" className="pt-2" />
        <SkeletonText lines={3} lh="h-[19.5px]" className="pt-2" />
      </div>
    </div>
  );
}

export function NoticeCardSkeleton() {
  return (
    <div className="rounded-md border border-primary/10 bg-white p-5 pb-7" aria-hidden>
      <SkeletonLine lh="h-[16.5px]" w="w-36" />
      <SkeletonLine lh="h-[19.25px]" w="w-4/5" className="mt-2" />
      <SkeletonText lines={2} lh="h-[19.5px]" className="pt-1.5" />
    </div>
  );
}

export function EventRowSkeleton() {
  return (
    <div className="flex gap-4 rounded-md border border-primary/12 bg-white p-4" aria-hidden>
      <div className="flex w-12 shrink-0 flex-col items-center">
        <SkeletonLine lh="h-[15px]" w="w-8" />
        <SkeletonLine lh="h-[30px]" w="w-9" />
      </div>
      <div className="min-w-0 flex-1">
        <Skeleton className="h-[19px] w-16" />
        <SkeletonLine lh="h-[19.25px]" w="w-4/5" className="mt-1" />
        <SkeletonLine lh="h-[19.5px]" w="w-1/2" className="mt-1" />
        <SkeletonLine lh="h-[19.5px]" w="w-2/5" />
      </div>
    </div>
  );
}

/* ───────── Announcements ───────── */

function AnnouncementCardSkeleton() {
  return (
    <div className="flex min-h-[205px] flex-col rounded-md border border-primary/10 bg-white p-5" aria-hidden>
      <div className="flex justify-between gap-3">
        <Skeleton className="h-[19px] w-20" />
        <SkeletonLine lh="h-[16.5px]" w="w-24" />
      </div>
      <SkeletonLine lh="h-5" w="w-4/5" className="mt-3" />
      <SkeletonText lines={3} className="flex-1 pt-2" />
      <div className="mt-4 border-t border-primary/8 pt-3"><SkeletonLine lh="h-[15px]" w="w-28" /></div>
    </div>
  );
}

/* Widths of the real topic chips (All, Academic, Facilities, …) so the bar wraps the same way. */
const CHIP_WIDTHS = ['w-[40px]', 'w-[83px]', 'w-[75px]', 'w-[81px]', 'w-[63px]', 'w-[99px]', 'w-[64px]', 'w-[91px]'];

export function AnnouncementsSkeleton() {
  return (
    <>
      <PageHero crumb="Announcements" title={<>Announcements &amp; <Em>Updates</Em></>} subtitle="Official news and advisories from the Registrar, Accounting, Licensure Unit, and school administration." />
      <SkeletonRegion label="Loading announcements">
        <div className="border-b border-primary/8 bg-chip">
          <Wrap className="flex flex-wrap items-center gap-3 py-4">
            <Skeleton className="h-9 w-full rounded sm:w-60" />
            <Skeleton className="size-3.5" />
            <div className="flex flex-wrap gap-1.5">
              {CHIP_WIDTHS.map((w, i) => <Skeleton key={i} className={`h-6 rounded-full ${w}`} />)}
            </div>
            <SkeletonLine lh="h-4" w="w-16" className="ml-auto" />
          </Wrap>
        </div>
        <Wrap className="grid gap-10 py-12 lg:grid-cols-[1fr_336px]">
          <div className="min-w-0">
            <SkeletonLine lh="h-4" w="w-32" />
            <div className="mt-4 grid gap-4 md:grid-cols-2">{times(2).map((i) => <AnnouncementCardSkeleton key={i} />)}</div>
            <SkeletonLine lh="h-5" w="w-40" className="mt-10" />
            <div className="mt-4 grid gap-4 md:grid-cols-2">{times(9).map((i) => <AnnouncementCardSkeleton key={i} />)}</div>
          </div>
          <aside>
            <SkeletonLine lh="h-6" w="w-48" />
            <div className="mt-4 overflow-hidden rounded-md border border-primary/10 shadow-sm">
              <Skeleton className="h-11 rounded-none" />
              <Skeleton className="h-[460px] rounded-none opacity-60" />
            </div>
          </aside>
        </Wrap>
      </SkeletonRegion>
    </>
  );
}

/* ───────── Events ───────── */

function EventCardSkeleton() {
  return (
    <div className="flex h-[320px] flex-col overflow-hidden rounded-md border border-primary/10 bg-white" aria-hidden>
      <Skeleton className="h-36 shrink-0 rounded-none" />
      <div className="p-4">
        <SkeletonLine lh="h-5" w="w-4/5" />
        <SkeletonText lines={2} className="pt-2" />
        <div className="mt-4 space-y-1 border-t border-primary/8 pt-3">
          <SkeletonLine lh="h-4" w="w-24" />
          <SkeletonLine lh="h-4" w="w-32" />
        </div>
        <SkeletonLine lh="h-4" w="w-28" className="mt-3" />
      </div>
    </div>
  );
}

function EventSectionSkeleton({ cards }: { cards: number }) {
  return (
    <section className="py-8">
      <div className="flex items-center gap-3">
        <span className="h-6 w-1 rounded-full bg-primary/10" />
        <SkeletonLine lh="h-8" w="w-52" />
      </div>
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{times(cards).map((i) => <EventCardSkeleton key={i} />)}</div>
    </section>
  );
}

export function EventsSkeleton() {
  return (
    <>
      <PageHero
        crumb="Events"
        title={<>Events &amp; <Em>Activities</Em></>}
        subtitle="Ceremonies, academic activities, community events, examinations, and CAAP licensure exam blocks."
        strip={
          <div className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-x-6 gap-y-2 px-6 py-4 sm:px-8">
            {times(3).map((i) => <SkeletonLine key={i} lh="h-5" w="w-24" tone="dark" />)}
          </div>
        }
      />
      <SkeletonRegion label="Loading events">
        <Wrap className="pt-8 pb-12">
          <div className="flex flex-wrap items-center gap-2">
            <Skeleton className="size-3.5" />
            {['w-[40px]', 'w-[83px]', 'w-[84px]', 'w-[91px]', 'w-[57px]', 'w-[81px]', 'w-[69px]'].map((w, i) => <Skeleton key={i} className={`h-[26px] rounded-full ${w}`} />)}
          </div>
          <EventSectionSkeleton cards={12} />
          <EventSectionSkeleton cards={6} />
          <div className="pt-4"><SkeletonLine lh="h-5" w="w-48" /></div>
        </Wrap>
      </SkeletonRegion>
    </>
  );
}

/* ───────── FAQ ───────── */

export function FAQSkeleton() {
  return (
    <>
      <PageHero crumb="FAQ" title={<>Frequently Asked <Em>Questions</Em></>} subtitle="Quick answers about tuition, admissions, payments, school records, and licensure examinations." />
      <SkeletonRegion label="Loading questions" className="mx-auto w-full max-w-[768px] px-6 py-14">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="h-6 w-1 rounded-full bg-accent" />
            <SkeletonLine lh="h-7" w="w-32" />
          </div>
          <SkeletonLine lh="h-4" w="w-16" />
        </div>
        <div className="space-y-3 pt-8">
          {times(7).map((i) => (
            <div key={i} className="flex items-center justify-between gap-4 rounded-[10px] border border-primary/10 bg-white px-6 py-5">
              <SkeletonLine lh="h-[22px]" w={i % 2 ? 'w-3/5' : 'w-4/5'} />
              <SkeletonCircle className="size-7 shrink-0" />
            </div>
          ))}
        </div>
        <Skeleton className="mt-12 h-[111px] rounded-[10px] opacity-60" />
      </SkeletonRegion>
    </>
  );
}

/* ───────── School calendar ───────── */

export function SchoolCalendarSkeleton() {
  return (
    <>
      <PageHero crumb="School Calendar" title={<>Academic Calendar<br /><Em>AY 2026–2027</Em></>} subtitle="Classes, examinations, holidays, enrollment periods, and CAAP licensure exam blocks." />
      <SkeletonRegion label="Loading calendar">
        <div className="border-b border-primary/8 bg-chip">
          <Wrap className="flex flex-wrap items-center gap-x-4 gap-y-2 py-4">
            {times(6).map((i) => <SkeletonLine key={i} lh="h-[18px]" w="w-20" />)}
          </Wrap>
        </div>
        <Wrap className="grid gap-8 py-12 lg:grid-cols-[240px_1fr]">
          <div className="flex flex-col gap-1 pt-3">
            {times(3).map((i) => <Skeleton key={i} className="h-11 rounded" />)}
          </div>
          <div className="rounded-md bg-white p-5 shadow-xl ring-1 ring-primary/5 sm:p-7">
            <div className="grid gap-6 xl:grid-cols-[1fr_260px]">
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <SkeletonLine lh="h-5" w="w-32" />
                  <div className="flex gap-1"><Skeleton className="size-8 rounded-lg" /><Skeleton className="size-8 rounded-lg" /></div>
                </div>
                <div className="grid grid-cols-7 gap-1">{times(7).map((i) => <SkeletonLine key={i} lh="h-[23px]" w="w-8" className="mx-auto" />)}</div>
                <div className="grid grid-cols-7 gap-1">
                  {times(42).map((i) => (
                    <div key={i} className="h-20 rounded-xl border border-slate-100 bg-white p-1.5"><Skeleton className="h-3 w-4" /></div>
                  ))}
                </div>
              </div>
              <div className="rounded-md bg-chip p-4">
                <SkeletonLine lh="h-[15px]" w="w-36" />
                <Skeleton className="mt-3 h-[107px] rounded bg-white/70" />
              </div>
            </div>
          </div>
        </Wrap>
        <section className="bg-link">
          <Wrap className="flex flex-wrap items-center justify-between gap-5 py-10">
            <div className="w-full max-w-[560px]">
              <SkeletonLine lh="h-6" w="w-72" tone="dark" />
              <SkeletonLine lh="h-5" w="w-full" tone="dark" />
            </div>
            <div className="flex flex-wrap gap-3">
              <Skeleton tone="dark" className="h-11 w-48 rounded" />
              <Skeleton tone="dark" className="h-11 w-44 rounded" />
            </div>
          </Wrap>
        </section>
      </SkeletonRegion>
    </>
  );
}

/* ───────── Programs ───────── */

export function ProgramsSkeleton() {
  return (
    <>
      <PageHero crumb="Programs" title={<>Academic <Em>Programs</Em></>} subtitle="Two-year, CAAP-aligned technical programs with hands-on hangar and avionics shop training." />
      <SkeletonRegion label="Loading programs">
        <Wrap className="grid gap-8 py-12 lg:grid-cols-[280px_1fr]">
          <div className="space-y-3">
            <SkeletonLine lh="h-[15px]" w="w-24" className="mb-1" />
            {times(2).map((i) => (
              <div key={i} className="rounded-md border border-primary/10 bg-white p-4">
                <SkeletonLine lh="h-4" w="w-32" />
                <SkeletonLine lh="h-5" w="w-4/5" className="mt-1.5" />
                <SkeletonLine lh="h-[16.5px]" w="w-3/5" className="mt-2" />
              </div>
            ))}
            <Skeleton className="h-[54px] rounded-md opacity-70" />
          </div>
          <div className="min-w-0">
            <div className="flex min-h-[224px] flex-col justify-end rounded-md bg-primary p-6">
              <SkeletonLine lh="h-4" w="w-40" tone="dark" />
              <SkeletonLine lh="h-8" w="w-3/4" tone="dark" className="mt-2" />
              <SkeletonLine lh="h-4" w="w-56" tone="dark" className="mt-2" />
            </div>
            <div className="mt-4 flex gap-1 border-b border-primary/10">
              {['w-[123px]', 'w-[132px]', 'w-[153px]', 'w-[134px]'].map((w, i) => <div key={i} className={`flex h-[49px] items-center px-4 ${w}`}><SkeletonLine lh="h-[22.5px]" /></div>)}
            </div>
            <div className="pt-6">
              <SkeletonText lines={3} lh="h-6" />
              <div className="grid gap-8 pt-6 md:grid-cols-2">
                {times(2).map((i) => (
                  <div key={i}>
                    <SkeletonLine lh="h-5" w="w-36" />
                    <div className="space-y-2 pt-3">{times(5).map((j) => <SkeletonLine key={j} lh="h-5" w={j % 2 ? 'w-4/5' : 'w-full'} />)}</div>
                  </div>
                ))}
              </div>
              <Skeleton className="mt-8 h-[68px] rounded-md" />
            </div>
          </div>
        </Wrap>
      </SkeletonRegion>
    </>
  );
}

/* ───────── Generic (static pages whose code chunk is still loading) ───────── */

export function PublicPageSkeleton() {
  return (
    <SkeletonRegion label="Loading page">
      <section className="relative overflow-hidden bg-primary">
        <span className="absolute inset-y-0 left-0 w-2 bg-accent" aria-hidden />
        <div className="mx-auto w-full max-w-[1280px] px-6 py-14 sm:min-h-[280px] sm:px-8 sm:py-16">
          <SkeletonLine lh="h-5" w="w-40" tone="dark" />
          <SkeletonLine lh="h-12" w="w-2/3 max-w-[520px]" tone="dark" className="mt-4" />
          <SkeletonText lines={2} lh="h-7" tone="dark" className="max-w-[576px] pt-3" />
        </div>
      </section>
      <Wrap className="grid gap-6 py-14 md:grid-cols-3">
        {times(3).map((i) => (
          <div key={i} className="rounded-md border border-primary/10 bg-white p-5">
            <SkeletonLine lh="h-6" w="w-1/2" />
            <SkeletonText lines={3} className="pt-3" />
          </div>
        ))}
      </Wrap>
    </SkeletonRegion>
  );
}
