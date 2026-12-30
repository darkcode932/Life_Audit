"use client";

import React, { useState } from "react";
import { ArrowRight, Minus, Plus, SlidersHorizontal } from "lucide-react";
import { useLocale } from "@/lib/i18n/useLocale";
import { getDomainDisplayLabel, getDomainShortLabel, getMoodLabel, isDefaultDomainId } from "@/lib/i18n";
import { useAuditStore } from "@/lib/state/useAuditStore";
import { MAX_AUDIT_YEAR, MIN_AUDIT_YEAR } from "@/lib/defaults";
import { WheelOfLife } from "@/components/wheel/WheelOfLife";
import { DomainCustomizerModal } from "@/components/chrome/DomainCustomizerModal";
import { CurrencyPicker } from "@/components/chrome/CurrencyPicker";

interface Act1PresentWheelProps {
  onNext: () => void;
  onBack: () => void;
}

export function Act1PresentWheel({ onNext }: Act1PresentWheelProps) {
  const { dict } = useLocale();
  const {
    audit,
    activeDomains,
    updateDomain,
    setAuditYear,
    setUserName,
    setCurrency,
  } = useAuditStore();
  const [index, setIndex] = useState(0);
  const [customizerOpen, setCustomizerOpen] = useState(false);

  const safeIndex = Math.min(index, Math.max(0, activeDomains.length - 1));
  const domain = activeDomains[safeIndex];
  if (!domain) return null;

  const ratedDomains = activeDomains.filter(
    (d): d is typeof d & { currentScore: number } => d.currentScore !== null
  );
  const average =
    ratedDomains.length > 0
      ? (ratedDomains.reduce((acc, d) => acc + d.currentScore, 0) / ratedDomains.length).toFixed(1)
      : "—";

  const sortedRated = [...ratedDomains].sort((a, b) => b.currentScore - a.currentScore);
  const strongest = sortedRated[0] ?? null;
  const needsCare = sortedRated.length > 1 ? sortedRated[sortedRated.length - 1] : null;

  const domainMeta = isDefaultDomainId(domain.id) ? dict.domains[domain.id] : null;
  const displayLabel = getDomainDisplayLabel(domain, dict);
  const nextDomain = safeIndex + 1 < activeDomains.length ? activeDomains[safeIndex + 1] : null;

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-8 py-6 sm:py-10 space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Interactive Organic Tree-Ring Wheel — ALWAYS visible with all domain names */}
        <div className="lg:col-span-6 flex flex-col items-center space-y-3">
          {/* Compact mobile year & name bar above wheel */}
          <div className="w-full flex lg:hidden items-center justify-between gap-4 pb-1">
            <div className="flex items-center gap-2">
              <span className="font-editorial text-2xl font-medium">{audit.auditYear}</span>
              <button
                type="button"
                aria-label={dict.chrome.previous}
                disabled={audit.auditYear <= MIN_AUDIT_YEAR}
                onClick={() => setAuditYear(audit.auditYear - 1)}
                className="w-9 h-9 flex items-center justify-center cursor-pointer disabled:opacity-30"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                aria-label={dict.chrome.next}
                disabled={audit.auditYear >= MAX_AUDIT_YEAR}
                onClick={() => setAuditYear(audit.auditYear + 1)}
                className="w-9 h-9 flex items-center justify-center cursor-pointer disabled:opacity-30"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
            <input
              type="text"
              value={audit.userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder={dict.threshold.namePlaceholder}
              aria-label={dict.threshold.nameLabel}
              maxLength={60}
              className="ledger-input w-32 text-right text-sm py-1"
            />
          </div>

          <WheelOfLife
            domains={activeDomains}
            activeDomainId={domain.id}
            previousOverlay={audit.previousYearOverlay}
            size="full"
            onSelectDomain={(id) => {
              const found = activeDomains.findIndex((d) => d.id === id);
              if (found >= 0) setIndex(found);
            }}
            onChangeActiveScore={(score) => updateDomain(domain.id, { currentScore: score })}
          />

          <p className="text-xs text-center" style={{ color: "var(--ink-muted)" }}>
            {dict.act1.dragHint}
          </p>
        </div>

        {/* Right Focus Panel — Clean Editorial Ledger, zero nested cards */}
        <div className="lg:col-span-6 space-y-6">
          {/* Desktop Year & Name row */}
          <div
            className="hidden lg:flex items-end justify-between gap-6 pb-4 border-b"
            style={{ borderColor: "var(--border-hairline)" }}
          >
            <div className="flex items-center gap-3">
              <span className="font-editorial text-4xl font-medium leading-none">{audit.auditYear}</span>
              <button
                type="button"
                aria-label={dict.chrome.previous}
                disabled={audit.auditYear <= MIN_AUDIT_YEAR}
                onClick={() => setAuditYear(audit.auditYear - 1)}
                className="w-11 h-11 flex items-center justify-center cursor-pointer disabled:opacity-30"
              >
                <Minus className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label={dict.chrome.next}
                disabled={audit.auditYear >= MAX_AUDIT_YEAR}
                onClick={() => setAuditYear(audit.auditYear + 1)}
                className="w-11 h-11 flex items-center justify-center cursor-pointer disabled:opacity-30"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <input
              type="text"
              value={audit.userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder={dict.threshold.nameLabel}
              aria-label={dict.threshold.nameLabel}
              maxLength={60}
              className="ledger-input w-44 text-right text-sm py-2"
            />
          </div>

          {/* Domain title + oversized editorial numeral */}
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1.5">
              <h2 className="font-editorial text-3xl sm:text-4xl font-medium leading-tight">
                {displayLabel}
              </h2>
              {domainMeta && (
                <p className="text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                  {domainMeta.prompts[0]}
                </p>
              )}
            </div>
            <div className="text-right shrink-0">
              <div
                className="font-editorial text-5xl font-medium leading-none"
                style={{
                  color: domain.currentScore !== null ? "var(--accent-primary)" : "var(--ink-muted)",
                }}
              >
                {domain.currentScore !== null ? domain.currentScore : "–"}
              </div>
              <div className="text-xs mt-1" style={{ color: "var(--ink-muted)" }}>
                {domain.currentScore !== null ? "/ 10" : dict.act1.unratedLabel}
              </div>
            </div>
          </div>

          {/* World Currency Picker inside Finances */}
          {domain.id === "finances" && (
            <div
              className="flex flex-wrap items-center justify-between gap-3 py-3 border-t border-b"
              style={{ borderColor: "var(--border-hairline)" }}
            >
              <span className="text-sm" style={{ color: "var(--ink-secondary)" }}>
                {dict.act1.currencyLabel}
              </span>
              <CurrencyPicker value={audit.currency} onChange={setCurrency} />
            </div>
          )}

          {/* Single crisp 1–10 tactile selector (no duplicate range slider!) */}
          <div className="space-y-2.5">
            <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
              {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => {
                const active = n === domain.currentScore;
                return (
                  <button
                    key={n}
                    type="button"
                    aria-pressed={active}
                    onClick={() => updateDomain(domain.id, { currentScore: n })}
                    className="min-h-[44px] rounded-lg font-num text-sm font-medium cursor-pointer transition-colors"
                    style={{
                      backgroundColor: active ? "var(--accent-primary)" : "var(--bg-surface)",
                      color: active ? "var(--accent-primary-fg)" : "var(--ink-primary)",
                      border: active ? "1px solid transparent" : "1px solid var(--border-hairline)",
                    }}
                  >
                    {n}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-2 min-h-[28px]">
              <p className="text-sm" style={{ color: "var(--ink-secondary)" }}>
                {domain.currentScore !== null
                  ? getMoodLabel(domain.currentScore, dict)
                  : dict.act1.scorePrompt}
              </p>
              {domain.currentScore !== null && (
                <button
                  type="button"
                  onClick={() => updateDomain(domain.id, { currentScore: null })}
                  className="text-xs underline underline-offset-4 cursor-pointer shrink-0 py-1"
                  style={{ color: "var(--ink-muted)" }}
                >
                  {dict.act1.clearScore}
                </button>
              )}
            </div>
          </div>

          {/* Reflection journal */}
          <div className="space-y-1.5">
            <label
              htmlFor={`note-${domain.id}`}
              className="text-sm font-medium block"
              style={{ color: "var(--ink-secondary)" }}
            >
              {dict.act1.noteLabel}
            </label>
            <textarea
              id={`note-${domain.id}`}
              rows={3}
              maxLength={1500}
              value={domain.presentNote}
              onChange={(e) => updateDomain(domain.id, { presentNote: e.target.value })}
              placeholder={dict.act1.notePlaceholder}
              className="editorial-input w-full rounded-lg p-3.5 text-sm leading-relaxed resize-y"
            />
          </div>

          {/* Clear Next Domain / Continue CTA */}
          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={() => setCustomizerOpen(true)}
              className="min-h-[44px] inline-flex items-center gap-1.5 text-sm cursor-pointer hover:underline"
              style={{ color: "var(--ink-secondary)" }}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>{dict.act1.customizeTrigger}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (nextDomain) setIndex(safeIndex + 1);
                else onNext();
              }}
              className="min-h-[44px] px-5 rounded-lg text-sm font-semibold inline-flex items-center gap-2 cursor-pointer transition-opacity hover:opacity-90"
              style={{ backgroundColor: "var(--accent-primary)", color: "var(--accent-primary-fg)" }}
            >
              <span>
                {nextDomain
                  ? `${dict.chrome.next} : ${getDomainShortLabel(nextDomain, dict)}`
                  : dict.act1.goEnergyBtn}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Live Ledger Summary Strip */}
      <div
        className="border-t pt-4 flex flex-wrap items-center justify-between gap-4 text-sm"
        style={{ borderColor: "var(--border-hairline)", color: "var(--ink-secondary)" }}
      >
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
          {strongest && (
            <span>
              {dict.act1.strongestLabel} :{" "}
              <strong style={{ color: "var(--ink-primary)" }}>
                {getDomainShortLabel(strongest, dict)} ({strongest.currentScore})
              </strong>
            </span>
          )}
          {needsCare && (
            <span>
              {dict.act1.attentionLabel} :{" "}
              <strong style={{ color: "var(--ink-primary)" }}>
                {getDomainShortLabel(needsCare, dict)} ({needsCare.currentScore})
              </strong>
            </span>
          )}
        </div>
        <span className="font-num text-sm">
          {dict.act1.averageLabel} :{" "}
          <strong style={{ color: "var(--ink-primary)" }}>{average}</strong>{" "}
          <span style={{ color: "var(--ink-muted)" }}>
            ({ratedDomains.length}/{activeDomains.length})
          </span>
        </span>
      </div>

      <DomainCustomizerModal open={customizerOpen} onClose={() => setCustomizerOpen(false)} />
    </section>
  );
}
