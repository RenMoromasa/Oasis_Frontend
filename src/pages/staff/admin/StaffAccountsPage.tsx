import { useState } from 'react';
import { Check, KeyRound, Plus, UserCog, X } from 'lucide-react';
import { FilterButtons, PageHead, Panel, PrimaryAction, SearchInput } from '../../../components/staff/StaffUI';
import { Button } from '../../../components/ui/Button';
import { Field, Input, Select } from '../../../components/ui/FormField';
import { IconButton } from '../../../components/ui/IconButton';
import { Modal } from '../../../components/ui/Modal';
import { useOASIS } from '../../../context/OASISContext';
import type { Permission, StaffAccount, StaffAccountRole } from '../../../data/staffData';
import { useStaffEdit, useStaffList } from '../../../hooks/useStaff';
import { cn, uid } from '../../../lib/format';

const ROLES: StaffAccountRole[] = ['admin', 'registrar', 'accounting'];
const roleCls: Record<StaffAccountRole, string> = {
  admin: 'border-accent/40 bg-accent/20 text-[#b87a00]',
  registrar: 'border-blue-200 bg-blue-50 text-blue-700',
  accounting: 'border-emerald-200 bg-emerald-50 text-emerald-700',
};
const DEPARTMENTS = ['Administration', 'Academic Affairs', 'Registrar’s Office', 'Finance Office'];

export function RolePill({ role, className }: { role: StaffAccountRole; className?: string }) {
  return <span className={cn('inline-block rounded-full border px-2.5 py-0.5 text-[10px] leading-4 font-bold capitalize', roleCls[role], className)}>{role}</span>;
}

type Draft = Omit<StaffAccount, 'id' | 'lastLogin'>;
const blank: Draft = { name: '', email: '', role: 'registrar', department: 'Registrar’s Office', active: true };

