import { useState } from 'react';
import { BookOpen, CalendarDays, GraduationCap, Pencil, Plus, Trash2 } from 'lucide-react';
import { PageHead, Panel, PrimaryAction, shortDate } from '../../../components/staff/StaffUI';
import { Button } from '../../../components/ui/Button';
import { Field, Input, Select, Textarea } from '../../../components/ui/FormField';
import { IconButton } from '../../../components/ui/IconButton';
import { Modal } from '../../../components/ui/Modal';
import type { AcademicYear, AdminProgram, Subject } from '../../../data/staffData';
import { useStaffEdit, useStaffList } from '../../../hooks/useStaff';
import { cn, uid } from '../../../lib/format';
import { navigate, useLocation } from '../../../lib/router';
import type { ProgramCode } from '../../../types/oasis';

const TABS = [
  { id: 'programs', label: 'Programs' },
  { id: 'curriculum', label: 'Curriculum' },
  { id: 'subjects', label: 'Subjects' },
  { id: 'years', label: 'Academic Years' },
] as const;
type Tab = (typeof TABS)[number]['id'];

/** Segmented tab bar (Figma: pill tabs on a #f0f4fa track). */
export function SegmentedTabs<T extends string>({ tabs, value, onChange, label }: { tabs: readonly { id: T; label: string }[]; value: T; onChange: (t: T) => void; label: string }) {
  return (
    <div className="inline-flex flex-wrap gap-1 rounded-[10px] bg-primary/[0.05] p-1" role="tablist" aria-label={label}>
      {tabs.map((t) => (
        <button key={t.id} type="button" role="tab" aria-selected={value === t.id} onClick={() => onChange(t.id)} className={cn('rounded-md px-4 py-2 text-xs leading-4 font-semibold', value === t.id ? 'bg-white text-primary shadow-sm' : 'text-hint hover:text-primary')}>
          {t.label}
        </button>
      ))}
    </div>
  );
}

const unitsFor = (subjects: Subject[], code: ProgramCode) => subjects.filter((s) => s.program === code || s.program === 'all').reduce((n, s) => n + s.units, 0);
const semLabel = (s: Subject['sem']) => (s === 3 ? 'Summer' : `Sem ${s}`);

export function AcademicPage() {
  const { query } = useLocation();
  const tab = (TABS.some((t) => t.id === query.get('tab')) ? query.get('tab') : 'programs') as Tab;

  return (
    <div className="mx-auto w-full max-w-[1280px] space-y-5 px-4 py-6 sm:px-6">
      <PageHead title="Academic Management" subtitle="Programs, curriculum, subjects, and academic year configuration" />
      <SegmentedTabs tabs={TABS} value={tab} onChange={(t) => navigate(`/admin/academic?tab=${t}`)} label="Academic management sections" />
      {tab === 'programs' && <ProgramsTab />}
      {tab === 'curriculum' && <CurriculumTab />}
      {tab === 'subjects' && <SubjectsTab />}
      {tab === 'years' && <YearsTab />}
    </div>
  );
}

/* ───────── Programs ───────── */

