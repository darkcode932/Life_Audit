export interface Point {
  x: number;
  y: number;
}

export interface LabelPosition extends Point {
  anchor: "start" | "middle" | "end";
}

function clampScore(value: number): number {
  if (!Number.isFinite(value)) return 1;
  return Math.min(10, Math.max(1, value));
}

export function polarToCartesian(cx: number, cy: number, radius: number, angleRad: number): Point {
  return {
    x: Number((cx + radius * Math.cos(angleRad)).toFixed(2)),
    y: Number((cy + radius * Math.sin(angleRad)).toFixed(2)),
  };
}

export function spokeAngle(index: number, count: number): number {
  const safeCount = Math.max(1, count);
  return (Math.PI * 2 * index) / safeCount - Math.PI / 2;
}

export function buildPolygonPath(
  scores: number[],
  cx: number,
  cy: number,
  maxRadius: number
): string {
  if (scores.length === 0) return "";
  const pts = scores.map((score, idx) => {
    const r = (clampScore(score) / 10) * maxRadius;
    return polarToCartesian(cx, cy, r, spokeAngle(idx, scores.length));
  });
  const segments = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`);
  return `${segments.join(" ")} Z`;
}

export function buildWedgePath(
  index: number,
  count: number,
  cx: number,
  cy: number,
  radius: number
): string {
  const safeCount = Math.max(1, count);
  const step = (Math.PI * 2) / safeCount;
  const center = spokeAngle(index, safeCount);
  const start = polarToCartesian(cx, cy, radius, center - step / 2);
  const end = polarToCartesian(cx, cy, radius, center + step / 2);
  const largeArc = step > Math.PI ? 1 : 0;
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArc} 1 ${end.x} ${end.y} Z`;
}

export function computeLabelPositions(
  count: number,
  cx: number,
  cy: number,
  radius: number
): LabelPosition[] {
  const safeCount = Math.max(1, count);
  return Array.from({ length: safeCount }, (_, i) => {
    const angle = spokeAngle(i, safeCount);
    const pt = polarToCartesian(cx, cy, radius, angle);
    const cos = Math.cos(angle);
    const anchor: "start" | "middle" | "end" =
      Math.abs(cos) < 0.22 ? "middle" : cos > 0 ? "start" : "end";
    return { ...pt, anchor };
  });
}