export function StaffAccountsPage() {
  const { pushToast } = useOASIS();
  const staff = useStaffList('staff');
  const permissions = useStaffList('permissions');
  const staffEdit = useStaffEdit('staff');
  const permEdit = useStaffEdit('permissions');
  const [query, setQuery] = useState('');
  const [role, setRole] = useState<'all' | StaffAccountRole>('all');
  const [editing, setEditing] = useState<{ id: string | null; draft: Draft } | null>(null);

  const q = query.trim().toLowerCase();
  const rows = staff.filter((s) => (role === 'all' || s.role === role) && (!q || `${s.name} ${s.email} ${s.department}`.toLowerCase().includes(q)));
  const valid = editing && editing.draft.name.trim().length > 3 && /^\S+@oacti\.edu\.ph$/.test(editing.draft.email.trim());

  const save = () => {
    if (!editing || !valid) return;
    const draft = { ...editing.draft, name: editing.draft.name.trim(), email: editing.draft.email.trim().toLowerCase() };
    if (editing.id) staffEdit.update(editing.id, draft, 'Staff account updated');
    else staffEdit.add({ ...draft, id: uid('st'), lastLogin: 'Never' }, `${draft.name} added — invite sent to ${draft.email}`);
    setEditing(null);
  };
  const setDraft = <K extends keyof Draft>(k: K, v: Draft[K]) => setEditing((e) => (e ? { ...e, draft: { ...e.draft, [k]: v } } : e));
  const toggle = (p: Permission, r: StaffAccountRole) => permEdit.update(p.id, { [r]: !p[r] }, `${p.label}: ${!p[r] ? 'granted to' : 'revoked from'} ${r}`);

  return (
    <div className="mx-auto w-full max-w-[1280px] space-y-5 px-4 py-6 sm:px-6">
      <PageHead
        title="Staff Accounts"
        subtitle={`${staff.length} staff members · Role-based access`}
        action={<PrimaryAction icon={Plus} onClick={() => setEditing({ id: null, draft: blank })}>Add Staff</PrimaryAction>}
      />

      <div className="grid gap-3 sm:grid-cols-3">
        {ROLES.map((r) => (
          <div key={r} className={cn('rounded-[10px] border px-4 py-3', roleCls[r])}>
            <p className="font-display text-xl leading-7 font-bold">{staff.filter((s) => s.role === r).length}</p>
            <p className="text-[10px] leading-4 font-bold">{r}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <SearchInput value={query} onChange={setQuery} placeholder="Search staff…" />
        <FilterButtons options={['all', ...ROLES] as const} value={role} onChange={setRole} label="Filter by role" />
      </div>

      <Panel flush className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left">
            <thead>
              <tr className="border-b border-primary/[0.06] bg-[#f8fafd] text-[10px] leading-4 font-bold tracking-[0.5px] text-hint uppercase">
                <th className="px-5 py-3">Name / Email</th>
                <th className="px-3 py-3">Role</th>
                <th className="px-3 py-3">Department</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3">Last Login</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => (
                <tr key={s.id} className="h-16 border-b border-primary/[0.04] last:border-0">
                  <td className="px-5">
                    <p className="text-sm leading-5 font-semibold text-primary">{s.name}</p>
                    <p className="text-[11px] leading-4 text-hint">{s.email}</p>
                  </td>
                  <td className="px-3"><RolePill role={s.role} /></td>
                  <td className="px-3 text-xs text-muted-foreground">{s.department}</td>
                  <td className="px-3">
                    <span className={cn('rounded-full border px-2 py-0.5 text-[10px] font-bold', s.active ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-slate-200 bg-slate-100 text-slate-500')}>
                      {s.active ? 'active' : 'inactive'}
                    </span>
                  </td>
                  <td className="px-3 font-mono text-[11px] text-hint">{s.lastLogin}</td>
                  <td className="px-5">
                    <div className="flex justify-end gap-1">
                      <IconButton label="Edit account" icon={<UserCog className="size-[13px]" />} onClick={() => setEditing({ id: s.id, draft: { name: s.name, email: s.email, role: s.role, department: s.department, active: s.active } })} />
                      <IconButton label="Reset password" icon={<KeyRound className="size-[13px]" />} onClick={() => pushToast({ tone: 'info', title: 'Password reset link sent', message: s.email })} />
                    </div>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr><td colSpan={6} className="px-5 py-10 text-center text-sm text-hint">No staff match your search.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel flush className="overflow-hidden">
        <div className="border-b border-primary/[0.06] px-5 py-4">
          <h2 className="text-sm leading-5 font-bold text-primary">Role-Based Access Matrix</h2>
          <p className="text-[11px] leading-4 text-hint">System permission assignments per role · click a cell to grant or revoke</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left">
            <thead>
              <tr className="border-b border-primary/[0.06] bg-[#f8fafd] text-[10px] leading-4 font-bold tracking-[0.5px] text-hint uppercase">
                <th className="px-5 py-2.5">Permission</th>
                {ROLES.map((r) => <th key={r} className="px-3 py-2.5 text-center"><RolePill role={r} className="uppercase" /></th>)}
              </tr>
            </thead>
            <tbody>
              {permissions.map((p) => (
                <tr key={p.id} className="border-b border-primary/[0.04] last:border-0">
                  <td className="px-5 py-2.5 text-xs text-primary">{p.label}</td>
                  {ROLES.map((r) => (
                    <td key={r} className="px-3 text-center">
                      <button
                        type="button"
                        onClick={() => toggle(p, r)}
                        aria-pressed={p[r]}
                        aria-label={`${p.label} — ${r}: ${p[r] ? 'allowed' : 'denied'}`}
                        className={cn('mx-auto grid size-6 place-items-center rounded-md hover:bg-chip', p[r] ? 'text-[#00bc7d]' : 'text-[#cad5e2]')}
                      >
                        {p[r] ? <Check className="size-3.5" /> : <X className="size-3.5" />}
                      </button>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Modal
        open={editing !== null}
        onClose={() => setEditing(null)}
        icon={<UserCog className="size-5" />}
        title={editing?.id ? 'Edit staff account' : 'Add staff account'}
        description="Staff sign in with their @oacti.edu.ph email."
        footer={
          <>
            <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
            <Button disabled={!valid} onClick={save}>{editing?.id ? 'Save changes' : 'Add & send invite'}</Button>
          </>
        }
      >
        {editing && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name" htmlFor="st-name" className="sm:col-span-2"><Input id="st-name" value={editing.draft.name} onChange={(e) => setDraft('name', e.target.value)} placeholder="Ms. Juana D. Cruz" /></Field>
            <Field label="Email" htmlFor="st-email" className="sm:col-span-2" error={editing.draft.email && !/^\S+@oacti\.edu\.ph$/.test(editing.draft.email.trim()) ? 'Use an @oacti.edu.ph address.' : undefined}>
              <Input id="st-email" type="email" value={editing.draft.email} onChange={(e) => setDraft('email', e.target.value)} placeholder="j.cruz@oacti.edu.ph" />
            </Field>
            <Field label="Role" htmlFor="st-role"><Select id="st-role" value={editing.draft.role} onChange={(e) => setDraft('role', e.target.value as StaffAccountRole)}>{ROLES.map((r) => <option key={r} value={r}>{r}</option>)}</Select></Field>
            <Field label="Department" htmlFor="st-dept"><Select id="st-dept" value={editing.draft.department} onChange={(e) => setDraft('department', e.target.value)}>{DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}</Select></Field>
            <label className="flex items-center gap-2 text-sm text-primary sm:col-span-2">
              <input type="checkbox" checked={editing.draft.active} onChange={(e) => setDraft('active', e.target.checked)} className="size-4 accent-primary" /> Account active
            </label>
          </div>
        )}
      </Modal>
    </div>
  );
}
