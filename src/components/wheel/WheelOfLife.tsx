"use client";

import React from "react";
import { motion } from "framer-motion";
import type { DomainEntry, PreviousYearOverlay } from "@/types/audit";
import { useLocale } from "@/lib/i18n/useLocale";
import { getDomainShortLabel } from "@/lib/i18n";
import {
  buildPolygonPath,
  buildWedgePath,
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
}

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function WheelOfLife({
  domains,
  activeDomainId,
  showTarget = false,
  previousOverlay,
  size = "full",
  onSelectDomain,
}: WheelOfLifeProps) {
  const { dict } = useLocale();
  const activeList = domains.filter((d) => d.active);
  const count = Math.max(1, activeList.length);

  const viewSize = 440;
  const cx = 220;
  const cy = 220;
  const maxR = 148;
  const labelR = 174;

  const presentPath = buildPolygonPath(
    activeList.map((d) => d.currentScore),
    cx,
    cy,
    maxR
  );
  const targetPath = showTarget
    ? buildPolygonPath(
        activeList.map((d) => d.targetScore),
        cx,
        cy,
        maxR
      )
    : "";

  const archivePath = previousOverlay
    ? buildPolygonPath(
        activeList.map((d) => previousOverlay.scoresByDomainId[d.id] ?? d.currentScore),
        cx,
        cy,
        maxR
      )
    : "";

  const labelPositions = computeLabelPositions(count, cx, cy, labelR);
  const activeIndex = activeDomainId ? activeList.findIndex((d) => d.id === activeDomainId) : -1;

  return (
    <div className={size === "compact" ? "w-full max-w-[230px] mx-auto" : "w-full max-w-[430px] mx-auto"}>
      <svg
        viewBox={`0 0 ${viewSize} ${viewSize}`}
        role="img"
        aria-label={dict.act5.wheelTitle}
        className="w-full h-auto overflow-visible select-none"
      >
        {/* Concentric hairline rings (2, 4, 6, 8, 10) */}
        {[2, 4, 6, 8, 10].map((level) => (
          <circle
            key={level}
            cx={cx}
            cy={cy}
            r={(level / 10) * maxR}
            fill="none"
            stroke="var(--ink-primary)"
            strokeOpacity={level === 10 ? 0.16 : 0.08}
            strokeWidth={1}
          />
        ))}

        {/* Highlight wedge for currently focused domain */}
        {activeIndex >= 0 && (
          <motion.path
            d={buildWedgePath(activeIndex, count, cx, cy, maxR)}
            fill="var(--accent-primary)"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.08 }}
            transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
          />
        )}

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
              stroke={isFocused ? "var(--accent-primary)" : "var(--ink-primary)"}
              strokeOpacity={isFocused ? 0.55 : 0.11}
              strokeWidth={isFocused ? 1.5 : 1}
            />
          );
        })}

        {/* Optional Previous Year Archive Overlay */}
        {archivePath && (
          <path
            d={archivePath}
            fill="none"
            stroke="var(--ink-muted)"
            strokeWidth={1.6}
            strokeDasharray="3 5"
            strokeOpacity={0.7}
          />
        )}

        {/* Target Vision Layer (Act 3 & Act 5) */}
        {showTarget && targetPath && (
          <motion.path
            d={targetPath}
            animate={{ d: targetPath }}
            transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
            fill="var(--accent-secondary)"
            fillOpacity={0.16}
            stroke="var(--accent-secondary)"
            strokeWidth={2}
            strokeDasharray="6 4"
            strokeLinejoin="round"
          />
        )}

        {/* Present Reality Layer */}
        {presentPath && (
          <motion.path
            d={presentPath}
            animate={{ d: presentPath }}
            transition={{ duration: 0.42, ease: EDITORIAL_EASE }}
            fill="var(--accent-primary)"
            fillOpacity={0.25}
            stroke="var(--accent-primary)"
            strokeWidth={2.2}
            strokeLinejoin="round"
          />
        )}

        {/* Score vertices */}
        {activeList.map((dom, idx) => {
          const r = (Math.min(10, Math.max(1, dom.currentScore)) / 10) * maxR;
          const pt = polarToCartesian(cx, cy, r, spokeAngle(idx, count));
          const isFocused = dom.id === activeDomainId;
          return (
            <motion.circle
              key={`dot-${dom.id}`}
              cx={pt.x}
              cy={pt.y}
              r={isFocused ? 5 : 3.2}
              animate={{ cx: pt.x, cy: pt.y, r: isFocused ? 5 : 3.2 }}
              transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
              fill="var(--accent-primary)"
              stroke="var(--bg-canvas)"
              strokeWidth={1.5}
              className={onSelectDomain ? "cursor-pointer" : undefined}
              onClick={() => onSelectDomain?.(dom.id)}
            />
          );
        })}

        {/* Center anchor */}
        <circle cx={cx} cy={cy} r={2.5} fill="var(--ink-muted)" fillOpacity={0.5} />

        {/* Circumference labels */}
        {size === "full" &&
          activeList.map((dom, idx) => {
            const pos = labelPositions[idx];
            const isFocused = dom.id === activeDomainId;
            return (
              <text
                key={`lbl-${dom.id}`}
                x={pos.x}
                y={pos.y + 4}
                textAnchor={pos.anchor}
                fontSize={12}
                fontWeight={isFocused ? 600 : 400}
                fill={isFocused ? "var(--accent-primary)" : "var(--ink-secondary)"}
                className={onSelectDomain ? "cursor-pointer transition-opacity hover:opacity-80" : undefined}
                onClick={() => onSelectDomain?.(dom.id)}
              >
                {getDomainShortLabel(dom, dict)}
              </text>
            );
          })}
      </svg>
    </div>
  );
}
