"use client";

import React, { useId } from "react";
import type { GaugeVariant } from "@/types/audit";

interface GoalGaugeProps {
  gauge: GaugeVariant;
  progress: number; // 0..1
  target: number;
  unit: string;
}

const INK = "var(--ink-primary)";

function coinSymbol(unit: string): string {
  const u = unit.trim();
  if (/cfa|xof|xaf/i.test(u)) return "CFA";
  if (/€|eur/i.test(u)) return "€";
  if (/\$|usd/i.test(u)) return "$";
  if (/£|gbp/i.test(u)) return "£";
  return u.length > 0 && u.length <= 3 ? u : "";
}

const HEART_POSITIONS: Array<[number, number]> = [
  [87, 128], [109, 128], [131, 128], [153, 128],
  [98, 113], [120, 113], [142, 113],
  [87, 98], [109, 98], [131, 98], [153, 98],
  [98, 83], [120, 83], [142, 83],
  [87, 68], [109, 68], [131, 68], [153, 68],
  [98, 55], [142, 55],
];

const TEAM_COLORS = ["#D99B52", "#7AA18A", "#B85D43", "#C78A3B", "#8C9EAE", "#A66A78", "#8B839F", "#C48A72"];

export function GoalGauge({ gauge, progress, target, unit }: GoalGaugeProps) {
  const uid = useId().replace(/:/g, "");
  const p = Math.min(1, Math.max(0, Number.isFinite(progress) ? progress : 0));

  if (gauge === "piggy") {
    const h = p * 94;
    const y = 136 - h;
    const sym = coinSymbol(unit);
    return (
      <svg viewBox="0 0 240 160" role="img" aria-label={`Piggy bank ${Math.round(p * 100)}%`} className="w-full h-36 mx-auto">
        <defs>
          <clipPath id={`pk-${uid}`}>
            <ellipse cx="118" cy="90" rx="74" ry="48" />
          </clipPath>
        </defs>
        <ellipse cx="120" cy="151" rx="78" ry="5" fill="var(--ink-primary)" fillOpacity="0.08" />
        <rect x="66" y="118" width="20" height="27" rx="7" fill="#E6A99E" stroke={INK} strokeWidth="1.8" />
        <rect x="148" y="118" width="20" height="27" rx="7" fill="#E6A99E" stroke={INK} strokeWidth="1.8" />
        <path d="M46 86 c-14 -4 -16 12 -5 12 c9 0 7 -13 -4 -11" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
        <path d="M90 50 L96 27 L114 45 Z" fill="#DA9488" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
        <ellipse cx="118" cy="90" rx="74" ry="48" fill="#F2CFC7" />
        <g clipPath={`url(#pk-${uid})`}>
          <rect
            x="40"
            y={y}
            width="160"
            height={h + 104}
            fill="#E3B34C"
            style={{ transition: "y 600ms cubic-bezier(0.22,1,0.36,1), height 600ms cubic-bezier(0.22,1,0.36,1)" }}
          />
          {p > 0 && <path d={`M40 ${y} H200`} stroke="#F6DC92" strokeWidth="2.5" />}
        </g>
        <ellipse cx="118" cy="90" rx="74" ry="48" fill="none" stroke={INK} strokeWidth="2" />
        <path d="M142 47 L152 24 L166 51 Z" fill="#E6A99E" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
        <ellipse cx="191" cy="94" rx="13" ry="16" fill="#E6A99E" stroke={INK} strokeWidth="1.8" />
        <circle cx="187" cy="90" r="2.2" fill={INK} />
        <circle cx="195" cy="99" r="2.2" fill={INK} />
        <circle cx="166" cy="75" r="3.6" fill={INK} />
        <rect x="100" y="44" width="34" height="5.5" rx="2.7" fill={INK} />
        <circle cx="117" cy="21" r="13.5" fill="#E3B34C" stroke={INK} strokeWidth="1.8" />
        <text
          x="117"
          y="25"
          textAnchor="middle"
          fontSize={sym.length > 2 ? 8.5 : 13}
          fontWeight="700"
          fill="#1D1916"
        >
          {sym}
        </text>
      </svg>
    );
  }

  if (gauge === "plant") {
    const curveP = Math.cbrt(p);
    const stemOffset = 100 - Math.max(curveP, 0.06) * 100;
    const leaves: Array<[number, number, number, number]> = [
      [0.14, 119, 102, -1],
      [0.28, 123, 90, 1],
      [0.44, 124, 77, -1],
      [0.6, 121, 64, 1],
      [0.76, 118, 51, -1],
      [0.9, 121, 39, 1],
    ];
    const bloomY = 112 - 90 * Math.max(curveP, 0.08);
    return (
      <svg viewBox="0 0 240 160" role="img" aria-label={`Growing plant ${Math.round(p * 100)}%`} className="w-full h-36 mx-auto">
        <ellipse cx="120" cy="153" rx="60" ry="5" fill="var(--ink-primary)" fillOpacity="0.08" />
        <path
          d="M120 112 C114 96 128 78 120 58 C114 44 124 32 120 20"
          pathLength={100}
          fill="none"
          stroke="var(--accent-secondary)"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray="100"
          strokeDashoffset={stemOffset}
          style={{ transition: "stroke-dashoffset 600ms cubic-bezier(0.22,1,0.36,1)" }}
        />
        {leaves.map(([threshold, lx, ly, side], idx) =>
          curveP >= threshold ? (
            <g key={idx} transform={`translate(${lx} ${ly}) scale(${side} 1) rotate(-18)`}>
              <path d="M0 0 C8 -12 24 -14 33 -6 C25 4 10 6 0 0 Z" fill="#7AA18A" stroke="#3F5E4E" strokeWidth="1.4" />
            </g>
          ) : null
        )}
        <g transform={`translate(120 ${bloomY.toFixed(1)}) scale(${(0.65 + 0.55 * curveP).toFixed(2)})`}>
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <ellipse
              key={deg}
              cx={4 + 6 * curveP}
              rx={3.5 + 3.5 * curveP}
              ry={2.6 + 2.6 * curveP}
              transform={`rotate(${deg})`}
              fill={curveP >= 0.99 ? "#D99B52" : "#E6B8A2"}
              stroke={INK}
              strokeWidth="1.2"
            />
          ))}
          <circle r={2 + 2.8 * curveP} fill="#E3B34C" stroke={INK} strokeWidth="1.1" />
        </g>
        <path d="M86 118 H154 L146 152 H94 Z" fill="#B85D43" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
        <rect x="80" y="106" width="80" height="14" rx="3" fill="#C97358" stroke={INK} strokeWidth="1.8" />
      </svg>
    );
  }

  if (gauge === "film") {
    const lit = Math.floor(p * 10 + 1e-9);
    return (
      <svg viewBox="0 0 240 140" role="img" aria-label={`Film strip ${Math.round(p * 100)}%`} className="w-full h-36 mx-auto">
        <g transform="rotate(-3 120 70)">
          <rect x="8" y="34" width="224" height="72" rx="4" fill="#2A2420" />
          {Array.from({ length: 14 }, (_, i) => (
            <g key={`h-${i}`}>
              <rect x={14 + i * 15.6} y="40" width="8" height="6" rx="1.5" fill="#EDE4D6" />
              <rect x={14 + i * 15.6} y="94" width="8" height="6" rx="1.5" fill="#EDE4D6" />
            </g>
          ))}
          {Array.from({ length: 10 }, (_, i) => {
            const x = 14 + i * 21.4;
            const on = i < lit;
            return (
              <g key={`f-${i}`}>
                <rect x={x} y="51" width="18" height="38" rx="1.5" fill={on ? "#E7C49A" : "#4A403A"} />
                {on && (
                  <>
                    <circle cx={x + 12} cy="60" r="2.8" fill="#FFF7EA" />
                    <path d={`M${x + 1} 87 l6 -11 l4 6 l3 -4 l4 9 z`} fill="#B85D43" opacity="0.82" />
                  </>
                )}
              </g>
            );
          })}
        </g>
      </svg>
    );
  }

  if (gauge === "plane") {
    const stops = Math.min(8, Math.max(1, Math.round(target)));
    const px = 22 + 196 * p;
    const py = 118 - 76 * p - Math.sin(p * Math.PI) * 26;
    return (
      <svg viewBox="0 0 240 160" role="img" aria-label={`Journey route ${Math.round(p * 100)}%`} className="w-full h-36 mx-auto">
        <path
          d="M22 118 Q120 38 218 42"
          fill="none"
          stroke="var(--border-strong)"
          strokeWidth="2"
          strokeDasharray="3 6"
          strokeLinecap="round"
        />
        <path
          d="M22 118 Q120 38 218 42"
          pathLength={100}
          fill="none"
          stroke="var(--accent-primary)"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray="100"
          strokeDashoffset={100 - p * 100}
          style={{ transition: "stroke-dashoffset 600ms cubic-bezier(0.22,1,0.36,1)" }}
        />
        {Array.from({ length: stops }, (_, idx) => {
          const t = (idx + 1) / stops;
          const sx = 22 + 196 * t;
          const sy = 118 - 76 * t - Math.sin(t * Math.PI) * 26;
          const reached = p >= t - 1e-6;
          return (
            <circle
              key={idx}
              cx={sx}
              cy={sy}
              r={5.5}
              fill={reached ? "var(--accent-primary)" : "var(--bg-elevated)"}
              stroke={INK}
              strokeWidth="1.6"
            />
          );
        })}
        <g transform={`translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(-18)`}>
          <path
            d="M-12 0 L6 -2 L14 0 L6 2 Z M-2 -2 L-7 -12 L-3 -12 L3 -2 Z M-2 2 L-7 12 L-3 12 L3 2 Z"
            fill="var(--bg-elevated)"
            stroke={INK}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </g>
      </svg>
    );
  }

  if (gauge === "stamps") {
    const stamped = Math.floor(p * 12 + 1e-9);
    return (
      <svg viewBox="0 0 240 150" role="img" aria-label={`Stamp card ${Math.round(p * 100)}%`} className="w-full h-36 mx-auto">
        <rect x="8" y="10" width="224" height="128" rx="10" fill="var(--bg-surface)" stroke={INK} strokeOpacity="0.25" strokeWidth="1.4" />
        {Array.from({ length: 12 }, (_, i) => {
          const cx = 33 + (i % 6) * 34.8;
          const cy = i < 6 ? 52 : 102;
          const on = i < stamped;
          return on ? (
            <g key={i} transform={`translate(${cx} ${cy})`}>
              <circle r="13.5" fill="var(--accent-primary)" opacity="0.92" />
              <path d="M-5 0 L-1.5 4.2 L6 -4.5" fill="none" stroke="#FBF8F2" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          ) : (
            <circle key={i} cx={cx} cy={cy} r="13" fill="none" stroke="var(--ink-muted)" strokeOpacity="0.45" strokeWidth="1.4" strokeDasharray="3 3" />
          );
        })}
      </svg>
    );
  }

  if (gauge === "team") {
    const total = Math.min(8, Math.max(1, Math.round(target)));
    const present = Math.floor(p * total + 1e-9);
    const gap = Math.min(48, 190 / total);
    const x0 = 120 - (gap * (total - 1)) / 2;
    return (
      <svg viewBox="0 0 240 160" role="img" aria-label={`Team table ${present}/${total}`} className="w-full h-36 mx-auto">
        {Array.from({ length: total }, (_, k) => {
          const x = x0 + k * gap;
          const active = k < present;
          return active ? (
            <g key={k} transform={`translate(${x} 66)`}>
              <path d="M-15 36 C-15 16 15 16 15 36 Z" fill={TEAM_COLORS[k % TEAM_COLORS.length]} stroke={INK} strokeWidth="1.6" />
              <circle r="10" fill="#F2D8C2" stroke={INK} strokeWidth="1.6" />
            </g>
          ) : (
            <g key={k} transform={`translate(${x} 66)`} fill="none" stroke="var(--ink-muted)" strokeOpacity="0.5" strokeWidth="1.5" strokeDasharray="3 3">
              <path d="M-15 36 C-15 16 15 16 15 36" />
              <circle r="10" />
            </g>
          );
        })}
        <path d="M34 114 V145 M206 114 V145" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
        <rect x="18" y="102" width="204" height="12" rx="3" fill="#C9A47C" stroke={INK} strokeWidth="1.8" />
      </svg>
    );
  }

  // Default: "jar" (Jar of hearts)
  const count = Math.round(p * 20);
  const cols = ["#B85D43", "#D99B52", "#7AA18A", "#C97A7E"];
  return (
    <svg viewBox="0 0 240 160" role="img" aria-label={`Heart jar ${Math.round(p * 100)}%`} className="w-full h-36 mx-auto">
      <ellipse cx="120" cy="151" rx="58" ry="5" fill="var(--ink-primary)" fillOpacity="0.08" />
      <path
        d="M72 46 C72 40 78 38 84 38 H156 C162 38 168 40 168 46 V132 C168 142 160 148 150 148 H90 C80 148 72 142 72 132 Z"
        fill="var(--bg-elevated)"
        fillOpacity="0.65"
      />
      {HEART_POSITIONS.slice(0, count).map(([hx, hy], i) => (
        <path
          key={i}
          transform={`translate(${hx} ${hy}) rotate(${((i * 37) % 28) - 14}) scale(1.3)`}
          d="M0 6 c-7 -5 -9 -8 -7 -11 c2 -3 5.5 -2.5 7 0 c1.5 -2.5 5 -3 7 0 c2 3 0 6 -7 11z"
          fill={cols[i % cols.length]}
          stroke={INK}
          strokeWidth="0.7"
        />
      ))}
      <path
        d="M72 46 C72 40 78 38 84 38 H156 C162 38 168 40 168 46 V132 C168 142 160 148 150 148 H90 C80 148 72 142 72 132 Z"
        fill="none"
        stroke={INK}
        strokeWidth="2"
      />
      <rect x="78" y="16" width="84" height="22" rx="4" fill="#C9A47C" stroke={INK} strokeWidth="1.8" />
    </svg>
  );
}
