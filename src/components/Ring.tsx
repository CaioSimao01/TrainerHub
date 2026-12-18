export function Ring({ fracao, size = 64, stroke = 8 }: { fracao: number; size?: number; stroke?: number }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const f = Math.max(0, Math.min(1, fracao));
  return (
    <svg className="ring" width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" style={{ stroke: "var(--ringbg)" }} strokeWidth={stroke} />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" style={{ stroke: "var(--hubc)" }} strokeWidth={stroke}
        strokeLinecap="round" strokeDasharray={`${c * f} ${c}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
    </svg>
  );
}
