"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, SlidersHorizontal } from "lucide-react";
import { useLocale } from "@/lib/i18n/useLocale";
import { getDomainDisplayLabel, getMoodLabel, isDefaultDomainId } from "@/lib/i18n";
import { useAuditStore } from "@/lib/state/useAuditStore";
import { WheelOfLife } from "@/components/wheel/WheelOfLife";
import { DomainCustomizerModal } from "@/components/chrome/DomainCustomizerModal";
import { CurrencyPicker } from "@/components/chrome/CurrencyPicker";

interface Act1PresentWheelProps {
  onNext: () => void;
  onBack: () => void;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function Act1PresentWheel({ onNext, onBack }: Act1PresentWheelProps) {
  const { dict } = useLocale();
  const { audit, activeDomains, updateDomain, setCurrency } = useAuditStore();
  const [index, setIndex] = useState(0);
  const [showOverview, setShowOverview] = useState(false);
  const [customizerOpen, setCustomizerOpen] = useState(false);

  const safeIndex = Math.min(index, Math.max(0, activeDomains.length - 1));
  const domain = activeDomains[safeIndex];
  const average =
    activeDomains.length > 0
      ? (activeDomains.reduce((acc, d) => acc + d.currentScore, 0) / activeDomains.length).toFixed(1)
      : "0.0";

  const sortedByScore = [...activeDomains].sort((a, b) => b.currentScore - a.currentScore);
  const strongest = sortedByScore[0];
  const needsCare = sortedByScore[sortedByScore.length - 1];

  if (!domain) return null;

  const domainMeta = isDefaultDomainId(domain.id) ? dict.domains[domain.id] : null;
  const displayLabel = getDomainDisplayLabel(domain, dict);

  if (showOverview) {
    return (
      <section className="max-w-5xl mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <p className="font-num text-xs" style={{ color: "var(--accent-primary)" }}>
            {dict.act1.stepLabel} · {audit.auditYear}
          </p>
          <h2 className="font-editorial text-4xl sm:text-5xl font-medium">
            {dict.act1.overviewTitle}
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
            {dict.act1.overviewLead}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6">
            <WheelOfLife
              domains={activeDomains}
              previousOverlay={audit.previousYearOverlay}
              onSelectDomain={(id) => {
                const idx = activeDomains.findIndex((d) => d.id === id);
                if (idx >= 0) {
                  setIndex(idx);
                  setShowOverview(false);
                }
              }}
            />
          </div>

          <div className="lg:col-span-6 space-y-4">
            <div className="editorial-card rounded-2xl p-5 flex items-center justify-between">
              <span className="text-sm" style={{ color: "var(--ink-secondary)" }}>
                {dict.act1.averageLabel}
              </span>
              <span className="font-num text-2xl font-semibold" style={{ color: "var(--accent-primary)" }}>
                {average} / 10
              </span>
            </div>

            {strongest && (
              <div className="editorial-card rounded-2xl p-5 space-y-1">
                <div className="text-xs" style={{ color: "var(--accent-secondary)" }}>
                  {dict.act1.strongestLabel}
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-editorial text-2xl font-medium">
                    {getDomainDisplayLabel(strongest, dict)}
                  </span>
                  <span className="font-num text-sm font-semibold">{strongest.currentScore}/10</span>
                </div>
              </div>
            )}

            {needsCare && (
              <div className="editorial-card rounded-2xl p-5 space-y-1">
                <div className="text-xs" style={{ color: "var(--accent-primary)" }}>
                  {dict.act1.attentionLabel}
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-editorial text-2xl font-medium">
                    {getDomainDisplayLabel(needsCare, dict)}
                  </span>
                  <span className="font-num text-sm font-semibold">{needsCare.currentScore}/10</span>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowOverview(false)}
                className="editorial-surface h-11 px-5 rounded-xl text-xs font-medium inline-flex items-center gap-2 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{dict.act1.editDomainsBtn}</span>
              </button>
              <button
                type="button"
                onClick={onNext}
                className="flex-1 h-11 px-6 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                style={{ backgroundColor: "var(--accent-primary)", color: "var(--accent-primary-fg)" }}
              >
                <span>{dict.act1.goEnergyBtn}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-8 py-6 sm:py-10">
      {/* Compact mobile wheel preview */}
      <div className="lg:hidden mb-6 flex flex-col items-center">
        <WheelOfLife domains={activeDomains} activeDomainId={domain.id} size="compact" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left Focus Introspection Column */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-num text-xs" style={{ color: "var(--accent-primary)" }}>
              {String(safeIndex + 1).padStart(2, "0")} / {String(activeDomains.length).padStart(2, "0")} ·{" "}
              {dict.act1.stepLabel}
            </span>
            <button
              type="button"
              onClick={() => setCustomizerOpen(true)}
              className="text-xs inline-flex items-center gap-1.5 cursor-pointer hover:underline"
              style={{ color: "var(--ink-muted)" }}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{dict.act1.customizeTrigger}</span>
            </button>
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
                {domainMeta && (
                  <p className="text-sm" style={{ color: "var(--ink-secondary)" }}>
                    {domainMeta.subtitle}
                  </p>
                )}
              </div>

              {domainMeta && (
                <ul
                  className="editorial-surface rounded-2xl p-4 sm:p-5 space-y-2 text-xs sm:text-sm leading-relaxed"
                  style={{ color: "var(--ink-secondary)" }}
                >
                  {domainMeta.prompts.map((prompt) => (
                    <li key={prompt} className="flex gap-2.5">
                      <span style={{ color: "var(--accent-primary)" }}>—</span>
                      <span>{prompt}</span>
                    </li>
                  ))}
                </ul>
              )}

              {/* World Currency Picker inside Finances */}
              {domain.id === "finances" && (
                <div className="flex flex-wrap items-center justify-between gap-3 editorial-surface rounded-2xl px-4 py-3">
                  <span className="text-xs font-medium" style={{ color: "var(--ink-secondary)" }}>
                    {dict.act1.currencyLabel}
                  </span>
                  <CurrencyPicker value={audit.currency} onChange={setCurrency} />
                </div>
              )}

              {/* Tactile 1-10 Score Selector */}
              <div className="space-y-3">
                <div className="flex items-baseline justify-between gap-2">
                  <label className="text-xs font-medium" style={{ color: "var(--ink-secondary)" }}>
                    {dict.act1.scorePrompt}
                  </label>
                  <span className="font-num text-sm font-semibold" style={{ color: "var(--accent-primary)" }}>
                    {domain.currentScore} / 10
                  </span>
                </div>

                <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
                  {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => {
                    const active = n === domain.currentScore;
                    return (
                      <button
                        key={n}
                        type="button"
                        onClick={() => updateDomain(domain.id, { currentScore: n })}
                        className="h-10 rounded-xl font-num text-xs font-medium cursor-pointer transition-all"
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

                <input
                  type="range"
                  min={1}
                  max={10}
                  step={1}
                  value={domain.currentScore}
                  onChange={(e) => updateDomain(domain.id, { currentScore: Number(e.target.value) })}
                  aria-label={dict.act1.currentScoreLabel}
                  className="audit-range"
                />

                <p className="text-xs" style={{ color: "var(--ink-secondary)" }}>
                  {getMoodLabel(domain.currentScore, dict)}
                </p>
              </div>

              {/* Free reflection journal */}
              <div className="space-y-1.5">
                <label
                  htmlFor={`note-${domain.id}`}
                  className="text-xs font-medium block"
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
                  className="editorial-input w-full rounded-2xl p-4 text-sm leading-relaxed resize-y"
                />
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Navigation Controls */}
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
                else setShowOverview(true);
              }}
              className="h-11 px-6 rounded-xl text-sm font-semibold inline-flex items-center gap-2 cursor-pointer transition-opacity hover:opacity-92"
              style={{ backgroundColor: "var(--accent-primary)", color: "var(--accent-primary-fg)" }}
            >
              <span>{dict.chrome.next}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right Live Breathing SVG Wheel (Desktop) */}
        <div className="hidden lg:flex lg:col-span-5 flex-col items-center space-y-4">
          <WheelOfLife
            domains={activeDomains}
            activeDomainId={domain.id}
            previousOverlay={audit.previousYearOverlay}
            onSelectDomain={(id) => {
              const found = activeDomains.findIndex((d) => d.id === id);
              if (found >= 0) setIndex(found);
            }}
          />
          <p className="font-num text-xs" style={{ color: "var(--ink-muted)" }}>
            {dict.act1.averageLabel} : {average} / 10
          </p>
        </div>
      </div>

      <DomainCustomizerModal open={customizerOpen} onClose={() => setCustomizerOpen(false)} />
    </section>
  );
}
