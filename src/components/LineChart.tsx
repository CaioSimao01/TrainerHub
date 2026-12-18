import { dec, fdata } from "@/lib/format";

// Gráfico de linha simples em SVG (sem bibliotecas)
export function LineChart({ pontos, cor }: { pontos: { data: string; valor: number }[]; cor: string }) {
  if (pontos.length < 2) return <p className="mut">Registre duas avaliações para ver a evolução.</p>;
  const W = 320, H = 150, m = { l: 8, r: 8, t: 26, b: 22 };
  const v = pontos.map((p) => p.valor);
  const lo = Math.min(...v) - 0.5, hi = Math.max(...v) + 0.5;
  const x = (i: number) => m.l + (i * (W - m.l - m.r)) / (pontos.length - 1);
  const y = (t: number) => m.t + ((hi - t) * (H - m.t - m.b)) / (hi - lo);
  const pts = v.map((t, i) => `${x(i)},${y(t)}`).join(" ");
  const anc = (i: number) => (i === 0 ? "start" : i === v.length - 1 ? "end" : "middle");
  const mostrar = (i: number) => pontos.length <= 6 || i === 0 || i === pontos.length - 1 || i % 2 === 0;
  const gid = `g${cor.replace("#", "")}`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: "auto", overflow: "visible" }} role="img"
      aria-label={`Evolução de ${dec(v[0])} para ${dec(v[v.length - 1])}`}>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={cor} stopOpacity=".28" />
          <stop offset="1" stopColor={cor} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon fill={`url(#${gid})`} points={`${x(0)},${H - m.b} ${pts} ${x(v.length - 1)},${H - m.b}`} />
      <polyline fill="none" stroke={cor} strokeWidth="3.5" strokeLinejoin="round" points={pts} />
      {v.map((t, i) => (
        <g key={i}>
          <circle cx={x(i)} cy={y(t)} r="5" style={{ fill: "var(--card)" }} stroke={cor} strokeWidth="3" />
          {mostrar(i) && (
            <>
              <text x={x(i)} y={y(t) - 11} textAnchor={anc(i)} fontSize="13" fontWeight="700" fill={cor}>{dec(t)}</text>
              <text x={x(i)} y={H - 4} textAnchor={anc(i)} fontSize="11.5" fill="currentColor" opacity=".55">{fdata(pontos[i].data).slice(0, 5)}</text>
            </>
          )}
        </g>
      ))}
    </svg>
  );
}
