import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/format';
import { Tooltip } from './Tooltip';

type Tone = 'default' | 'primary' | 'dark' | 'danger';

const tones: Record<Tone, string> = {
  default: 'text-muted-foreground hover:bg-chip hover:text-primary',
  primary: 'text-primary hover:bg-chip',
  dark: 'text-white/60 hover:bg-white/10 hover:text-white',
  danger: 'text-slate-500 hover:bg-red-50 hover:text-red-600',
};

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Accessible name; also shown as the tooltip. */
  label: string;
  icon: ReactNode;
  tone?: Tone;
  tooltipSide?: 'top' | 'bottom' | 'left' | 'right';
  /** Extra tooltip text when it should say more than the label (e.g. a shortcut). */
  hint?: ReactNode;
}

/** Icon-only button with a required label, tooltip, and pressed/disabled feedback. */
export function IconButton({ label, icon, tone = 'default', tooltipSide = 'top', hint, className, type = 'button', ...rest }: IconButtonProps) {
  return (
    <Tooltip content={hint ?? label} side={tooltipSide} labelOnly={!hint} disabled={rest.disabled}>
      <button
        type={type}
        aria-label={label}
        className={cn('grid place-items-center rounded-md p-1.5 transition-colors disabled:cursor-not-allowed disabled:opacity-40', tones[tone], className)}
        {...rest}
      >
        {icon}
      </button>
    </Tooltip>
  );
}
