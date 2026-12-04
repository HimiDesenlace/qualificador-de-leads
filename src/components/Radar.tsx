import { radarPoints } from "../lib/bant.ts";

const LABELS = ["B", "A", "N", "T"];

/** Gráfico de radar dos 4 pilares do BANT, em SVG puro. */
export function Radar({ values, max }: { values: number[]; max: number }) {
  const size = 200;
  const c = size / 2;
  const r = 72;
  const ring = (f: number) => radarPoints(values.map(() => max * f), max, r, c).map((p) => p.join(",")).join(" ");
  const poly = radarPoints(values, max, r, c);
  const labels = radarPoints(values.map(() => max), max, r + 16, c);
  return (
    <svg className="radar" viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`Radar BANT: ${values.join(", ")} de ${max}`}>
      {[0.25, 0.5, 0.75, 1].map((f) => <polygon key={f} points={ring(f)} className={f === 0.6 ? "hit" : "ring"} />)}
      <polygon points={ring(0.6)} className="hit" />
      {labels.map(([x, y], k) => <line key={k} x1={c} y1={c} x2={x} y2={y} className="axis" />)}
      <polygon points={poly.map((p) => p.join(",")).join(" ")} className="shape" />
      {poly.map(([x, y], k) => <circle key={k} cx={x} cy={y} r={3.5} className="dot" />)}
      {labels.map(([x, y], k) => <text key={k} x={x} y={y + 4} textAnchor="middle">{LABELS[k]}</text>)}
    </svg>
  );
}
