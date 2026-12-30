"use client";

import React, { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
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
    <section className="max-w-5xl mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
        <div className="lg:col-span-8 space-y-2">
          <h2 className="font-editorial text-4xl sm:text-5xl font-medium leading-[1.08]">
            {dict.act2.title}
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
            {dict.act2.lead}
          </p>
        </div>

        {/* Year in one word — editorial focus */}
        <div className="lg:col-span-4 space-y-1">
          <label htmlFor="word-past-year" className="text-xs font-medium block" style={{ color: "var(--ink-muted)" }}>
            {dict.act2.wordLabel} ({audit.auditYear})
          </label>
          <input
            id="word-past-year"
            type="text"
            maxLength={60}
            value={audit.wordOfPastYear}
            onChange={(e) => setWordOfPastYear(e.target.value)}
            placeholder={dict.act2.wordPlaceholder}
            className="ledger-input w-full py-2 font-editorial text-3xl"
            style={{ color: "var(--accent-primary)" }}
          />
        </div>
      </div>

      {/* Energizers vs Drainers — flat, spacious, your words in large type */}
      <div
        className="grid grid-cols-1 md:grid-cols-2 gap-10 border-t pt-8"
        style={{ borderColor: "var(--border-hairline)" }}
      >
        <div className="space-y-4">
          <h3 className="text-sm font-semibold" style={{ color: "var(--accent-secondary)" }}>
            {dict.act2.energizersTitle}
          </h3>

          <ul className="space-y-2.5">
            {audit.energy.energizers.map((item, idx) => (
              <li
                key={`${item}-${idx}`}
                className="flex items-baseline justify-between gap-4 border-b pb-2"
                style={{ borderColor: "var(--border-hairline)" }}
              >
                <span className="font-editorial text-2xl leading-snug">{item}</span>
                <button
                  type="button"
                  aria-label={dict.chrome.delete}
                  onClick={() =>
                    setEnergy({ energizers: audit.energy.energizers.filter((_, i) => i !== idx) })
                  }
                  className="min-h-[44px] px-1 text-xs cursor-pointer hover:underline shrink-0"
                  style={{ color: "var(--ink-muted)" }}
                >
                  {dict.chrome.delete}
                </button>
              </li>
            ))}
          </ul>

          <form onSubmit={addEnergizer} className="flex items-center gap-3">
            <input
              type="text"
              value={energizerDraft}
              onChange={(e) => setEnergizerDraft(e.target.value)}
              placeholder={dict.act2.energizersPlaceholder}
              maxLength={160}
              className="ledger-input flex-1 min-h-[44px] text-sm"
            />
            <button
              type="submit"
              disabled={!energizerDraft.trim() || audit.energy.energizers.length >= 10}
              className="min-h-[44px] px-4 rounded-lg text-sm font-medium cursor-pointer disabled:opacity-35"
              style={{ color: "var(--accent-secondary)" }}
            >
              {dict.act2.addItem}
            </button>
          </form>
        </div>

        <div className="space-y-4">
          <h3 className="text-sm font-semibold" style={{ color: "var(--accent-primary)" }}>
            {dict.act2.drainersTitle}
          </h3>

          <ul className="space-y-2.5">
            {audit.energy.drainers.map((item, idx) => (
              <li
                key={`${item}-${idx}`}
                className="flex items-baseline justify-between gap-4 border-b pb-2"
                style={{ borderColor: "var(--border-hairline)" }}
              >
                <span className="font-editorial text-2xl leading-snug">{item}</span>
                <button
                  type="button"
                  aria-label={dict.chrome.delete}
                  onClick={() =>
                    setEnergy({ drainers: audit.energy.drainers.filter((_, i) => i !== idx) })
                  }
                  className="min-h-[44px] px-1 text-xs cursor-pointer hover:underline shrink-0"
                  style={{ color: "var(--ink-muted)" }}
                >
                  {dict.chrome.delete}
                </button>
              </li>
            ))}
          </ul>

          <form onSubmit={addDrainer} className="flex items-center gap-3">
            <input
              type="text"
              value={drainerDraft}
              onChange={(e) => setDrainerDraft(e.target.value)}
              placeholder={dict.act2.drainersPlaceholder}
              maxLength={160}
              className="ledger-input flex-1 min-h-[44px] text-sm"
            />
            <button
              type="submit"
              disabled={!drainerDraft.trim() || audit.energy.drainers.length >= 10}
              className="min-h-[44px] px-4 rounded-lg text-sm font-medium cursor-pointer disabled:opacity-35"
              style={{ color: "var(--accent-primary)" }}
            >
              {dict.act2.addItem}
            </button>
          </form>
        </div>
      </div>

      {/* Keep / Stop / Start */}
      <div className="border-t pt-8 space-y-5" style={{ borderColor: "var(--border-hairline)" }}>
        <h3 className="font-editorial text-3xl font-medium">{dict.act2.triptychTitle}</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
            <div key={col.key} className="space-y-2">
              <label htmlFor={`triptych-${col.key}`} className="font-editorial text-2xl font-medium block">
                {col.label}
              </label>
              <textarea
                id={`triptych-${col.key}`}
                rows={4}
                maxLength={500}
                value={col.value}
                onChange={(e) => setEnergy({ [col.key]: e.target.value })}
                placeholder={col.placeholder}
                className="editorial-input w-full rounded-lg p-3.5 text-sm leading-relaxed resize-y"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] px-4 inline-flex items-center gap-2 text-sm cursor-pointer hover:underline"
          style={{ color: "var(--ink-secondary)" }}
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{dict.chrome.previous}</span>
        </button>
        <button
          type="button"
          onClick={onNext}
          className="min-h-[44px] px-6 rounded-lg text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
          style={{ backgroundColor: "var(--accent-primary)", color: "var(--accent-primary-fg)" }}
        >
          <span>{dict.chrome.continue}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
}
