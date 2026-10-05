import { useState } from 'react';
import { AlertCircle, CheckCircle2, Clock, FileText, Upload } from 'lucide-react';
import { Pill, PortalCard, PortalPage, WarningNote } from '../../components/portal/PortalUI';
import { Button } from '../../components/ui/Button';
import { FileDropzone } from '../../components/ui/FileDropzone';
import { Modal } from '../../components/ui/Modal';
import type { Requirement, RequirementStatus } from '../../data/portalData';
import { useRequirements } from '../../hooks/useData';
import { useSubmitRequirement } from '../../hooks/usePortalMutations';
import { cn } from '../../lib/format';
import type { UploadedFile } from '../../types/oasis';

const statusStyle: Record<RequirementStatus, { box: string; icon: typeof CheckCircle2 }> = {
  Verified: { box: 'bg-emerald-50 border-emerald-200 text-emerald-600', icon: CheckCircle2 },
  Submitted: { box: 'bg-blue-50 border-blue-200 text-link', icon: Clock },
  Pending: { box: 'bg-amber-50 border-amber-200 text-amber-600', icon: AlertCircle },
};

const GROUPS: Requirement['group'][] = ['Admission Requirements', 'Enrollment Documents'];

export function RequirementsPage() {
  const requirements = useRequirements();
  const submitRequirement = useSubmitRequirement();
  const [uploadFor, setUploadFor] = useState<Requirement | null>(null);
  const [file, setFile] = useState<UploadedFile>();

  const count = (s: RequirementStatus) => requirements.filter((r) => r.status === s).length;
  const verified = count('Verified');
  const pending = count('Pending');
  const pct = (verified / requirements.length) * 100;

  const stats = [
    { value: requirements.length, label: 'Total', cls: 'bg-chip text-muted-foreground' },
    { value: verified, label: 'Verified', cls: 'bg-emerald-50 text-emerald-700' },
    { value: count('Submitted'), label: 'Submitted', cls: 'bg-blue-50 text-blue-700' },
    { value: pending, label: 'Pending', cls: 'bg-amber-50 text-amber-700' },
  ];

  const openUpload = (r: Requirement) => {
    setFile(undefined);
    setUploadFor(r);
  };

  // Optimistic: the row flips to "Submitted" and the dialog closes at once;
  // if the upload fails the row reverts and a toast explains why.
  const submit = () => {
    if (!uploadFor || !file) return;
    submitRequirement.mutate({ id: uploadFor.id, fileName: file.name });
    setUploadFor(null);
  };

  return (
    <PortalPage width="narrow" title="Submitted Requirements" subtitle="Status of all documents required for admission and enrollment">
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className={cn('rounded-2xl px-4 py-[18px] text-center', s.cls)}>
            <p className="font-display text-[26px] leading-8 font-bold">{s.value}</p>
            <p className="mt-0.5 text-[10px] leading-[15px] font-semibold tracking-[1px] uppercase">{s.label}</p>
          </div>
        ))}
      </div>

      <PortalCard className="mb-6 px-6 py-5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs leading-4 font-bold text-primary">Compliance Progress</p>
          <p className="text-xs leading-4 font-bold text-primary">{verified}/{requirements.length} Verified</p>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-chip" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full rounded-full bg-emerald-500 transition-all duration-700" style={{ width: `${pct}%` }} />
        </div>
        <p className="mt-2 text-[10px] leading-[15px] text-hint">
          {pending > 0
            ? `${pending} document${pending > 1 ? 's' : ''} still pending submission. Please submit to the Registrar’s Office.`
            : count('Submitted') > 0
              ? 'All documents submitted. Awaiting Registrar verification for the remaining items.'
              : 'All requirements are complete and verified.'}
        </p>
      </PortalCard>

      <div className="space-y-6">
        {GROUPS.map((group) => {
          const items = requirements.filter((r) => r.group === group);
          const groupVerified = items.filter((r) => r.status === 'Verified').length;
          return (
            <PortalCard key={group}>
              <div className="flex items-center justify-between gap-3 border-b border-primary/[0.06] bg-[#f8fafd] px-6 py-4">
                <p className="flex items-center gap-2 text-xs leading-4 font-bold text-primary">
                  <FileText className="size-[13px] text-link" /> {group}
                </p>
                <p className="text-[10px] leading-[15px] font-semibold text-hint">{groupVerified}/{items.length} verified</p>
              </div>
              <ul className="px-6">
                {items.map((r, i) => {
                  const st = statusStyle[r.status];
                  const Icon = st.icon;
                  return (
                    <li key={r.id} className={cn('flex items-start gap-4 py-5', i < items.length - 1 && 'border-b border-primary/5')}>
                      <span className={cn('grid size-8 shrink-0 place-items-center rounded-md border', st.box)}>
                        <Icon className="size-3.5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm leading-5 font-semibold text-primary">{r.name}</p>
                        {r.submittedOn && <p className="mt-0.5 text-[10px] leading-[15px] text-hint">Submitted: {r.submittedOn}</p>}
                        <p className={cn('mt-1 text-[11px] leading-[16.5px]', r.status === 'Pending' ? 'text-amber-700' : 'text-hint')}>{r.note}</p>
                      </div>
                      {r.status === 'Verified' && <Pill tone="emerald" icon={<CheckCircle2 className="size-[9px]" />}>Verified</Pill>}
                      {r.status === 'Submitted' && <Pill tone="blue" icon={<Clock className="size-[9px]" />}>Submitted</Pill>}
                      {r.status === 'Pending' && (
                        <button
                          onClick={() => openUpload(r)}
                          className="inline-flex items-center gap-1.5 rounded-md border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs leading-4 font-semibold text-link hover:bg-blue-100"
                        >
                          <Upload className="size-3" /> Submit
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            </PortalCard>
          );
        })}
      </div>

      {pending > 0 && (
        <WarningNote className="mt-6">
          You have <strong>{pending} pending document{pending > 1 ? 's' : ''}</strong>. Please submit to the Registrar’s Office (Mon–Fri, 8AM–5PM) as soon as possible. Failure to comply may affect your enrollment status.
        </WarningNote>
      )}

      <Modal
        open={uploadFor !== null}
        onClose={() => setUploadFor(null)}
        title={`Submit ${uploadFor?.name ?? ''}`}
        description="Upload a clear scan or photo. The Registrar’s Office will verify it within 1–2 business days."
        icon={<Upload className="size-5" />}
        footer={
          <>
            <Button variant="outline" onClick={() => setUploadFor(null)}>Cancel</Button>
            <Button disabled={!file} onClick={submit}>Submit Document</Button>
          </>
        }
      >
        <FileDropzone value={file} onChange={setFile} />
      </Modal>
    </PortalPage>
  );
}
