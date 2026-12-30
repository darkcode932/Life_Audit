"use client";

import React, { useState } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { useLocale } from "@/lib/i18n/useLocale";
import { getDomainDisplayLabel } from "@/lib/i18n";
import { useAuditStore } from "@/lib/state/useAuditStore";
import { MAX_PRIORITIES } from "@/lib/defaults";

interface Act4SeasonsPrioritiesProps {
  onNext: () => void;
  onBack: () => void;
}

export function Act4SeasonsPriorities({ onNext, onBack }: Act4SeasonsPrioritiesProps) {
  const { dict } = useLocale();
  const { audit, activeDomains, togglePriority, updatePriorityPlan, setMantraNextYear } = useAuditStore();
  const [capNotice, setCapNotice] = useState(false);

  const nextYear = audit.auditYear + 1;
  const selectedIds = new Set(audit.priorities.map((p) => p.domainId));

  const handleToggle = (domainId: string) => {
    const res = togglePriority(domainId);
    if (!res.accepted && res.reason === "MAX_PRIORITIES") {
      setCapNotice(true);
    } else {
      setCapNotice(false);
    }
  };

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-8">
      <div className="max-w-2xl space-y-2.5">
        <p className="font-num text-xs" style={{ color: "var(--accent-primary)" }}>
          {dict.act4.stepLabel} · {nextYear}
        </p>
        <h2 className="font-editorial text-4xl sm:text-5xl font-medium leading-[1.08]">
          {dict.act4.title}
        </h2>
        <p className="font-editorial italic text-lg leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
          « {dict.act4.quote} »
        </p>
      </div>

      {/* Priority Picker Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-num" style={{ color: "var(--ink-muted)" }}>
            {audit.priorities.length} / {MAX_PRIORITIES} {dict.act4.selectedCount}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {activeDomains.map((dom) => {
            const isSelected = selectedIds.has(dom.id);
            const delta =
              dom.currentScore !== null && dom.targetScore !== null
                ? dom.targetScore - dom.currentScore
                : null;
            return (
              <button
                key={dom.id}
                type="button"
                onClick={() => handleToggle(dom.id)}
                className="editorial-card rounded-2xl p-4 text-left space-y-2 cursor-pointer transition-all hover:translate-y-[-1px]"
                style={{
                  borderColor: isSelected ? "var(--accent-primary)" : "var(--border-hairline)",
                  backgroundColor: isSelected ? "var(--bg-surface)" : "var(--bg-elevated)",
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="font-num text-[11px] font-medium"
                    style={{ color: isSelected ? "var(--accent-primary)" : "var(--ink-muted)" }}
                  >
                    {dom.currentScore ?? "—"} → {dom.targetScore ?? "—"}
                    {delta !== null ? ` (${delta >= 0 ? `+${delta}` : delta})` : ""}
                  </span>
                  <span
                    className="text-[10px] px-2 py-0.5 rounded-full inline-flex items-center gap-1"
                    style={{
                      backgroundColor: isSelected ? "var(--accent-primary)" : "var(--bg-surface)",
                      color: isSelected ? "var(--accent-primary-fg)" : "var(--ink-muted)",
                    }}
                  >
                    {isSelected && <Check className="w-2.5 h-2.5" />}
                    <span>{isSelected ? dict.act4.priorityBadge : dict.act4.maintainBadge}</span>
                  </span>
                </div>
                <div className="font-editorial text-xl font-semibold leading-snug">
                  {getDomainDisplayLabel(dom, dict)}
                </div>
              </button>
            );
          })}
        </div>

        {capNotice && (
          <p
            className="text-xs rounded-xl px-4 py-2.5 editorial-surface"
            style={{ color: "var(--accent-primary)", borderColor: "var(--accent-primary)" }}
          >
            {dict.act4.capReached}
          </p>
        )}
      </div>

      {/* Actionable WOOP Intention Cards for Selected Priorities */}
      {audit.priorities.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {audit.priorities.map((plan) => {
            const dom = activeDomains.find((d) => d.id === plan.domainId);
            if (!dom) return null;
            return (
              <div
                key={plan.domainId}
                className="editorial-card rounded-2xl p-5 sm:p-6 space-y-4"
                style={{ borderColor: "var(--border-strong)" }}
              >
                <div className="flex items-baseline justify-between gap-2 border-b pb-3" style={{ borderColor: "var(--border-hairline)" }}>
                  <h3 className="font-editorial text-2xl font-semibold">
                    {getDomainDisplayLabel(dom, dict)}
                  </h3>
                  <span className="font-num text-xs" style={{ color: "var(--accent-primary)" }}>
                    {dom.currentScore}/10 → {dom.targetScore}/10
                  </span>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium block" style={{ color: "var(--ink-secondary)" }}>
                    {dict.act4.intentionLabel}
                  </label>
                  <input
                    type="text"
                    maxLength={240}
                    value={plan.intention}
                    onChange={(e) => updatePriorityPlan(plan.domainId, { intention: e.target.value })}
                    placeholder={dict.act4.intentionPlaceholder}
                    className="editorial-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium block" style={{ color: "var(--accent-secondary)" }}>
                    {dict.act4.microStepLabel}
                  </label>
                  <input
                    type="text"
                    maxLength={240}
                    value={plan.firstMicroStep}
                    onChange={(e) => updatePriorityPlan(plan.domainId, { firstMicroStep: e.target.value })}
                    placeholder={dict.act4.microStepPlaceholder}
                    className="editorial-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="space-y-1">
                    <label className="text-[11px] font-medium block" style={{ color: "var(--ink-muted)" }}>
                      {dict.act4.obstacleIfLabel}
                    </label>
                    <input
                      type="text"
                      maxLength={240}
                      value={plan.obstacleIf}
                      onChange={(e) => updatePriorityPlan(plan.domainId, { obstacleIf: e.target.value })}
                      placeholder={dict.act4.obstacleIfPlaceholder}
                      className="editorial-input w-full rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-medium block" style={{ color: "var(--ink-muted)" }}>
                      {dict.act4.planThenLabel}
                    </label>
                    <input
                      type="text"
                      maxLength={240}
                      value={plan.planThen}
                      onChange={(e) => updatePriorityPlan(plan.domainId, { planThen: e.target.value })}
                      placeholder={dict.act4.planThenPlaceholder}
                      className="editorial-input w-full rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Mantra for Year N+1 */}
      <div className="editorial-surface rounded-2xl p-5 sm:p-6 space-y-2.5">
        <label htmlFor="mantra-input" className="text-xs font-medium block" style={{ color: "var(--ink-secondary)" }}>
          {dict.act4.mantraLabel} ({nextYear})
        </label>
        <input
          id="mantra-input"
          type="text"
          maxLength={160}
          value={audit.mantraNextYear}
          onChange={(e) => setMantraNextYear(e.target.value)}
          placeholder={dict.act4.mantraPlaceholder}
          className="editorial-input w-full rounded-xl px-4 py-3 font-editorial italic text-2xl"
        />
      </div>

      <div className="flex items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={onBack}
          className="editorial-surface h-11 px-5 rounded-xl text-xs font-medium inline-flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{dict.chrome.previous}</span>
        </button>
        <button
          type="button"
          onClick={onNext}
          className="h-11 px-6 rounded-xl text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
          style={{ backgroundColor: "var(--accent-primary)", color: "var(--accent-primary-fg)" }}
        >
          <span>{dict.act4.finishCta}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
}
