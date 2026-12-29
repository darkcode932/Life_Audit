"use client";

import React from "react";
import { motion } from "framer-motion";
import { ArrowRight, LayoutGrid, Minus, Plus, RotateCcw, Upload } from "lucide-react";
import { useLocale } from "@/lib/i18n/useLocale";
import { useAuditStore } from "@/lib/state/useAuditStore";
import { MAX_AUDIT_YEAR, MIN_AUDIT_YEAR } from "@/lib/defaults";

interface Act0ThresholdProps {
  onNext: () => void;
  onOpenBackup: () => void;
  onOpenVisionBoard?: () => void;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function Act0Threshold({ onNext, onOpenBackup, onOpenVisionBoard }: Act0ThresholdProps) {
  const { dict } = useLocale();
  const {
    audit,
    hasSavedDraft,
    storageCorrupted,
    setAuditYear,
    setUserName,
    startFreshAudit,
    wipeDevice,
  } = useAuditStore();

  const nextYear = audit.auditYear + 1;

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-8 py-12 sm:py-20 text-center space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: EASE }}
        className="space-y-5"
      >
        <p className="font-num text-xs tracking-[0.14em]" style={{ color: "var(--accent-primary)" }}>
          {dict.threshold.eyebrow} · {audit.auditYear} → {nextYear}
        </p>

        <h1 className="font-editorial text-4xl sm:text-6xl lg:text-[68px] font-medium leading-[1.06] tracking-tight">
          {dict.threshold.headlinePrefix} {nextYear},{" "}
          <span className="block">{dict.threshold.headlineSuffix}</span>
        </h1>

        <p
          className="text-sm sm:text-base leading-relaxed max-w-xl mx-auto"
          style={{ color: "var(--ink-secondary)" }}
        >
          {dict.threshold.lead}
        </p>
      </motion.div>

      {storageCorrupted && (
        <div
          className="editorial-surface max-w-md mx-auto rounded-xl p-4 text-xs space-y-2.5"
          style={{ borderColor: "var(--danger)" }}
        >
          <p style={{ color: "var(--ink-primary)" }}>{dict.threshold.corruptedNotice}</p>
          <button
            type="button"
            onClick={wipeDevice}
            className="inline-flex items-center gap-1.5 font-medium underline cursor-pointer"
            style={{ color: "var(--accent-primary)" }}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{dict.threshold.resetCorrupted}</span>
          </button>
        </div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.12, ease: EASE }}
        className="editorial-card max-w-2xl mx-auto rounded-2xl p-5 sm:p-7 space-y-5 text-left"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Year Stepper */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium block" style={{ color: "var(--ink-secondary)" }}>
              {dict.threshold.yearLabel}
            </label>
            <div className="editorial-surface rounded-xl h-11 px-2 flex items-center justify-between">
              <button
                type="button"
                aria-label={dict.chrome.previous}
                disabled={audit.auditYear <= MIN_AUDIT_YEAR}
                onClick={() => setAuditYear(audit.auditYear - 1)}
                className="w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer disabled:opacity-30 hover:bg-[var(--bg-elevated)]"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="font-num text-sm font-semibold">
                {audit.auditYear} → {nextYear}
              </span>
              <button
                type="button"
                aria-label={dict.chrome.next}
                disabled={audit.auditYear >= MAX_AUDIT_YEAR}
                onClick={() => setAuditYear(audit.auditYear + 1)}
                className="w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer disabled:opacity-30 hover:bg-[var(--bg-elevated)]"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Optional First Name */}
          <div className="space-y-1.5">
            <label
              htmlFor="threshold-name"
              className="text-xs font-medium block"
              style={{ color: "var(--ink-secondary)" }}
            >
              {dict.threshold.nameLabel}
            </label>
            <input
              id="threshold-name"
              type="text"
              value={audit.userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder={dict.threshold.namePlaceholder}
              maxLength={60}
              className="editorial-input w-full h-11 rounded-xl px-3.5 text-sm"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
          <button
            type="button"
            onClick={onNext}
            className="flex-1 h-12 px-6 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-transform active:scale-[0.99] hover:opacity-92"
            style={{ backgroundColor: "var(--accent-primary)", color: "var(--accent-primary-fg)" }}
          >
            <span>
              {hasSavedDraft ? `${dict.threshold.resumeCta} ${audit.auditYear}` : `${dict.threshold.startCta} ${audit.auditYear}`}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>

          {hasSavedDraft && (
            <button
              type="button"
              onClick={() => startFreshAudit(audit.auditYear)}
              className="editorial-surface h-12 px-5 rounded-xl text-xs font-medium cursor-pointer hover:opacity-85"
            >
              {dict.threshold.newAuditCta}
            </button>
          )}

          {onOpenVisionBoard && (
            <button
              type="button"
              onClick={onOpenVisionBoard}
              className="editorial-surface h-12 px-5 rounded-xl text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer hover:opacity-85"
            >
              <LayoutGrid className="w-3.5 h-3.5" style={{ color: "var(--accent-primary)" }} />
              <span>{dict.acts.vision}</span>
            </button>
          )}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.25 }}
        className="space-y-2"
      >
        <button
          type="button"
          onClick={onOpenBackup}
          className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer hover:underline"
          style={{ color: "var(--ink-secondary)" }}
        >
          <Upload className="w-3.5 h-3.5" />
          <span>{dict.threshold.importBackup}</span>
        </button>
        <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
          {audit.previousYearOverlay
            ? `${dict.threshold.archiveAttached} : ${audit.previousYearOverlay.year}`
            : dict.threshold.importArchiveHint}
        </p>
      </motion.div>
    </section>
  );
}
