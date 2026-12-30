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
  scores: Array<number | null>,
  cx: number,
  cy: number,
  maxRadius: number
): string {
  if (scores.length === 0) return "";
  const pts = scores.map((score, idx) => {
    const effective = score === null ? 0.6 : clampScore(score);
    const r = (effective / 10) * maxRadius;
    return polarToCartesian(cx, cy, r, spokeAngle(idx, scores.length));
  });
  const segments = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`);
  return `${segments.join(" ")} Z`;
}

/**
 * Smooth closed Catmull-Rom -> Cubic Bézier tree-ring contour ("Les cernes du hêtre").
 * Unrated (null) domains dip honestly to the inner core so gaps remain visible.
 */
export function buildOrganicRingPath(
  scores: Array<number | null>,
  cx: number,
  cy: number,
  maxRadius: number,
  ringScale = 1
): string {
  const n = scores.length;
  if (n < 3) return buildPolygonPath(scores, cx, cy, maxRadius * ringScale);

  const pts: Point[] = scores.map((score, idx) => {
    const effective = score === null ? 0.85 : clampScore(score);
    const r = (effective / 10) * maxRadius * ringScale;
    return polarToCartesian(cx, cy, r, spokeAngle(idx, n));
  });

  const tension = 0.22;
  const parts: string[] = [`M ${pts[0].x} ${pts[0].y}`];

  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];

    const c1x = Number((p1.x + (p2.x - p0.x) * tension).toFixed(2));
    const c1y = Number((p1.y + (p2.y - p0.y) * tension).toFixed(2));
    const c2x = Number((p2.x - (p3.x - p1.x) * tension).toFixed(2));
    const c2y = Number((p2.y - (p3.y - p1.y) * tension).toFixed(2));

    parts.push(`C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2.x} ${p2.y}`);
  }

  return `${parts.join(" ")} Z`;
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
