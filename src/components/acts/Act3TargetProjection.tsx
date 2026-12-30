"use client";

import React, { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useLocale } from "@/lib/i18n/useLocale";
import { getDomainDisplayLabel, getDomainShortLabel } from "@/lib/i18n";
import { useAuditStore } from "@/lib/state/useAuditStore";
import { MAX_PRIORITIES } from "@/lib/defaults";
import { WheelOfLife } from "@/components/wheel/WheelOfLife";
import { CurrencyPicker } from "@/components/chrome/CurrencyPicker";
import { formatCurrencySymbol } from "@/lib/currencies";

interface Act3TargetProjectionProps {
  onNext: () => void;
  onBack: () => void;
}

/**
 * Unified "Cap" screen: Target score + Concrete criteria + Priority toggle (max 4) + Action plan
 * Replaces the former 10-screen split between Act 3 and Act 4.
 */
export function Act3TargetProjection({ onNext, onBack }: Act3TargetProjectionProps) {
  const { dict } = useLocale();
  const {
    audit,
    activeDomains,
    updateDomain,
    setCurrency,
    togglePriority,
    updatePriorityPlan,
    setMantraNextYear,
  } = useAuditStore();
  const [index, setIndex] = useState(0);
  const [capNotice, setCapNotice] = useState(false);

  const safeIndex = Math.min(index, Math.max(0, activeDomains.length - 1));
  const domain = activeDomains[safeIndex];
  const nextYear = audit.auditYear + 1;

  if (!domain) return null;

  const displayLabel = getDomainDisplayLabel(domain, dict);
  const nextDomain = safeIndex + 1 < activeDomains.length ? activeDomains[safeIndex + 1] : null;
  const currencySym = formatCurrencySymbol(audit.currency);
  const priorityPlan = audit.priorities.find((p) => p.domainId === domain.id) ?? null;
  const isPriority = Boolean(priorityPlan);

  const delta =
    domain.currentScore !== null && domain.targetScore !== null
      ? domain.targetScore - domain.currentScore
      : null;

  const handleTogglePriority = () => {
    const res = togglePriority(domain.id);
    if (!res.accepted && res.reason === "MAX_PRIORITIES") {
      setCapNotice(true);
    } else {
      setCapNotice(false);
    }
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-8 py-6 sm:py-10 space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Dual Organic Wheel (Present warm bark + Target sage outer growth ring) */}
        <div className="lg:col-span-6 flex flex-col items-center space-y-3">
          <WheelOfLife
            domains={activeDomains}
            activeDomainId={domain.id}
            showTarget
            previousOverlay={audit.previousYearOverlay}
            size="full"
            onSelectDomain={(id) => {
              const found = activeDomains.findIndex((d) => d.id === id);
              if (found >= 0) {
                setIndex(found);
                setCapNotice(false);
              }
            }}
            onChangeActiveScore={(score) => updateDomain(domain.id, { targetScore: score })}
          />
          <div className="flex flex-wrap justify-center gap-4 text-xs" style={{ color: "var(--ink-muted)" }}>
            <span style={{ color: "var(--accent-primary)" }}>
              ■ {dict.act3.legendPresent} {audit.auditYear}
            </span>
            <span style={{ color: "var(--accent-secondary)" }}>
              ■ {dict.act3.legendTarget} {nextYear}
            </span>
            {audit.previousYearOverlay && (
              <span>⋯ {audit.previousYearOverlay.year}</span>
            )}
          </div>
        </div>

        {/* Right Unified Cap + Priority Panel */}
        <div className="lg:col-span-6 space-y-6">
          <div className="flex items-start justify-between gap-4 border-b pb-4" style={{ borderColor: "var(--border-hairline)" }}>
            <div className="space-y-1">
              <p className="text-xs font-medium" style={{ color: "var(--ink-muted)" }}>
                {nextYear} · {dict.act4.title}
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-medium leading-tight">
                {displayLabel}
              </h2>
            </div>

            <div className="text-right shrink-0">
              <div className="font-editorial text-3xl sm:text-4xl font-medium leading-none flex items-baseline gap-1.5 justify-end">
                <span style={{ color: "var(--accent-primary)" }}>
                  {domain.currentScore !== null ? domain.currentScore : "–"}
                </span>
                <span className="text-lg" style={{ color: "var(--ink-muted)" }}>→</span>
                <span style={{ color: "var(--accent-secondary)" }}>
                  {domain.targetScore !== null ? domain.targetScore : "–"}
                </span>
              </div>
              {delta !== null && (
                <div className="font-num text-xs mt-1" style={{ color: "var(--accent-secondary)" }}>
                  {delta >= 0 ? `+${delta}` : delta} en {nextYear}
                </div>
              )}
            </div>
          </div>

          {domain.id === "finances" && (
            <div
              className="flex flex-wrap items-center justify-between gap-3 py-2.5 border-b"
              style={{ borderColor: "var(--border-hairline)" }}
            >
              <span className="text-sm" style={{ color: "var(--ink-secondary)" }}>
                {dict.act1.currencyLabel}
              </span>
              <CurrencyPicker value={audit.currency} onChange={setCurrency} />
            </div>
          )}

          {/* Single 1–10 Target Score Selector */}
          <div className="space-y-2">
            <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
              {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => {
                const isTarget = n === domain.targetScore;
                const isCurrent = n === domain.currentScore;
                return (
                  <button
                    key={n}
                    type="button"
                    aria-pressed={isTarget}
                    onClick={() => updateDomain(domain.id, { targetScore: n })}
                    className="min-h-[44px] rounded-lg font-num text-sm font-medium cursor-pointer transition-colors"
                    style={{
                      backgroundColor: isTarget ? "var(--accent-secondary)" : "var(--bg-surface)",
                      color: isTarget ? "var(--accent-secondary-fg)" : "var(--ink-primary)",
                      border: isCurrent
                        ? "2px solid var(--accent-primary)"
                        : "1px solid var(--border-hairline)",
                    }}
                  >
                    {n}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center justify-between text-xs min-h-[24px]">
              <span style={{ color: "var(--ink-muted)" }}>{dict.act3.lead}</span>
              {domain.targetScore !== null && (
                <button
                  type="button"
                  onClick={() => updateDomain(domain.id, { targetScore: null })}
                  className="underline underline-offset-4 cursor-pointer shrink-0 ml-2"
                  style={{ color: "var(--ink-muted)" }}
                >
                  {dict.act1.clearScore}
                </button>
              )}
            </div>
          </div>

          {/* Concrete Target Criteria */}
          <div className="space-y-1.5">
            <label
              htmlFor={`criteria-${domain.id}`}
              className="text-sm font-medium block"
              style={{ color: "var(--ink-secondary)" }}
            >
              {dict.act3.criteriaPrompt}
            </label>
            <textarea
              id={`criteria-${domain.id}`}
              rows={2}
              maxLength={1500}
              value={domain.targetCriteria}
              onChange={(e) => updateDomain(domain.id, { targetCriteria: e.target.value })}
              placeholder={
                domain.id === "finances"
                  ? `${dict.act3.financesPlaceholderHint} ${currencySym} (${audit.currency})…`
                  : dict.act3.criteriaPlaceholder
              }
              className="editorial-input w-full rounded-lg p-3.5 text-sm leading-relaxed resize-y"
            />
          </div>

          {/* Inline Priority Toggle (max 4) — fuses former Act 4 right here! */}
          <div className="space-y-4">
            <button
              type="button"
              role="switch"
              aria-checked={isPriority}
              onClick={handleTogglePriority}
              className="w-full min-h-[48px] px-4 rounded-lg border flex items-center justify-between gap-3 cursor-pointer transition-colors"
              style={{
                borderColor: isPriority ? "var(--accent-secondary)" : "var(--border-strong)",
                backgroundColor: isPriority ? "var(--bg-surface)" : "transparent",
              }}
            >
              <span className="flex items-center gap-3 text-sm font-medium">
                <span
                  aria-hidden="true"
                  className="w-9 h-5 rounded-full relative inline-flex items-center px-0.5 transition-colors"
                  style={{
                    backgroundColor: isPriority ? "var(--accent-secondary)" : "var(--border-strong)",
                  }}
                >
                  <span
                    className="w-4 h-4 rounded-full transition-transform"
                    style={{
                      backgroundColor: "var(--bg-canvas)",
                      transform: isPriority ? "translateX(16px)" : "translateX(0px)",
                    }}
                  />
                </span>
                <span>
                  {dict.act4.priorityBadge} {nextYear}
                </span>
              </span>
              <span className="font-num text-xs" style={{ color: "var(--ink-muted)" }}>
                {audit.priorities.length} / {MAX_PRIORITIES}
              </span>
            </button>

            {capNotice && (
              <p role="status" className="text-sm" style={{ color: "var(--accent-primary)" }}>
                {dict.act4.capReached}
              </p>
            )}

            {priorityPlan && (
              <div
                className="grid grid-cols-1 sm:grid-cols-2 gap-4 pl-4 border-l-2"
                style={{ borderColor: "var(--accent-secondary)" }}
              >
                <div className="space-y-1">
                  <label className="text-xs font-medium block" style={{ color: "var(--ink-secondary)" }}>
                    {dict.act4.intentionLabel}
                  </label>
                  <input
                    type="text"
                    maxLength={240}
                    value={priorityPlan.intention}
                    onChange={(e) => updatePriorityPlan(domain.id, { intention: e.target.value })}
                    placeholder={dict.act4.intentionPlaceholder}
                    className="editorial-input w-full min-h-[44px] rounded-lg px-3 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium block" style={{ color: "var(--ink-secondary)" }}>
                    {dict.act4.microStepLabel}
                  </label>
                  <input
                    type="text"
                    maxLength={240}
                    value={priorityPlan.firstMicroStep}
                    onChange={(e) => updatePriorityPlan(domain.id, { firstMicroStep: e.target.value })}
                    placeholder={dict.act4.microStepPlaceholder}
                    className="editorial-input w-full min-h-[44px] rounded-lg px-3 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium block" style={{ color: "var(--ink-secondary)" }}>
                    {dict.act4.obstacleIfLabel}
                  </label>
                  <input
                    type="text"
                    maxLength={240}
                    value={priorityPlan.obstacleIf}
                    onChange={(e) => updatePriorityPlan(domain.id, { obstacleIf: e.target.value })}
                    placeholder={dict.act4.obstacleIfPlaceholder}
                    className="editorial-input w-full min-h-[44px] rounded-lg px-3 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium block" style={{ color: "var(--ink-secondary)" }}>
                    {dict.act4.planThenLabel}
                  </label>
                  <input
                    type="text"
                    maxLength={240}
                    value={priorityPlan.planThen}
                    onChange={(e) => updatePriorityPlan(domain.id, { planThen: e.target.value })}
                    placeholder={dict.act4.planThenPlaceholder}
                    className="editorial-input w-full min-h-[44px] rounded-lg px-3 text-sm"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Domain stepping & Report navigation */}
          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                if (safeIndex === 0) onBack();
                else setIndex(safeIndex - 1);
              }}
              className="min-h-[44px] px-3 inline-flex items-center gap-2 text-sm cursor-pointer hover:underline"
              style={{ color: "var(--ink-secondary)" }}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{dict.chrome.previous}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (nextDomain) {
                  setIndex(safeIndex + 1);
                  setCapNotice(false);
                } else {
                  onNext();
                }
              }}
              className="min-h-[44px] px-5 rounded-lg text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              style={{ backgroundColor: "var(--accent-secondary)", color: "var(--accent-secondary-fg)" }}
            >
              <span>
                {nextDomain
                  ? `${dict.chrome.next} : ${getDomainShortLabel(nextDomain, dict)}`
                  : dict.act4.finishCta}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Guiding Mantra for next year */}
      <div
        className="border-t pt-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4"
        style={{ borderColor: "var(--border-hairline)" }}
      >
        <div className="flex-1 max-w-xl space-y-1">
          <label htmlFor="mantra-next-year" className="text-sm font-medium block" style={{ color: "var(--ink-secondary)" }}>
            {dict.act4.mantraLabel} ({nextYear})
          </label>
          <input
            id="mantra-next-year"
            type="text"
            maxLength={160}
            value={audit.mantraNextYear}
            onChange={(e) => setMantraNextYear(e.target.value)}
            placeholder={dict.act4.mantraPlaceholder}
            className="ledger-input w-full py-2 font-editorial italic text-2xl"
          />
        </div>
        <button
          type="button"
          onClick={onNext}
          className="min-h-[44px] px-5 rounded-lg border text-sm font-medium inline-flex items-center gap-2 cursor-pointer self-start sm:self-end"
          style={{ borderColor: "var(--border-strong)", color: "var(--ink-primary)" }}
        >
          <span>{dict.act4.finishCta}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
}
