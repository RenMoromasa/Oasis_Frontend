import { Building2, Smartphone } from 'lucide-react';
import { paymentAccounts } from '../../data/mockData';
import { cn } from '../../lib/format';
import type { PaymentChannel, UploadedFile } from '../../types/oasis';
import { FileDropzone } from '../ui/FileDropzone';
import { Field, Input } from '../ui/FormField';

export interface ProofOfPaymentValue {
  channel: Extract<PaymentChannel, 'GCash' | 'Bank Transfer'>;
  referenceNumber: string;
  amount: string;
  receipt?: UploadedFile;
}

export const emptyProof: ProofOfPaymentValue = { channel: 'GCash', referenceNumber: '', amount: '', receipt: undefined };

export function validateProof(v: ProofOfPaymentValue, opts: { minAmount?: number; maxAmount?: number } = {}) {
  const errors: Partial<Record<keyof ProofOfPaymentValue, string>> = {};
  const amount = Number(v.amount);
  if (v.referenceNumber.replace(/\s/g, '').length < 8) errors.referenceNumber = 'Enter the full reference number (at least 8 characters).';
  if (!v.amount || Number.isNaN(amount) || amount <= 0) errors.amount = 'Enter a valid amount.';
  else if (opts.minAmount !== undefined && amount < opts.minAmount) errors.amount = `Amount must be at least ₱${opts.minAmount.toLocaleString()}.`;
  else if (opts.maxAmount !== undefined && amount > opts.maxAmount) errors.amount = `Amount cannot exceed ₱${opts.maxAmount.toLocaleString()}.`;
  if (!v.receipt) errors.receipt = 'Upload a screenshot or photo of your receipt.';
  return errors;
}

interface Props {
  value: ProofOfPaymentValue;
  onChange: (v: ProofOfPaymentValue) => void;
  errors?: Partial<Record<keyof ProofOfPaymentValue, string>>;
  amountHint?: string;
  lockAmount?: boolean;
}

/** Shared proof-of-payment inputs used by Assessment & Payments and the licensure wizard. */
export function ProofOfPaymentFields({ value, onChange, errors = {}, amountHint, lockAmount }: Props) {
  const set = <K extends keyof ProofOfPaymentValue>(k: K, v: ProofOfPaymentValue[K]) => onChange({ ...value, [k]: v });

  const channels = [
    { id: 'GCash' as const, icon: Smartphone, title: 'GCash', detail: `${paymentAccounts.gcash.number}` },
    { id: 'Bank Transfer' as const, icon: Building2, title: 'Bank Transfer', detail: 'BDO Unibank' },
  ];

  return (
    <div className="space-y-4">
      <Field label="Payment channel" required>
        <div className="grid grid-cols-2 gap-3">
          {channels.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => set('channel', c.id)}
              className={cn(
                'flex items-center gap-3 rounded-2xl border-2 p-3 text-left transition-colors',
                value.channel === c.id ? 'border-navy-600 bg-navy-50' : 'border-slate-200 hover:border-slate-300',
              )}
              aria-pressed={value.channel === c.id}
            >
              <div className={cn('grid size-10 place-items-center rounded-xl', c.id === 'GCash' ? 'bg-sky-100 text-sky-700' : 'bg-emerald-100 text-emerald-700')}>
                <c.icon className="size-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800">{c.title}</p>
                <p className="text-xs text-slate-500">{c.detail}</p>
              </div>
            </button>
          ))}
        </div>
      </Field>

      <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
        {value.channel === 'GCash' ? (
          <>Send to <strong>{paymentAccounts.gcash.name}</strong> · GCash <strong className="font-mono">{paymentAccounts.gcash.number}</strong></>
        ) : (
          <>Deposit to <strong>{paymentAccounts.bank.name}</strong> · {paymentAccounts.bank.bank} · Acct. <strong className="font-mono">{paymentAccounts.bank.number}</strong></>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Reference number" htmlFor="pop-ref" required error={errors.referenceNumber}>
          <Input
            id="pop-ref"
            value={value.referenceNumber}
            invalid={!!errors.referenceNumber}
            onChange={(e) => set('referenceNumber', e.target.value)}
            placeholder={value.channel === 'GCash' ? 'e.g. 5012 339 847201' : 'e.g. BDO-FT-7781203'}
            className="font-mono"
          />
        </Field>
        <Field label="Amount paid (₱)" htmlFor="pop-amt" required error={errors.amount} hint={amountHint}>
          <Input
            id="pop-amt"
            type="number"
            min={0}
            step="0.01"
            value={value.amount}
            invalid={!!errors.amount}
            readOnly={lockAmount}
            onChange={(e) => set('amount', e.target.value)}
            placeholder="0.00"
          />
        </Field>
      </div>

      <Field label="Receipt image" required error={errors.receipt}>
        <FileDropzone
          value={value.receipt}
          onChange={(f) => set('receipt', f)}
          accept=".jpg,.jpeg,.png,.pdf"
          label="Drop your receipt screenshot here"
          hint="JPG, PNG or PDF · up to 5 MB"
          invalid={!!errors.receipt}
        />
      </Field>
    </div>
  );
}
