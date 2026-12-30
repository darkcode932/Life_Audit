"use client";

import React, { useId, useRef, useState } from "react";
import type { DomainEntry, PreviousYearOverlay } from "@/types/audit";
import { useLocale } from "@/lib/i18n/useLocale";
import { getDomainShortLabel } from "@/lib/i18n";
import {
  buildOrganicRingPath,
  computeLabelPositions,
  polarToCartesian,
  spokeAngle,
} from "./geometry";

interface WheelOfLifeProps {
  domains: DomainEntry[];
  activeDomainId?: string;
  showTarget?: boolean;
  previousOverlay?: PreviousYearOverlay;
  size?: "compact" | "full";
  onSelectDomain?: (id: string) => void;
  /** Optional direct radial drag ("Tirer l'écorce") to score the active domain */
  onChangeActiveScore?: (score: number) => void;
}

const INNER_RING_SCALES = [0.22, 0.36, 0.5, 0.64, 0.78, 0.9];

export function WheelOfLife({
  domains,
  activeDomainId,
  showTarget = false,
  previousOverlay,
  size = "full",
  onSelectDomain,
  onChangeActiveScore,
}: WheelOfLifeProps) {
  const { dict } = useLocale();
  const uid = useId().replace(/:/g, "");
  const svgRef = useRef<SVGSVGElement>(null);
  const [dragging, setDragging] = useState(false);

  const activeList = domains.filter((d) => d.active);
  const count = Math.max(1, activeList.length);

  const viewSize = 460;
  const cx = 230;
  const cy = 230;
  const maxR = 148;
  const labelR = 178;

  const presentScores = activeList.map((d) => d.currentScore);
  const targetScores = activeList.map((d) => d.targetScore ?? d.currentScore);
  const hasAnyPresent = presentScores.some((s) => s !== null);
  const hasAnyTarget = showTarget && activeList.some((d) => d.targetScore !== null);

  const presentOuterPath = hasAnyPresent
    ? buildOrganicRingPath(presentScores, cx, cy, maxR, 1)
    : "";
  const targetOuterPath = hasAnyTarget
    ? buildOrganicRingPath(targetScores, cx, cy, maxR, 1)
    : "";

  const archivePath = previousOverlay
    ? buildOrganicRingPath(
        activeList.map((d) => previousOverlay.scoresByDomainId[d.id] ?? null),
        cx,
        cy,
        maxR,
        1
      )
    : "";

  const labelPositions = computeLabelPositions(count, cx, cy, labelR);
  const activeIndex = activeDomainId ? activeList.findIndex((d) => d.id === activeDomainId) : -1;
  const activeDomain = activeIndex >= 0 ? activeList[activeIndex] : null;

  const updateScoreFromPointer = (clientX: number, clientY: number) => {
    if (!onChangeActiveScore || !svgRef.current || activeIndex < 0) return;
    const rect = svgRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const sx = ((clientX - rect.left) / rect.width) * viewSize;
    const sy = ((clientY - rect.top) / rect.height) * viewSize;
    const angle = spokeAngle(activeIndex, count);
    // Project pointer vector onto active domain's spoke axis
    const dx = sx - cx;
    const dy = sy - cy;
    const projected = dx * Math.cos(angle) + dy * Math.sin(angle);
    const rawScore = Math.round((projected / maxR) * 10);
    const clamped = Math.min(10, Math.max(1, rawScore));
    onChangeActiveScore(clamped);
  };

  const handlePointerDown = (e: React.PointerEvent<SVGCircleElement>) => {
    if (!onChangeActiveScore) return;
    e.stopPropagation();
    (e.currentTarget as SVGCircleElement).setPointerCapture(e.pointerId);
    setDragging(true);
    updateScoreFromPointer(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGCircleElement>) => {
    if (!dragging) return;
    updateScoreFromPointer(e.clientX, e.clientY);
  };

  const handlePointerUp = () => {
    if (dragging) setDragging(false);
  };

  const activeScoreVal = activeDomain
    ? showTarget
      ? activeDomain.targetScore ?? activeDomain.currentScore ?? 5
      : activeDomain.currentScore ?? 5
    : null;
  const activeHandlePt =
    activeIndex >= 0 && activeScoreVal !== null
      ? polarToCartesian(cx, cy, (activeScoreVal / 10) * maxR, spokeAngle(activeIndex, count))
      : null;

  return (
    <div
      className={
        size === "compact"
          ? "w-full max-w-[310px] mx-auto"
          : "w-full max-w-[440px] mx-auto"
      }
    >
      <svg
        ref={svgRef}
        viewBox={`0 0 ${viewSize} ${viewSize}`}
        role="img"
        aria-label={dict.act5.wheelTitle}
        className="w-full h-auto overflow-visible select-none touch-none"
      >
        <defs>
          <radialGradient id={`wood-${uid}`} cx="50%" cy="50%" r="54%">
            <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity="0.92" />
            <stop offset="48%" stopColor="var(--accent-primary)" stopOpacity="0.62" />
            <stop offset="100%" stopColor="var(--accent-warm)" stopOpacity="0.34" />
          </radialGradient>
          <radialGradient id={`target-${uid}`} cx="50%" cy="50%" r="56%">
            <stop offset="0%" stopColor="var(--accent-secondary)" stopOpacity="0.06" />
            <stop offset="72%" stopColor="var(--accent-secondary)" stopOpacity="0.22" />
            <stop offset="100%" stopColor="var(--accent-secondary)" stopOpacity="0.34" />
          </radialGradient>
        </defs>

        {/* Quiet concentric calibration rings (2, 4, 6, 8, 10) */}
        {[2, 4, 6, 8, 10].map((level) => (
          <circle
            key={level}
            cx={cx}
            cy={cy}
            r={(level / 10) * maxR}
            fill="none"
            stroke="var(--ink-primary)"
            strokeOpacity={level === 10 ? 0.16 : 0.07}
            strokeWidth={1}
          />
        ))}

        {/* Radial spokes */}
        {activeList.map((dom, idx) => {
          const end = polarToCartesian(cx, cy, maxR, spokeAngle(idx, count));
          const isFocused = dom.id === activeDomainId;
          return (
            <line
              key={dom.id}
              x1={cx}
              y1={cy}
              x2={end.x}
              y2={end.y}
              stroke={
                isFocused
                  ? showTarget
                    ? "var(--accent-secondary)"
                    : "var(--accent-primary)"
                  : "var(--ink-primary)"
              }
              strokeOpacity={isFocused ? 0.55 : 0.1}
              strokeWidth={isFocused ? 1.5 : 1}
            />
          );
        })}

        {/* Previous Year Archive Contour (dotted) */}
        {archivePath && (
          <path
            d={archivePath}
            fill="none"
            stroke="var(--ink-muted)"
            strokeWidth={1.5}
            strokeDasharray="3 5"
            strokeOpacity={0.75}
          />
        )}

        {/* Outer Next-Year Growth Ring (Cap / Target layer) */}
        {hasAnyTarget && targetOuterPath && (
          <g>
            <path
              d={targetOuterPath}
              fill={`url(#target-${uid})`}
              stroke="var(--accent-secondary)"
              strokeWidth={2}
              strokeLinejoin="round"
            />
            {[0.88, 0.94].map((sc) => (
              <path
                key={`t-ring-${sc}`}
                d={buildOrganicRingPath(targetScores, cx, cy, maxR, sc)}
                fill="none"
                stroke="var(--accent-secondary)"
                strokeOpacity={0.28}
                strokeWidth={0.9}
              />
            ))}
          </g>
        )}

        {/* Organic Beechwood Tree-Ring Layer (Present Year) */}
        {hasAnyPresent && presentOuterPath && (
          <g>
            <path
              d={presentOuterPath}
              fill={`url(#wood-${uid})`}
              stroke="var(--accent-primary)"
              strokeWidth={1.8}
              strokeLinejoin="round"
            />
            {INNER_RING_SCALES.map((sc, rIdx) => (
              <path
                key={`ring-${sc}`}
                d={buildOrganicRingPath(presentScores, cx, cy, maxR, sc)}
                fill="none"
                stroke="var(--bg-canvas)"
                strokeOpacity={0.24 + rIdx * 0.03}
                strokeWidth={0.9}
              />
            ))}
          </g>
        )}

        {/* Core dot */}
        <circle cx={cx} cy={cy} r={3} fill="var(--bg-canvas)" stroke="var(--accent-primary)" strokeWidth={1.2} />

        {/* Interactive bark drag handle on the focused domain */}
        {activeHandlePt && (
          <circle
            cx={activeHandlePt.x}
            cy={activeHandlePt.y}
            r={onChangeActiveScore ? (dragging ? 10 : 8) : 5}
            fill={showTarget ? "var(--accent-secondary)" : "var(--bg-elevated)"}
            stroke={showTarget ? "var(--bg-canvas)" : "var(--ink-primary)"}
            strokeWidth={2.5}
            className={onChangeActiveScore ? "cursor-grab active:cursor-grabbing" : undefined}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          />
        )}

        {/* Circumference labels + live numeric scores — ALWAYS visible on Desktop & Mobile */}
        {activeList.map((dom, idx) => {
          const pos = labelPositions[idx];
          const isFocused = dom.id === activeDomainId;
          const shortLabel = getDomainShortLabel(dom, dict);
          const curTxt = dom.currentScore !== null ? String(dom.currentScore) : "–";
          const tgtTxt = dom.targetScore !== null ? String(dom.targetScore) : "–";

          return (
            <g
              key={`lbl-${dom.id}`}
              className={onSelectDomain ? "cursor-pointer" : undefined}
              onClick={() => onSelectDomain?.(dom.id)}
            >
              <text
                x={pos.x}
                y={pos.y + 4}
                textAnchor={pos.anchor}
                fontSize={size === "compact" ? 13.5 : 13}
                fontWeight={isFocused ? 600 : 400}
                fill={isFocused ? "var(--ink-primary)" : "var(--ink-secondary)"}
              >
                {shortLabel}{" "}
                <tspan
                  fontWeight={600}
                  fill={
                    showTarget
                      ? dom.targetScore !== null
                        ? "var(--accent-secondary)"
                        : "var(--ink-muted)"
                      : dom.currentScore !== null
                      ? "var(--accent-primary)"
                      : "var(--ink-muted)"
                  }
                >
                  {showTarget ? `${curTxt}→${tgtTxt}` : curTxt}
                </tspan>
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
