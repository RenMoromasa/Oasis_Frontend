import { useMemo } from 'react';

/**
 * Code-39–style visual barcode. Each character is expanded into a fixed
 * bar/space pattern derived from its char code, framed by start/stop guards.
 * Suitable for a printed permit mock-up (not a certified symbology encoder).
 */
export function Barcode({ value, height = 56, className }: { value: string; height?: number; className?: string }) {
  const bars = useMemo(() => {
    const widths: number[] = [1, 1, 3, 1, 1]; // start guard
    for (const ch of value.toUpperCase()) {
      const code = ch.charCodeAt(0);
      for (let i = 0; i < 5; i++) widths.push((code >> i) & 1 ? 3 : 1);
      widths.push(1); // inter-character gap
    }
    widths.push(1, 1, 3, 1, 1); // stop guard
    return widths;
  }, [value]);

  let x = 0;
  const rects = bars.map((w, i) => {
    const rect = i % 2 === 0 ? <rect key={i} x={x} y={0} width={w} height={height} fill="currentColor" /> : null;
    x += w;
    return rect;
  });

  return (
    <div className={className}>
      <svg viewBox={`0 0 ${x} ${height}`} preserveAspectRatio="none" className="h-14 w-full text-navy-950" role="img" aria-label={`Barcode ${value}`}>
        {rects}
      </svg>
      <p className="mt-1 text-center font-mono text-xs font-bold tracking-[0.35em] text-slate-700">{value}</p>
    </div>
  );
}
