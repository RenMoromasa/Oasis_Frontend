import { useState } from 'react';
import { DollarSign, Pencil, Plus, Trash2 } from 'lucide-react';
import { PageHead, Panel, PrimaryAction } from '../../../components/staff/StaffUI';
import { Button } from '../../../components/ui/Button';
import { Field, Input, Select } from '../../../components/ui/FormField';
import { IconButton } from '../../../components/ui/IconButton';
import { Modal } from '../../../components/ui/Modal';
import { assessFees, type FeeItem, type FeeType } from '../../../data/staffData';
import { useStaffEdit, useStaffList } from '../../../hooks/useStaff';
import { cn, peso, uid } from '../../../lib/format';
import type { ProgramCode } from '../../../types/oasis';

export const feeTypeCls: Record<FeeType, string> = {
  Tuition: 'bg-link/10 text-link',
  Lab: 'bg-amber-50 text-amber-700',
  Misc: 'bg-purple-50 text-purple-700',
  Other: 'bg-slate-100 text-slate-600',
};

/** Unit-based assessment calculator, shared with Accounting → Fee Assessment. */
export function FeeCalculator({ fees, title = 'Fee Calculator', detailed = false }: { fees: FeeItem[]; title?: string; detailed?: boolean }) {
  const [units, setUnits] = useState(20);
  const [program, setProgram] = useState<ProgramCode>('AMT');
  const safeUnits = Math.max(0, Math.min(30, units || 0));
  const lines = assessFees(fees, safeUnits, program);
  const total = lines.reduce((s, l) => s + l.total, 0);

  return (
    <Panel className="flex flex-col">
      <h2 className="flex items-center gap-2 text-sm leading-5 font-bold text-primary"><DollarSign className="size-3.5 text-link" /> {title}</h2>
      <div className="grid grid-cols-[1fr_auto] gap-2 pt-3">
        <label className="block">
          <span className="text-[10px] font-bold tracking-[0.9px] text-hint uppercase">Units Enrolled</span>
          <input type="number" min={0} max={30} value={units} onChange={(e) => setUnits(Number(e.target.value))} className="mt-1 h-[38px] w-full rounded-md border border-primary/10 px-3 text-sm text-primary focus:border-link focus:outline-none" />
        </label>
        <label className="block">
          <span className="text-[10px] font-bold tracking-[0.9px] text-hint uppercase">Program</span>
          <select value={program} onChange={(e) => setProgram(e.target.value as ProgramCode)} className="mt-1 h-[38px] rounded-md border border-primary/10 bg-white px-2 text-sm text-primary focus:border-link focus:outline-none">
            <option value="AMT">AMT</option>
            <option value="AVT">AVT</option>
          </select>
        </label>
      </div>
      <ul className="flex-1 space-y-1.5 pt-3">
        {lines.map((l) => (
          <li key={l.id} className="flex justify-between gap-3 text-xs leading-4">
            <span className="text-muted-foreground">
              {l.name}
              {detailed && <span className="text-hint"> {l.perUnit ? `(${safeUnits} units × ${peso(l.amount)})` : '(Per semester)'}</span>}
            </span>
            <span className="font-semibold text-primary">{peso(l.total)}</span>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex items-center justify-between border-t border-primary/[0.08] pt-2.5">
        <span className="text-xs font-bold text-primary">Total Assessment</span>
        <span className="font-display text-base font-bold text-primary">{peso(total)}</span>
      </div>
    </Panel>
  );
}

type Draft = Omit<FeeItem, 'id'>;
const blank: Draft = { name: '', type: 'Misc', amount: 0, perUnit: false, program: 'All', ay: 'AY 2026–2027', active: true };

export function FeeConfigPage() {
  const fees = useStaffList('fees');
  const { add, update, remove } = useStaffEdit('fees');
  const [editing, setEditing] = useState<{ id: string | null; draft: Draft } | null>(null);
  const [deleting, setDeleting] = useState<FeeItem | null>(null);

  const active = fees.filter((f) => f.active);
  const sum = (t: FeeType) => active.filter((f) => f.type === t).reduce((s, f) => s + f.amount, 0);
  const lab = Math.max(0, ...active.filter((f) => f.type === 'Lab').map((f) => f.amount));
  const tiles = [
    { value: peso(active.find((f) => f.perUnit)?.amount ?? 0), label: 'Tuition/Unit', cls: 'bg-primary text-white' },
    { value: peso(lab), label: 'Lab Fee', cls: 'bg-blue-50 text-link' },
    { value: peso(sum('Misc')), label: 'Misc. Fees', cls: 'bg-amber-50 text-amber-700' },
    { value: peso(sum('Other')), label: 'Other Fees', cls: 'bg-purple-50 text-purple-700' },
  ];
  const valid = editing && editing.draft.name.trim().length > 2 && editing.draft.amount > 0;
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setEditing((e) => (e ? { ...e, draft: { ...e.draft, [k]: v } } : e));

  return (
    <div className="mx-auto w-full max-w-[1280px] space-y-5 px-4 py-6 sm:px-6">
      <PageHead title="Fee Configuration" subtitle="Tuition, lab, and miscellaneous fee setup for AY 2026–2027" action={<PrimaryAction icon={Plus} onClick={() => setEditing({ id: null, draft: blank })}>Add Fee</PrimaryAction>} />

      <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {tiles.map((t) => (
            <div key={t.label} className={cn('flex min-h-24 flex-col rounded-[10px] px-4 py-3', t.cls)}>
              <p className="font-display text-lg leading-7 font-bold">{t.value}</p>
              <p className="text-[9px] leading-[14px] font-bold tracking-[0.9px] uppercase">{t.label}</p>
            </div>
          ))}
        </div>
        <FeeCalculator fees={fees} />
      </div>

      <Panel flush className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] text-left">
            <thead>
              <tr className="border-b border-primary/[0.06] bg-[#f8fafd] text-[10px] leading-4 font-bold tracking-[0.5px] text-hint uppercase">
                {['Fee Name', 'Type', 'Amount', 'Per Unit', 'Program', 'AY', 'Status', 'Actions'].map((h, i) => <th key={h} className={cn('py-3', i === 0 ? 'pl-5' : 'px-3', i === 7 && 'pr-5')}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {fees.map((f) => (
                <tr key={f.id} className={cn('h-12 border-b border-primary/[0.04] last:border-0', !f.active && 'opacity-60')}>
                  <td className="pl-5 text-sm font-medium text-primary">{f.name}</td>
                  <td className="px-3"><span className={cn('rounded-full px-2 py-0.5 text-[9px] font-bold', feeTypeCls[f.type])}>{f.type}</span></td>
                  <td className="px-3 text-sm font-bold text-primary">{peso(f.amount)}</td>
                  <td className="px-3 text-xs text-muted-foreground">{f.perUnit ? 'Yes' : 'No'}</td>
                  <td className="px-3 text-xs text-muted-foreground">{f.program}</td>
                  <td className="px-3 text-xs text-hint">{f.ay}</td>
                  <td className="px-3">
                    <button type="button" onClick={() => update(f.id, { active: !f.active }, `${f.name} ${f.active ? 'disabled' : 'enabled'}`)} className={cn('rounded-full px-2 py-0.5 text-[9px] font-bold', f.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500')}>
                      {f.active ? 'active' : 'inactive'}
                    </button>
                  </td>
                  <td className="pr-5">
                    <div className="flex gap-1">
                      <IconButton label={`Edit ${f.name}`} icon={<Pencil className="size-3" />} onClick={() => setEditing({ id: f.id, draft: { name: f.name, type: f.type, amount: f.amount, perUnit: f.perUnit, program: f.program, ay: f.ay, active: f.active } })} />
                      <IconButton label={`Delete ${f.name}`} tone="danger" icon={<Trash2 className="size-3 text-red-500" />} onClick={() => setDeleting(f)} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Modal
        open={editing !== null}
        onClose={() => setEditing(null)}
        icon={<DollarSign className="size-5" />}
        title={editing?.id ? 'Edit fee' : 'Add fee'}
        footer={
          <>
            <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
            <Button disabled={!valid} onClick={() => { if (!editing) return; if (editing.id) update(editing.id, editing.draft, 'Fee updated'); else add({ ...editing.draft, name: editing.draft.name.trim(), id: uid('fee') }, 'Fee added'); setEditing(null); }}>Save</Button>
          </>
        }
      >
        {editing && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Fee name" htmlFor="fe-name" className="sm:col-span-2"><Input id="fe-name" value={editing.draft.name} onChange={(e) => set('name', e.target.value)} /></Field>
            <Field label="Type" htmlFor="fe-type"><Select id="fe-type" value={editing.draft.type} onChange={(e) => set('type', e.target.value as FeeType)}>{(['Tuition', 'Lab', 'Misc', 'Other'] as const).map((t) => <option key={t}>{t}</option>)}</Select></Field>
            <Field label="Amount (₱)" htmlFor="fe-amt"><Input id="fe-amt" type="number" min={0} step="50" value={editing.draft.amount} onChange={(e) => set('amount', Number(e.target.value))} /></Field>
            <Field label="Program" htmlFor="fe-prog"><Select id="fe-prog" value={editing.draft.program} onChange={(e) => set('program', e.target.value as FeeItem['program'])}><option value="All">All</option><option value="AMT">AMT</option><option value="AVT">AVT</option></Select></Field>
            <label className="flex items-center gap-2 self-end pb-2.5 text-sm text-primary"><input type="checkbox" checked={editing.draft.perUnit} onChange={(e) => set('perUnit', e.target.checked)} className="size-4 accent-primary" /> Charged per unit</label>
          </div>
        )}
      </Modal>

      <Modal
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        size="sm"
        icon={<Trash2 className="size-5" />}
        title={`Delete ${deleting?.name ?? ''}?`}
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleting(null)}>Cancel</Button>
            <Button variant="danger" onClick={() => { if (deleting) remove(deleting.id, 'Fee deleted'); setDeleting(null); }}>Delete</Button>
          </>
        }
      >
        <p className="text-sm text-muted-foreground">Future assessments will no longer include this fee. Existing receipts are not affected.</p>
      </Modal>
    </div>
  );
}
