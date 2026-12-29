"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useLocale } from "@/lib/i18n/useLocale";
import { getDomainDisplayLabel } from "@/lib/i18n";
import { useAuditStore } from "@/lib/state/useAuditStore";
import { WheelOfLife } from "@/components/wheel/WheelOfLife";
import { CurrencyPicker } from "@/components/chrome/CurrencyPicker";
import { formatCurrencySymbol } from "@/lib/currencies";

interface Act3TargetProjectionProps {
  onNext: () => void;
  onBack: () => void;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function Act3TargetProjection({ onNext, onBack }: Act3TargetProjectionProps) {
  const { dict } = useLocale();
  const { audit, activeDomains, updateDomain, setCurrency } = useAuditStore();
  const [index, setIndex] = useState(0);

  const safeIndex = Math.min(index, Math.max(0, activeDomains.length - 1));
  const domain = activeDomains[safeIndex];
  const nextYear = audit.auditYear + 1;

  if (!domain) return null;

  const displayLabel = getDomainDisplayLabel(domain, dict);
  const delta = domain.targetScore - domain.currentScore;
  const currencySym = formatCurrencySymbol(audit.currency);

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-8 py-6 sm:py-10">
      <div className="lg:hidden mb-6 flex flex-col items-center">
        <WheelOfLife domains={activeDomains} activeDomainId={domain.id} showTarget size="compact" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        <div className="lg:col-span-7 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-num text-xs" style={{ color: "var(--accent-secondary)" }}>
              {String(safeIndex + 1).padStart(2, "0")} / {String(activeDomains.length).padStart(2, "0")} ·{" "}
              {dict.act3.stepLabel} {nextYear}
            </span>
            <span className="font-num text-xs" style={{ color: "var(--ink-muted)" }}>
              {dict.act3.currentBadge} {domain.currentScore}/10 → {dict.act3.targetBadge} {nextYear} :{" "}
              <strong style={{ color: "var(--accent-secondary)" }}>
                {domain.targetScore}/10 ({delta >= 0 ? `+${delta}` : delta})
              </strong>
            </span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={domain.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.32, ease: EASE }}
              className="space-y-6"
            >
              <div className="space-y-2">
                <h2 className="font-editorial text-4xl sm:text-5xl font-medium leading-[1.08]">
                  {displayLabel}
                </h2>
                <p className="text-sm" style={{ color: "var(--ink-secondary)" }}>
                  {dict.act3.lead}
                </p>
              </div>

              {domain.id === "finances" && (
                <div className="flex flex-wrap items-center justify-between gap-3 editorial-surface rounded-2xl px-4 py-3">
                  <span className="text-xs font-medium" style={{ color: "var(--ink-secondary)" }}>
                    {dict.act1.currencyLabel}
                  </span>
                  <CurrencyPicker value={audit.currency} onChange={setCurrency} />
                </div>
              )}

              <div className="space-y-3">
                <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
                  {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => {
                    const isTarget = n === domain.targetScore;
                    const isCurrent = n === domain.currentScore;
                    return (
                      <button
                        key={n}
                        type="button"
                        onClick={() => updateDomain(domain.id, { targetScore: n })}
                        className="relative h-10 rounded-xl font-num text-xs font-medium cursor-pointer transition-all"
                        style={{
                          backgroundColor: isTarget ? "var(--accent-secondary)" : "var(--bg-surface)",
                          color: isTarget ? "var(--accent-secondary-fg)" : "var(--ink-primary)",
                          border: isCurrent
                            ? "1.5px solid var(--accent-primary)"
                            : "1px solid var(--border-hairline)",
                        }}
                      >
                        {n}
                      </button>
                    );
                  })}
                </div>

                <input
                  type="range"
                  min={1}
                  max={10}
                  step={1}
                  value={domain.targetScore}
                  onChange={(e) => updateDomain(domain.id, { targetScore: Number(e.target.value) })}
                  aria-label={`${dict.act3.targetBadge} ${nextYear}`}
                  className="audit-range range-target"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor={`criteria-${domain.id}`}
                  className="text-xs font-medium block"
                  style={{ color: "var(--ink-secondary)" }}
                >
                  {dict.act3.criteriaPrompt} ({domain.targetScore}/10)
                </label>
                <textarea
                  id={`criteria-${domain.id}`}
                  rows={4}
                  maxLength={1500}
                  value={domain.targetCriteria}
                  onChange={(e) => updateDomain(domain.id, { targetCriteria: e.target.value })}
                  placeholder={
                    domain.id === "finances"
                      ? `${dict.act3.financesPlaceholderHint} ${currencySym} (${audit.currency})…`
                      : dict.act3.criteriaPlaceholder
                  }
                  className="editorial-input w-full rounded-2xl p-4 text-sm leading-relaxed resize-y"
                />
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                if (safeIndex === 0) onBack();
                else setIndex(safeIndex - 1);
              }}
              className="editorial-surface h-11 px-5 rounded-xl text-xs font-medium inline-flex items-center gap-2 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{dict.chrome.previous}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (safeIndex + 1 < activeDomains.length) setIndex(safeIndex + 1);
                else onNext();
              }}
              className="h-11 px-6 rounded-xl text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              style={{ backgroundColor: "var(--accent-secondary)", color: "var(--accent-secondary-fg)" }}
            >
              <span>{dict.chrome.next}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="hidden lg:flex lg:col-span-5 flex-col items-center space-y-4">
          <WheelOfLife
            domains={activeDomains}
            activeDomainId={domain.id}
            showTarget
            previousOverlay={audit.previousYearOverlay}
            onSelectDomain={(id) => {
              const found = activeDomains.findIndex((d) => d.id === id);
              if (found >= 0) setIndex(found);
            }}
          />
          <div className="flex items-center gap-4 font-num text-[11px]" style={{ color: "var(--ink-muted)" }}>
            <span style={{ color: "var(--accent-primary)" }}>
              ■ {dict.act3.legendPresent} {audit.auditYear}
            </span>
            <span style={{ color: "var(--accent-secondary)" }}>
              ┄ {dict.act3.legendTarget} {nextYear}
            </span>
            {audit.previousYearOverlay && (
              <span>
                ⋯ {dict.act3.legendArchive} {audit.previousYearOverlay.year}
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
