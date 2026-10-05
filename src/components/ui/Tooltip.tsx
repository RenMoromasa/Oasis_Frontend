import {
  cloneElement,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../../lib/format';

type Side = 'top' | 'bottom' | 'left' | 'right';

interface TriggerProps {
  onPointerEnter?: (e: PointerEvent<HTMLElement>) => void;
  onPointerLeave?: (e: PointerEvent<HTMLElement>) => void;
  onPointerDown?: (e: PointerEvent<HTMLElement>) => void;
  onFocus?: (e: FocusEvent<HTMLElement>) => void;
  onBlur?: (e: FocusEvent<HTMLElement>) => void;
  onKeyDown?: (e: KeyboardEvent<HTMLElement>) => void;
  'aria-describedby'?: string;
}

interface TooltipProps {
  content: ReactNode;
  /** A single focusable element (button, link). Its own handlers keep working. */
  children: ReactElement<TriggerProps>;
  side?: Side;
  /** Hover delay before showing; keyboard focus shows immediately. */
  delay?: number;
  /**
   * Set when the trigger already carries the same text as its aria-label,
   * so screen readers don't hear it twice.
   */
  labelOnly?: boolean;
  disabled?: boolean;
}

const GAP = 8;
const MARGIN = 8;

/**
 * Accessible tooltip: shows after a short hover delay (175ms) to avoid flicker
 * during fast pointer movement, appears immediately on keyboard focus, and hides
 * instantly on leave, blur, click, scroll, or Escape. Touch input never opens it.
 */
export function Tooltip({ content, children, side = 'top', delay = 175, labelOnly = false, disabled = false }: TooltipProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number; side: Side } | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);

  const hide = useCallback(() => {
    window.clearTimeout(timer.current);
    setOpen(false);
    setPos(null);
  }, []);

  const show = (el: HTMLElement, wait: number) => {
    triggerRef.current = el;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(true), wait);
  };

  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    if (disabled) hide();
  }, [disabled, hide]);

  // Escape / scroll dismiss while open
  useEffect(() => {
    if (!open) return;
    const onKey = (e: globalThis.KeyboardEvent) => e.key === 'Escape' && hide();
    window.addEventListener('keydown', onKey);
    window.addEventListener('scroll', hide, true);
    window.addEventListener('resize', hide);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', hide, true);
      window.removeEventListener('resize', hide);
    };
  }, [open, hide]);

  // Position after the tooltip has rendered (so its size is known); flip and clamp to the viewport.
  useLayoutEffect(() => {
    if (!open || !triggerRef.current || !tipRef.current) return;
    const t = triggerRef.current.getBoundingClientRect();
    const tip = tipRef.current.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    let s = side;
    if (s === 'top' && t.top - tip.height - GAP < MARGIN) s = 'bottom';
    else if (s === 'bottom' && t.bottom + tip.height + GAP > vh - MARGIN) s = 'top';
    else if (s === 'left' && t.left - tip.width - GAP < MARGIN) s = 'right';
    else if (s === 'right' && t.right + tip.width + GAP > vw - MARGIN) s = 'left';

    let top = 0;
    let left = 0;
    if (s === 'top' || s === 'bottom') {
      top = s === 'top' ? t.top - tip.height - GAP : t.bottom + GAP;
      left = t.left + t.width / 2 - tip.width / 2;
    } else {
      top = t.top + t.height / 2 - tip.height / 2;
      left = s === 'left' ? t.left - tip.width - GAP : t.right + GAP;
    }
    left = Math.min(Math.max(left, MARGIN), vw - tip.width - MARGIN);
    top = Math.min(Math.max(top, MARGIN), vh - tip.height - MARGIN);
    setPos({ top, left, side: s });
  }, [open, side, content]);

  const p = children.props;
  const trigger = cloneElement(children, {
    onPointerEnter: (e: PointerEvent<HTMLElement>) => {
      p.onPointerEnter?.(e);
      if (!disabled && e.pointerType === 'mouse') show(e.currentTarget, delay);
    },
    onPointerLeave: (e: PointerEvent<HTMLElement>) => {
      p.onPointerLeave?.(e);
      hide();
    },
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      p.onPointerDown?.(e);
      hide();
    },
    onFocus: (e: FocusEvent<HTMLElement>) => {
      p.onFocus?.(e);
      // Only keyboard focus (not the focus that follows a mouse click).
      if (!disabled && e.currentTarget.matches(':focus-visible')) show(e.currentTarget, 0);
    },
    onBlur: (e: FocusEvent<HTMLElement>) => {
      p.onBlur?.(e);
      hide();
    },
    onKeyDown: (e: KeyboardEvent<HTMLElement>) => {
      p.onKeyDown?.(e);
      if (e.key === 'Escape' && open) {
        e.stopPropagation();
        hide();
      }
    },
    'aria-describedby': !labelOnly && open ? [p['aria-describedby'], id].filter(Boolean).join(' ') : p['aria-describedby'],
  });

  return (
    <>
      {trigger}
      {open &&
        createPortal(
          <div
            ref={tipRef}
            id={id}
            role="tooltip"
            data-side={pos?.side ?? side}
            className={cn(
              'tooltip pointer-events-none fixed z-[90] max-w-[240px] rounded-md bg-primary px-2.5 py-1.5 text-[11px] leading-4 font-medium text-white shadow-lg shadow-primary/20',
              !pos && 'invisible',
            )}
            style={{ top: pos?.top ?? 0, left: pos?.left ?? 0 }}
          >
            {content}
          </div>,
          document.body,
        )}
    </>
  );
}
