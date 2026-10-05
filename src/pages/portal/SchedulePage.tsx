import { useState } from 'react';
import { PortalCard, PortalPage } from '../../components/portal/PortalUI';
import { Tooltip } from '../../components/ui/Tooltip';
import { portalStudent, type Day, type PortalSubject } from '../../data/portalData';
import { useSubjects } from '../../hooks/useData';
import { cn, formatTime, toMinutes } from '../../lib/format';

const DAYS: { key: Day; label: string }[] = [
  { key: 'Mon', label: 'Monday' },
  { key: 'Tue', label: 'Tuesday' },
  { key: 'Wed', label: 'Wednesday' },
  { key: 'Thu', label: 'Thursday' },
  { key: 'Fri', label: 'Friday' },
];

const START = 7 * 60; // 7:00 AM
const END = 18 * 60; // 6:00 PM
const PX_PER_MIN = 1; // 60px per hour, as in the Figma timetable
const HOURS = Array.from({ length: (END - START) / 60 + 1 }, (_, i) => START + i * 60);

/** Hex color with ~13% alpha, matching the Figma block fills (e.g. rgba(26,92,173,0.13)). */
const tint = (hex: string) => `${hex}21`;

const timeRange = (s: PortalSubject) => `${formatTime(s.start)}–${formatTime(s.end)}`;

export function SchedulePage() {
  const portalSubjects = useSubjects();
  const [focus, setFocus] = useState<string | null>(null);
  const toggleFocus = (code: string) => setFocus((f) => (f === code ? null : code));
  const dim = (code: string) => focus !== null && focus !== code;

  return (
    <PortalPage width="wide" title="Weekly Schedule" subtitle={`${portalStudent.semester} · ${portalStudent.academicYear}`}>
      {/* Legend */}
      <div className="mb-5 flex flex-wrap gap-2">
        {portalSubjects.map((s) => (
          <button
            key={s.code}
            onClick={() => toggleFocus(s.code)}
            aria-pressed={focus === s.code}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border bg-white px-3 py-1.5 text-[10px] leading-[15px] transition-all',
              focus === s.code ? 'border-primary/40 shadow-sm' : 'border-primary/[0.08] hover:border-primary/20',
              dim(s.code) && 'opacity-50',
            )}
          >
            <span className="size-2 rounded-full" style={{ backgroundColor: s.color }} />
            <span className="font-mono font-bold text-primary">{s.code}</span>
            <span className="text-hint">— {s.title}</span>
          </button>
        ))}
      </div>

      {/* Timetable */}
      <PortalCard className="mb-6">
        {/* Horizontal scroll only on narrow screens; otherwise let edge hour labels overflow into the card padding. */}
        <div className="overflow-x-auto lg:overflow-visible">
          <div className="grid min-w-[860px] grid-cols-[59px_repeat(5,minmax(0,1fr))]">
            <div className="h-12 border-r border-b border-primary/[0.07]" />
            {DAYS.map((d, i) => (
              <div key={d.key} className={cn('grid h-12 place-items-center border-b border-primary/[0.07]', i < DAYS.length - 1 && 'border-r')}>
                <span className="text-xs leading-4 font-bold tracking-[1.2px] text-primary uppercase">{d.label}</span>
              </div>
            ))}

            {/* Time gutter (extra bottom room so the 6:00 PM label isn't clipped) */}
            <div className="relative border-r border-primary/[0.07]" style={{ height: (END - START) * PX_PER_MIN + 12 }}>
              {HOURS.map((t) => (
                <div key={t} className="absolute inset-x-0" style={{ top: (t - START) * PX_PER_MIN }}>
                  <div className="border-t border-dashed border-primary/[0.07]" />
                  <span className="absolute -top-2 right-2 font-mono text-[9px] leading-[13.5px] text-hint">{formatTime(`${t / 60}:00`)}</span>
                </div>
              ))}
            </div>

            {/* Day columns */}
            {DAYS.map((d, i) => (
              <div key={d.key} className={cn('relative', i < DAYS.length - 1 && 'border-r border-primary/[0.07]')} style={{ height: (END - START) * PX_PER_MIN }}>
                {HOURS.map((t) => (
                  <div key={t} className="absolute inset-x-0 border-t border-dashed border-primary/5" style={{ top: (t - START) * PX_PER_MIN }} />
                ))}
                {portalSubjects
                  .filter((s) => s.days.includes(d.key))
                  .map((s) => {
                    const top = (toMinutes(s.start) - START) * PX_PER_MIN;
                    const height = (toMinutes(s.end) - toMinutes(s.start)) * PX_PER_MIN - 4;
                    return (
                      <Tooltip key={s.code} side="right" labelOnly content={<><b>{s.code}</b> · {s.title}<br />{s.room} · {timeRange(s)}</>}>
                      <button
                        onClick={() => toggleFocus(s.code)}
                        aria-label={`${s.code} ${s.title}, ${timeRange(s)}, ${s.room}`}
                        className={cn(
                          'absolute inset-x-1 flex flex-col overflow-hidden rounded-md border-l-[3px] px-2.5 py-2 text-left transition-opacity',
                          dim(s.code) && 'opacity-30',
                          focus === s.code && 'ring-2 ring-offset-1',
                        )}
                        style={{ top: top + 2, height, backgroundColor: tint(s.color), borderLeftColor: s.color, ['--tw-ring-color' as string]: s.color }}
                      >
                        <span className="text-[10px] leading-[10px] font-bold" style={{ color: s.color }}>{s.code}</span>
                        <span className="mt-0.5 truncate text-[9px] leading-[12.375px] text-primary/70">{s.shortTitle}</span>
                        {height >= 70 && <span className="truncate text-[9px] leading-[12.375px] text-primary/50">{s.shortRoom}</span>}
                        <span className="mt-auto truncate font-mono text-[8px] leading-[8px] text-primary/40">{timeRange(s)}</span>
                      </button>
                      </Tooltip>
                    );
                  })}
              </div>
            ))}
          </div>
        </div>
      </PortalCard>

      {/* Subject cards */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {portalSubjects.map((s) => (
          <button
            key={s.code}
            onClick={() => toggleFocus(s.code)}
            className={cn(
              'flex gap-4 rounded-[10px] border bg-white px-4 py-4 text-left shadow-sm transition-all',
              focus === s.code ? 'border-primary/30' : 'border-primary/[0.07] hover:border-primary/20',
              dim(s.code) && 'opacity-50',
            )}
          >
            <span className="w-1 shrink-0 rounded-full" style={{ backgroundColor: s.color }} />
            <span className="min-w-0">
              <span className="block font-mono text-[10px] leading-[15px] text-hint">{s.code}</span>
              <span className="block text-sm leading-[19.25px] font-semibold text-primary">{s.title}</span>
              <span className="mt-1 block font-mono text-[10px] leading-[15px] text-muted-foreground">{s.scheduleLabel}</span>
              <span className="mt-0.5 block text-[10px] leading-[15px] text-hint">{s.room}</span>
            </span>
          </button>
        ))}
      </div>
    </PortalPage>
  );
}
