import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '../../lib/format';

interface DropdownProps {
  trigger: (props: { open: boolean; toggle: () => void }) => ReactNode;
  children: (close: () => void) => ReactNode;
  align?: 'left' | 'right';
  width?: string;
}

/** Headless-ish dropdown panel with outside-click and Escape handling. */
export function Dropdown({ trigger, children, align = 'right', width = 'w-56' }: DropdownProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      {trigger({ open, toggle: () => setOpen((o) => !o) })}
      {open && (
        <div
          className={cn(
            'absolute z-50 mt-2 origin-top animate-slide-up overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10',
            align === 'right' ? 'right-0' : 'left-0',
            width,
          )}
        >
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  );
}

export interface SelectOption<T extends string> {
  value: T;
  label: string;
  hint?: string;
}

interface SelectDropdownProps<T extends string> {
  value: T;
  options: SelectOption<T>[];
  onChange: (value: T) => void;
  label?: string;
  icon?: ReactNode;
  className?: string;
}

/** Styled single-select dropdown built on top of Dropdown. */
export function SelectDropdown<T extends string>({ value, options, onChange, label, icon, className }: SelectDropdownProps<T>) {
  const current = options.find((o) => o.value === value);
  return (
    <Dropdown
      align="left"
      width="w-64"
      trigger={({ open, toggle }) => (
        <button
          type="button"
          onClick={toggle}
          className={cn(
            'inline-flex h-10 items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:border-slate-400',
            open && 'border-navy-400 ring-2 ring-navy-100',
            className,
          )}
        >
          {icon}
          {label && <span className="text-slate-400">{label}:</span>}
          <span className="truncate">{current?.label}</span>
          <ChevronDown className={cn('ml-auto size-4 text-slate-400 transition-transform', open && 'rotate-180')} />
        </button>
      )}
    >
      {(close) => (
        <ul className="max-h-72 overflow-y-auto p-1.5">
          {options.map((o) => (
            <li key={o.value}>
              <button
                type="button"
                onClick={() => {
                  onChange(o.value);
                  close();
                }}
                className={cn(
                  'flex w-full items-start gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-slate-50',
                  o.value === value && 'bg-navy-50 text-navy-800',
                )}
              >
                <Check className={cn('mt-0.5 size-4 shrink-0', o.value === value ? 'opacity-100' : 'opacity-0')} />
                <span>
                  <span className="block font-medium">{o.label}</span>
                  {o.hint && <span className="block text-xs text-slate-500">{o.hint}</span>}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Dropdown>
  );
}
