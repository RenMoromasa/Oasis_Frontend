import { ChevronRight, Eye, FileCheck2, PlaneTakeoff, Star, Target, Users, Wrench } from 'lucide-react';
import { Em, Eyebrow, MediaTile, PageHero, SectionTitle, StatsBand, Wrap } from '../../components/general/PublicUI';
import { institution } from '../../data/mockData';
import { aboutHighlights, aboutParagraphs, accreditations, FOUNDED_YEAR, historyIntro, historyMilestones, TRAINING_PHOTO } from '../../data/siteData';
import { cn } from '../../lib/format';
import { navigate } from '../../lib/router';

const highlightIcons = [Wrench, PlaneTakeoff, FileCheck2, Users];

/* ═════════════════════════ About Orson (154:2610) ═════════════════════════ */

export function AboutPage() {
  return (
    <>
      <PageHero crumb="About Orson" title={<>About <Em>Orson Aerospace</Em></>} subtitle="A Lapu-Lapu City aerospace college training licensed aviation maintenance and avionics technicians." />
      <StatsBand compact />

      <Wrap className="grid items-center gap-14 py-16 lg:grid-cols-2">
        <div>
          <Eyebrow>Who We Are</Eyebrow>
          <h2 className="font-display pt-5 text-3xl leading-[41.25px] font-light text-primary">Training the technicians who keep aircraft flying safely.</h2>
          <div className="space-y-4 pt-5">
            {aboutParagraphs.map((p) => <p key={p} className="text-base leading-[26px] text-muted-foreground">{p}</p>)}
          </div>
          <button onClick={() => navigate('/admissions/apply')} className="mt-8 flex items-center gap-2 rounded bg-accent px-5 py-3 text-sm leading-5 font-semibold text-primary hover:bg-gold-300">
            Apply for Admission <ChevronRight className="size-4" />
          </button>
        </div>
        <div className="relative pb-8 lg:pl-4">
          <MediaTile src={TRAINING_PHOTO} alt="Orson Aerospace student performing engine maintenance" className="h-[320px] w-full rounded-md shadow-xl sm:h-[420px]" />
          <div className="absolute bottom-0 left-0 w-[153px] rounded bg-accent px-4 py-3 shadow-lg lg:-left-2">
            <p className="font-display text-2xl leading-8 font-bold text-primary">Est. {FOUNDED_YEAR}</p>
            <p className="text-xs leading-4 text-primary">Lapu-Lapu City, Cebu</p>
          </div>
        </div>
      </Wrap>

      <section className="bg-chip py-16">
        <Wrap>
          <SectionTitle bar="blue">What Sets Us Apart</SectionTitle>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {aboutHighlights.map((h, i) => {
              const Icon = highlightIcons[i];
              return (
                <div key={h.title} className="overflow-hidden rounded-md border border-primary/8 bg-white">
                  <MediaTile icon={<Icon className="size-12" />} className="h-40" />
                  <div className="border-t-2 border-accent p-4">
                    <p className="text-sm leading-[19.25px] font-semibold text-primary">{h.title}</p>
                    <p className="pt-1 text-xs leading-4 text-muted-foreground">{h.text}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </Wrap>
      </section>

      <section className="border-t border-primary/8 py-12">
        <Wrap className="text-center">
          <p className="text-xs leading-4 tracking-[1.2px] text-muted-foreground uppercase">Recognized &amp; Accredited By</p>
          <div className="mt-5 flex flex-wrap justify-center gap-x-10 gap-y-3">
            {accreditations.map((a) => <span key={a} className="font-display text-lg leading-7 font-bold tracking-[0.45px] text-muted-foreground/60">{a}</span>)}
          </div>
        </Wrap>
      </section>
    </>
  );
}

/* ═════════════════════════ Vision, Mission & Core Values (154:2985) ═════════════════════════ */

export function VisionMissionPage() {
  return (
    <>
      <PageHero crumb="Vision, Mission & Core Values" title={<>Vision, Mission &amp;<br /><Em>Core Values</Em></>} subtitle="The purpose and principles that guide every class, hangar session, and licensure exam at Orson Aerospace." />

      <Wrap className="grid gap-8 py-14 md:grid-cols-2">
        <article className="relative overflow-hidden rounded-md bg-primary p-9">
          <span className="absolute -top-16 -right-16 size-32 rounded-full bg-accent/10" aria-hidden />
          <span className="grid size-12 place-items-center rounded-md bg-accent/20 text-accent"><Eye className="size-6" /></span>
          <p className="pt-6 text-[10px] leading-[15px] font-semibold tracking-[1px] text-accent uppercase">Our Vision</p>
          <p className="font-display pt-3 text-2xl leading-[33px] font-light text-white">{institution.vision}</p>
        </article>
        <article className="relative overflow-hidden rounded-md bg-link p-9">
          <span className="absolute -bottom-16 -left-16 size-32 rounded-full bg-white/5" aria-hidden />
          <span className="grid size-12 place-items-center rounded-md bg-white/15 text-white"><Target className="size-6" /></span>
          <p className="pt-6 text-[10px] leading-[15px] font-semibold tracking-[1px] text-white/60 uppercase">Our Mission</p>
          <p className="font-display pt-3 text-2xl leading-[33px] font-light text-white">{institution.mission}</p>
        </article>
      </Wrap>

      <section className="bg-chip py-16">
        <Wrap>
          <div className="flex items-center justify-center gap-2" aria-hidden>
            <span className="h-1 w-8 rounded bg-accent" /><Star className="size-[18px] text-accent" /><span className="h-1 w-8 rounded bg-accent" />
          </div>
          <h2 className="font-display pt-4 text-center text-3xl leading-9 font-light text-primary">Our Core Values</h2>
          <p className="mx-auto max-w-[448px] pt-3 text-center text-sm leading-5 text-muted-foreground">Five values every Orson Aerospace student, instructor, and staff member lives by.</p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {institution.coreValues.map((v) => (
              <div key={v.name} className="rounded-md border border-primary/8 bg-white px-6 py-8 text-center">
                <span className="mx-auto grid size-14 place-items-center rounded-full bg-primary font-display text-2xl leading-8 font-bold text-accent">{v.name[0]}</span>
                <p className="pt-4 text-base leading-6 font-semibold text-primary">{v.name}</p>
                <p className="pt-2 text-xs leading-[19.5px] text-muted-foreground">{v.description}</p>
              </div>
            ))}
          </div>
        </Wrap>
      </section>

      <Wrap className="py-14">
        <blockquote className="rounded-r-md border-l-4 border-accent bg-chip px-8 py-8">
          <p className="text-[10px] leading-[15px] font-semibold tracking-[1px] text-link uppercase">Our Commitment</p>
          <p className="font-display pt-3 text-lg leading-[29.25px] text-primary italic">
            “To empower future aviation maintenance professionals through high standards and hands-on training, fostering technical excellence and equipping graduates with the knowledge needed to succeed in the aviation industry.”
          </p>
          <footer className="pt-3 text-sm leading-5 text-muted-foreground">— {institution.name}</footer>
        </blockquote>
      </Wrap>
    </>
  );
}

/* ═════════════════════════ Our History (154:3727) ═════════════════════════ */

export function HistoryPage() {
  return (
    <>
      <PageHero crumb="History" title={<>Our <Em>History</Em></>} subtitle={`From a planning table to a CAAP-approved licensure facility — the story of Orson Aerospace since ${historyMilestones[0].year}.`} />

      <Wrap className="py-14">
        <div className="max-w-[672px]">
          <Eyebrow>Est. {FOUNDED_YEAR}</Eyebrow>
          <p className="pt-4 text-lg leading-[29.25px] text-muted-foreground">{historyIntro}</p>
        </div>

        <ol className="relative mt-12 space-y-16">
          <span className="absolute top-2 bottom-0 left-[54px] hidden w-px bg-primary/12 md:block" aria-hidden />
          {historyMilestones.map((m, i) => {
            const flip = i % 2 === 1;
            return (
              <li key={m.year} className="relative grid gap-6 md:grid-cols-[110px_1fr_1fr] md:gap-8">
                <div className="flex items-start gap-2 md:justify-end md:pr-3">
                  <span className="font-display text-4xl leading-9 font-bold text-primary">{m.year}</span>
                  <span className="mt-3 size-2.5 shrink-0 rounded-full border-2 border-white bg-accent shadow-sm md:absolute md:top-3 md:left-[50px]" aria-hidden />
                </div>
                <div className={cn(flip && 'md:order-3')}>
                  <span className="rounded bg-link/10 px-2 py-0.5 text-[10px] leading-[15px] font-semibold tracking-[0.25px] text-link uppercase">{m.year}</span>
                  <h3 className="font-display pt-3 text-xl leading-[27.5px] font-semibold text-primary">{m.title}</h3>
                  <p className="pt-2 text-sm leading-[22.75px] text-muted-foreground">{m.text}</p>
                </div>
                <MediaTile
                  src={m.year === FOUNDED_YEAR ? TRAINING_PHOTO : undefined}
                  alt={m.year === FOUNDED_YEAR ? 'Students in hands-on engine training' : undefined}
                  icon={<span className="font-display text-5xl font-bold text-link/25">{m.year}</span>}
                  className={cn('h-48 w-full rounded-md shadow-md', flip && 'md:order-2')}
                />
              </li>
            );
          })}
        </ol>
      </Wrap>
    </>
  );
}
