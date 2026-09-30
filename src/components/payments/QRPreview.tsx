import { useMemo } from 'react';

/** Deterministic pseudo-random generator (mulberry32) seeded from a string. */
function seeded(text: string) {
  let h = 1779033703 ^ text.length;
  for (let i = 0; i < text.length; i++) {
    h = Math.imul(h ^ text.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

const SIZE = 25;

const inFinder = (x: number, y: number) =>
  (x < 8 && y < 8) || (x >= SIZE - 8 && y < 8) || (x < 8 && y >= SIZE - 8);

/**
 * Visual QR-style code for the prototype. It is *not* a scannable QR code —
 * the real system would render the merchant QR issued by GCash / the bank.
 */
export function QRPreview({ payload, size = 176, label }: { payload: string; size?: number; label?: string }) {
  const cells = useMemo(() => {
    const rand = seeded(payload);
    const out: [number, number][] = [];
    for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) if (!inFinder(x, y) && rand() > 0.52) out.push([x, y]);
    return out;
  }, [payload]);

  const finder = (ox: number, oy: number) => (
    <g key={`${ox}-${oy}`}>
      <rect x={ox} y={oy} width={7} height={7} fill="currentColor" />
      <rect x={ox + 1} y={oy + 1} width={5} height={5} fill="white" />
      <rect x={ox + 2} y={oy + 2} width={3} height={3} fill="currentColor" />
    </g>
  );

  return (
    <figure className="inline-flex flex-col items-center">
      <div className="rounded-2xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
        <svg viewBox={`-1 -1 ${SIZE + 2} ${SIZE + 2}`} width={size} height={size} className="text-navy-950" shapeRendering="crispEdges" role="img" aria-label="Payment QR code preview">
          <rect x={-1} y={-1} width={SIZE + 2} height={SIZE + 2} fill="white" />
          {cells.map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill="currentColor" />)}
          {finder(0, 0)}
          {finder(SIZE - 7, 0)}
          {finder(0, SIZE - 7)}
        </svg>
      </div>
      {label && <figcaption className="mt-2 text-center text-[11px] text-slate-500">{label}</figcaption>}
    </figure>
  );
}
