"use client";

import React, { useState } from "react";
import { ArrowLeft, ArrowRight, Plus, X } from "lucide-react";
import { useLocale } from "@/lib/i18n/useLocale";
import { useAuditStore } from "@/lib/state/useAuditStore";

interface Act2EnergyAuditProps {
  onNext: () => void;
  onBack: () => void;
}

export function Act2EnergyAudit({ onNext, onBack }: Act2EnergyAuditProps) {
  const { dict } = useLocale();
  const { audit, setEnergy, setWordOfPastYear } = useAuditStore();
  const [energizerDraft, setEnergizerDraft] = useState("");
  const [drainerDraft, setDrainerDraft] = useState("");

  const addEnergizer = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = energizerDraft.trim().slice(0, 160);
    if (!clean || audit.energy.energizers.length >= 10) return;
    setEnergy({ energizers: [...audit.energy.energizers, clean] });
    setEnergizerDraft("");
  };

  const addDrainer = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = drainerDraft.trim().slice(0, 160);
    if (!clean || audit.energy.drainers.length >= 10) return;
    setEnergy({ drainers: [...audit.energy.drainers, clean] });
    setDrainerDraft("");
  };

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-8">
      <div className="max-w-2xl space-y-2">
        <p className="font-num text-xs" style={{ color: "var(--accent-primary)" }}>
          {dict.act2.stepLabel} · {audit.auditYear}
        </p>
        <h2 className="font-editorial text-4xl sm:text-5xl font-medium leading-[1.08]">
          {dict.act2.title}
        </h2>
        <p className="text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
          {dict.act2.lead}
        </p>
      </div>

      {/* Energizers vs Drainers */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="editorial-card rounded-2xl p-5 sm:p-6 space-y-4">
          <h3 className="font-editorial text-2xl font-medium" style={{ color: "var(--accent-secondary)" }}>
            {dict.act2.energizersTitle}
          </h3>
          <form onSubmit={addEnergizer} className="flex gap-2">
            <input
              type="text"
              value={energizerDraft}
              onChange={(e) => setEnergizerDraft(e.target.value)}
              placeholder={dict.act2.energizersPlaceholder}
              maxLength={160}
              className="editorial-input flex-1 rounded-xl px-3.5 py-2.5 text-sm"
            />
            <button
              type="submit"
              disabled={!energizerDraft.trim() || audit.energy.energizers.length >= 10}
              className="px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-40"
              style={{ backgroundColor: "var(--accent-secondary)", color: "var(--accent-secondary-fg)" }}
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{dict.act2.addItem}</span>
            </button>
          </form>
          <div className="flex flex-wrap gap-2">
            {audit.energy.energizers.map((item, idx) => (
              <span
                key={`${item}-${idx}`}
                className="editorial-surface rounded-full pl-3.5 pr-2 py-1.5 text-xs inline-flex items-center gap-2"
              >
                <span>{item}</span>
                <button
                  type="button"
                  aria-label={dict.chrome.delete}
                  onClick={() =>
                    setEnergy({ energizers: audit.energy.energizers.filter((_, i) => i !== idx) })
                  }
                  className="p-0.5 rounded-full hover:opacity-70 cursor-pointer"
                  style={{ color: "var(--ink-muted)" }}
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        </div>

        <div className="editorial-card rounded-2xl p-5 sm:p-6 space-y-4">
          <h3 className="font-editorial text-2xl font-medium" style={{ color: "var(--accent-primary)" }}>
            {dict.act2.drainersTitle}
          </h3>
          <form onSubmit={addDrainer} className="flex gap-2">
            <input
              type="text"
              value={drainerDraft}
              onChange={(e) => setDrainerDraft(e.target.value)}
              placeholder={dict.act2.drainersPlaceholder}
              maxLength={160}
              className="editorial-input flex-1 rounded-xl px-3.5 py-2.5 text-sm"
            />
            <button
              type="submit"
              disabled={!drainerDraft.trim() || audit.energy.drainers.length >= 10}
              className="px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-40"
              style={{ backgroundColor: "var(--accent-primary)", color: "var(--accent-primary-fg)" }}
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{dict.act2.addItem}</span>
            </button>
          </form>
          <div className="flex flex-wrap gap-2">
            {audit.energy.drainers.map((item, idx) => (
              <span
                key={`${item}-${idx}`}
                className="editorial-surface rounded-full pl-3.5 pr-2 py-1.5 text-xs inline-flex items-center gap-2"
              >
                <span>{item}</span>
                <button
                  type="button"
                  aria-label={dict.chrome.delete}
                  onClick={() =>
                    setEnergy({ drainers: audit.energy.drainers.filter((_, i) => i !== idx) })
                  }
                  className="p-0.5 rounded-full hover:opacity-70 cursor-pointer"
                  style={{ color: "var(--ink-muted)" }}
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Keep / Stop / Start Triptych */}
      <div className="space-y-4">
        <h3 className="font-editorial text-3xl font-medium">{dict.act2.triptychTitle}</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              key: "keep" as const,
              label: dict.act2.keepLabel,
              placeholder: dict.act2.keepPlaceholder,
              value: audit.energy.keep,
            },
            {
              key: "stop" as const,
              label: dict.act2.stopLabel,
              placeholder: dict.act2.stopPlaceholder,
              value: audit.energy.stop,
            },
            {
              key: "start" as const,
              label: dict.act2.startLabel,
              placeholder: dict.act2.startPlaceholder,
              value: audit.energy.start,
            },
          ].map((col) => (
            <div key={col.key} className="editorial-card rounded-2xl p-5 space-y-2.5">
              <label
                htmlFor={`triptych-${col.key}`}
                className="font-editorial text-2xl font-medium block"
              >
                {col.label}
              </label>
              <textarea
                id={`triptych-${col.key}`}
                rows={4}
                maxLength={500}
                value={col.value}
                onChange={(e) => setEnergy({ [col.key]: e.target.value })}
                placeholder={col.placeholder}
                className="editorial-input w-full rounded-xl p-3 text-sm leading-relaxed resize-none"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Word of the past year */}
      <div className="editorial-surface rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <label htmlFor="word-past-year" className="text-sm font-medium" style={{ color: "var(--ink-secondary)" }}>
          {dict.act2.wordLabel} ({audit.auditYear})
        </label>
        <input
          id="word-past-year"
          type="text"
          maxLength={60}
          value={audit.wordOfPastYear}
          onChange={(e) => setWordOfPastYear(e.target.value)}
          placeholder={dict.act2.wordPlaceholder}
          className="editorial-input sm:w-80 rounded-xl px-4 py-2.5 font-editorial italic text-xl"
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
          <span>{dict.chrome.continue}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
}