function ProgramsTab() {
  const programs = useStaffList('programs');
  const subjects = useStaffList('subjects');
  const { update } = useStaffEdit('programs');
  const [editing, setEditing] = useState<AdminProgram | null>(null);

  return (
    <div className="space-y-4">
      {programs.map((p) => (
        <Panel key={p.id} className="flex flex-wrap items-start gap-4">
          <span className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-primary/[0.08] text-primary"><GraduationCap className="size-[18px]" /></span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm leading-5 font-bold text-primary">{p.name}</h3>
              <span className="rounded-full border border-primary/10 px-2 py-0.5 text-[10px] font-bold text-hint">{p.code}</span>
              <span className={cn('rounded-full px-2 py-0.5 text-[9px] font-bold', p.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500')}>{p.active ? 'active' : 'inactive'}</span>
            </div>
            <p className="max-w-[620px] pt-1 text-xs leading-5 text-muted-foreground">{p.description}</p>
            <p className="flex gap-4 pt-2 text-[10px] text-hint">
              <span>{p.duration}</span>
              <span>{unitsFor(subjects, p.code)} units</span>
              <span>{p.enrolled} enrolled</span>
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <IconButton label="Edit program" icon={<Pencil className="size-[13px]" />} onClick={() => setEditing(p)} />
            <button type="button" onClick={() => update(p.id, { active: !p.active }, `${p.code} ${p.active ? 'deactivated' : 'activated'}`)} className={cn('rounded-full px-2.5 py-1 text-[9px] font-bold', p.active ? 'bg-slate-100 text-slate-500 hover:bg-slate-200' : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100')}>
              {p.active ? 'Deactivate' : 'Activate'}
            </button>
          </div>
        </Panel>
      ))}

      <Modal
        open={editing !== null}
        onClose={() => setEditing(null)}
        icon={<GraduationCap className="size-5" />}
        title={`Edit ${editing?.code ?? ''}`}
        footer={
          <>
            <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
            <Button disabled={!editing?.name.trim()} onClick={() => { if (editing) update(editing.id, { name: editing.name.trim(), description: editing.description.trim(), duration: editing.duration }, 'Program updated'); setEditing(null); }}>Save changes</Button>
          </>
        }
      >
        {editing && (
          <div className="space-y-4">
            <Field label="Program name" htmlFor="pg-name"><Input id="pg-name" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></Field>
            <Field label="Duration" htmlFor="pg-dur"><Input id="pg-dur" value={editing.duration} onChange={(e) => setEditing({ ...editing, duration: e.target.value })} /></Field>
            <Field label="Description" htmlFor="pg-desc"><Textarea id="pg-desc" rows={4} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} /></Field>
          </div>
        )}
      </Modal>
    </div>
  );
}

/* ───────── Curriculum ───────── */

function CurriculumTab() {
  const programs = useStaffList('programs');
  const subjects = useStaffList('subjects');

  return (
    <div className="space-y-4">
      {programs.map((p) => {
        const mine = subjects.filter((s) => s.program === p.code || s.program === 'all');
        const years = [...new Set(mine.map((s) => s.year))].sort();
        return (
          <Panel key={p.id} flush className="overflow-hidden">
            <div className="flex items-center gap-3 border-b border-primary/[0.06] bg-[#f8fafd] px-5 py-4">
              <BookOpen className="size-[15px] text-link" />
              <h2 className="text-sm leading-5 font-bold text-primary">{p.code} — Curriculum Overview</h2>
              <span className="ml-auto text-[11px] text-hint">{mine.length} subjects · {unitsFor(subjects, p.code)} units</span>
            </div>
            <div className="space-y-4 p-4">
              {years.map((y) => (
                <div key={y}>
                  <p className="pb-1.5 text-[10px] font-bold tracking-[1px] text-hint uppercase">Year {y}</p>
                  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {mine.filter((s) => s.year === y).sort((a, b) => a.sem - b.sem).map((s) => (
                      <div key={s.id} className="rounded-md border border-primary/[0.06] bg-[#f8fafd] px-3 py-2.5">
                        <p className="font-mono text-[10px] font-bold text-link">{s.code}</p>
                        <p className="text-xs leading-5 text-primary">{s.title}</p>
                        <p className="text-[9px] text-hint">{s.units} units · {semLabel(s.sem)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Panel>
        );
      })}
    </div>
  );
}

/* ───────── Subjects ───────── */

type SubjectDraft = Omit<Subject, 'id'>;
const blankSubject: SubjectDraft = { code: '', title: '', program: 'AMT', year: 1, sem: 1, lec: 3, lab: 0, units: 3, prereq: '' };

function SubjectsTab() {
  const subjects = useStaffList('subjects');
  const { add, remove } = useStaffEdit('subjects');
  const [draft, setDraft] = useState<SubjectDraft | null>(null);
  const [deleting, setDeleting] = useState<Subject | null>(null);
  const duplicate = draft && subjects.some((s) => s.code.toLowerCase() === draft.code.trim().toLowerCase());
  const valid = draft && /^[A-Z]{2,4}\d{3}[A-Z]?$/i.test(draft.code.trim()) && draft.title.trim().length > 3 && !duplicate;
  const set = <K extends keyof SubjectDraft>(k: K, v: SubjectDraft[K]) => setDraft((d) => (d ? { ...d, [k]: v } : d));

  return (
    <div className="space-y-4">
      <div className="flex justify-end"><PrimaryAction icon={Plus} onClick={() => setDraft(blankSubject)}>Add Subject</PrimaryAction></div>
      <Panel flush className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left">
            <thead>
              <tr className="border-b border-primary/[0.06] bg-[#f8fafd] text-[10px] leading-4 font-bold tracking-[0.5px] text-hint uppercase">
                {['Code', 'Title', 'Program', 'Year', 'Sem', 'Lec', 'Lab', 'Units', 'Prereq', 'Actions'].map((h, i) => (
                  <th key={h} className={cn('py-3', i === 0 ? 'pl-5' : 'px-3', i >= 3 && i <= 7 && 'text-center', i === 9 && 'pr-5 text-right')}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {subjects.map((s) => (
                <tr key={s.id} className="h-11 border-b border-primary/[0.04] text-xs last:border-0">
                  <td className="pl-5 font-mono font-bold text-link">{s.code}</td>
                  <td className="px-3 text-primary">{s.title}</td>
                  <td className="px-3 text-muted-foreground">{s.program}</td>
                  <td className="px-3 text-center text-muted-foreground">{s.year}</td>
                  <td className="px-3 text-center text-muted-foreground">{s.sem === 3 ? 'S' : s.sem}</td>
                  <td className="px-3 text-center text-primary">{s.lec}</td>
                  <td className="px-3 text-center text-primary">{s.lab}</td>
                  <td className="px-3 text-center font-bold text-primary">{s.units}</td>
                  <td className="px-3 font-mono text-[10px] text-hint">{s.prereq || '—'}</td>
                  <td className="pr-5 text-right"><IconButton label={`Delete ${s.code}`} tone="danger" icon={<Trash2 className="size-3 text-red-500" />} onClick={() => setDeleting(s)} className="ml-auto" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Modal
        open={draft !== null}
        onClose={() => setDraft(null)}
        size="lg"
        icon={<BookOpen className="size-5" />}
        title="Add subject"
        footer={
          <>
            <Button variant="outline" onClick={() => setDraft(null)}>Cancel</Button>
            <Button disabled={!valid} onClick={() => { if (draft) add({ ...draft, code: draft.code.trim().toUpperCase(), title: draft.title.trim(), id: uid('sub') }, `${draft.code.toUpperCase()} added`); setDraft(null); }}>Add subject</Button>
          </>
        }
      >
        {draft && (
          <div className="grid gap-4 sm:grid-cols-4">
            <Field label="Code" htmlFor="sb-code" error={duplicate ? 'Code already exists.' : undefined}><Input id="sb-code" value={draft.code} onChange={(e) => set('code', e.target.value)} placeholder="AMT301" /></Field>
            <Field label="Title" htmlFor="sb-title" className="sm:col-span-3"><Input id="sb-title" value={draft.title} onChange={(e) => set('title', e.target.value)} /></Field>
            <Field label="Program" htmlFor="sb-prog"><Select id="sb-prog" value={draft.program} onChange={(e) => set('program', e.target.value as Subject['program'])}><option value="AMT">AMT</option><option value="AVT">AVT</option><option value="all">all</option></Select></Field>
            <Field label="Year" htmlFor="sb-year"><Select id="sb-year" value={draft.year} onChange={(e) => set('year', Number(e.target.value))}><option value={1}>1</option><option value={2}>2</option></Select></Field>
            <Field label="Semester" htmlFor="sb-sem"><Select id="sb-sem" value={draft.sem} onChange={(e) => set('sem', Number(e.target.value) as Subject['sem'])}><option value={1}>1st</option><option value={2}>2nd</option><option value={3}>Summer</option></Select></Field>
            <Field label="Prerequisite" htmlFor="sb-pre"><Input id="sb-pre" value={draft.prereq} onChange={(e) => set('prereq', e.target.value)} placeholder="—" /></Field>
            <Field label="Lecture hrs" htmlFor="sb-lec"><Input id="sb-lec" type="number" min={0} value={draft.lec} onChange={(e) => set('lec', Number(e.target.value))} /></Field>
            <Field label="Lab hrs" htmlFor="sb-lab"><Input id="sb-lab" type="number" min={0} value={draft.lab} onChange={(e) => set('lab', Number(e.target.value))} /></Field>
            <Field label="Units" htmlFor="sb-units"><Input id="sb-units" type="number" min={1} value={draft.units} onChange={(e) => set('units', Number(e.target.value))} /></Field>
          </div>
        )}
      </Modal>

      <Modal
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        size="sm"
        icon={<Trash2 className="size-5" />}
        title={`Delete ${deleting?.code ?? ''}?`}
        description={deleting?.title}
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleting(null)}>Cancel</Button>
            <Button variant="danger" onClick={() => { if (deleting) remove(deleting.id, `${deleting.code} deleted`); setDeleting(null); }}>Delete</Button>
          </>
        }
      >
        <p className="text-sm text-muted-foreground">It will be removed from the curriculum of every program that uses it.</p>
      </Modal>
    </div>
  );
}

/* ───────── Academic years ───────── */

const yearTone: Record<AcademicYear['status'], string> = {
  Active: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Completed: 'border-slate-200 bg-slate-100 text-slate-500',
  Upcoming: 'border-blue-200 bg-blue-50 text-link',
};

function YearsTab() {
  const years = useStaffList('academicYears');
  const { add, update } = useStaffEdit('academicYears');
  const [editing, setEditing] = useState<AcademicYear | null>(null);

  const addNext = () => {
    const last = [...years].sort((a, b) => b.sem1[0].localeCompare(a.sem1[0]))[0];
    const y = Number(last.sem1[0].slice(0, 4)) + 1;
    setEditing({ id: '', label: `AY ${y}–${y + 1}`, sem1: [`${y}-08-03`, `${y}-12-19`], sem2: [`${y + 1}-01-11`, `${y + 1}-05-29`], status: 'Upcoming' });
  };
  const save = () => {
    if (!editing) return;
    if (editing.id) update(editing.id, editing, `${editing.label} updated`);
    else add({ ...editing, id: uid('ay') }, `${editing.label} added`);
    setEditing(null);
  };
  const datesOk = editing && editing.sem1[0] < editing.sem1[1] && editing.sem1[1] < editing.sem2[0] && editing.sem2[0] < editing.sem2[1];

  return (
    <div className="space-y-3">
      {years.map((y) => (
        <Panel key={y.id} className="flex flex-wrap items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-primary/[0.08] text-primary"><CalendarDays className="size-4" /></span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h3 className="text-sm leading-5 font-bold text-primary">{y.label}</h3>
              <span className={cn('rounded-full border px-2 py-0.5 text-[9px] font-bold', yearTone[y.status])}>{y.status}</span>
            </div>
            <p className="flex flex-wrap gap-x-8 text-[11px] leading-[17px] text-muted-foreground">
              <span>1st Sem: {shortDate(y.sem1[0])} – {shortDate(y.sem1[1])}</span>
              <span>2nd Sem: {shortDate(y.sem2[0])} – {shortDate(y.sem2[1])}</span>
            </p>
          </div>
          {y.enrolled !== undefined && (
            <div className="text-right">
              <p className="font-display text-lg leading-6 font-bold text-primary">{y.enrolled}</p>
              <p className="text-[9px] font-bold tracking-[0.9px] text-hint uppercase">enrolled</p>
            </div>
          )}
          <IconButton label={`Edit ${y.label}`} icon={<Pencil className="size-[13px]" />} onClick={() => setEditing(y)} />
        </Panel>
      ))}
      <button type="button" onClick={addNext} className="flex w-full items-center justify-center gap-2 rounded-[10px] border border-dashed border-primary/20 py-3 text-xs font-medium text-hint hover:border-primary/40 hover:text-primary">
        <Plus className="size-[13px]" /> Add Academic Year
      </button>

      <Modal
        open={editing !== null}
        onClose={() => setEditing(null)}
        icon={<CalendarDays className="size-5" />}
        title={editing?.id ? `Edit ${editing.label}` : 'Add academic year'}
        footer={
          <>
            <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
            <Button disabled={!datesOk} onClick={save}>Save</Button>
          </>
        }
      >
        {editing && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Label" htmlFor="ay-label"><Input id="ay-label" value={editing.label} onChange={(e) => setEditing({ ...editing, label: e.target.value })} /></Field>
            <Field label="Status" htmlFor="ay-status"><Select id="ay-status" value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value as AcademicYear['status'] })}><option>Upcoming</option><option>Active</option><option>Completed</option></Select></Field>
            <Field label="1st Sem starts" htmlFor="ay-s1a"><Input id="ay-s1a" type="date" value={editing.sem1[0]} onChange={(e) => setEditing({ ...editing, sem1: [e.target.value, editing.sem1[1]] })} /></Field>
            <Field label="1st Sem ends" htmlFor="ay-s1b"><Input id="ay-s1b" type="date" value={editing.sem1[1]} onChange={(e) => setEditing({ ...editing, sem1: [editing.sem1[0], e.target.value] })} /></Field>
            <Field label="2nd Sem starts" htmlFor="ay-s2a"><Input id="ay-s2a" type="date" value={editing.sem2[0]} onChange={(e) => setEditing({ ...editing, sem2: [e.target.value, editing.sem2[1]] })} /></Field>
            <Field label="2nd Sem ends" htmlFor="ay-s2b" error={datesOk ? undefined : 'Dates must be in order.'}><Input id="ay-s2b" type="date" value={editing.sem2[1]} onChange={(e) => setEditing({ ...editing, sem2: [editing.sem2[0], e.target.value] })} /></Field>
          </div>
        )}
      </Modal>
    </div>
  );
}
