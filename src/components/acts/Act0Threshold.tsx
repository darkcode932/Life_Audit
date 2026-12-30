"use client";

import React, { useState } from "react";
import { ArrowRight, Minus, Plus, RotateCcw, Upload } from "lucide-react";
import { useLocale } from "@/lib/i18n/useLocale";
import { useAuditStore } from "@/lib/state/useAuditStore";
import { MAX_AUDIT_YEAR, MIN_AUDIT_YEAR } from "@/lib/defaults";

interface Act0ThresholdProps {
  onNext: () => void;
  onOpenBackup: () => void;
  onOpenVisionBoard?: () => void;
}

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
  const [confirmFresh, setConfirmFresh] = useState(false);

  const nextYear = audit.auditYear + 1;

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-8 py-12 sm:py-20 space-y-10">
      <div className="space-y-4">
        <p className="text-sm font-medium" style={{ color: "var(--accent-primary)" }}>
          {audit.auditYear} → {nextYear}
        </p>

        <h1 className="font-editorial text-4xl sm:text-6xl font-medium leading-[1.06] tracking-tight">
          {dict.threshold.headlinePrefix} {nextYear},{" "}
          <span className="block">{dict.threshold.headlineSuffix}</span>
        </h1>

        <p
          className="text-base leading-relaxed max-w-xl"
          style={{ color: "var(--ink-secondary)" }}
        >
          {dict.threshold.lead}
        </p>
      </div>

      {storageCorrupted && (
        <div
          className="border-l-2 pl-4 py-2 text-sm space-y-2"
          style={{ borderColor: "var(--danger)" }}
        >
          <p style={{ color: "var(--ink-primary)" }}>{dict.threshold.corruptedNotice}</p>
          <button
            type="button"
            onClick={wipeDevice}
            className="inline-flex items-center gap-1.5 min-h-[44px] font-medium underline cursor-pointer"
            style={{ color: "var(--accent-primary)" }}
          >
            <RotateCcw className="w-4 h-4" />
            <span>{dict.threshold.resetCorrupted}</span>
          </button>
        </div>
      )}

      {/* Quiet ledger configuration — no heavy nested card box */}
      <div
        className="border-t border-b py-7 space-y-6"
        style={{ borderColor: "var(--border-hairline)" }}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium block" style={{ color: "var(--ink-secondary)" }}>
              {dict.threshold.yearLabel}
            </label>
            <div className="flex items-center justify-between border-b pb-1" style={{ borderColor: "var(--border-strong)" }}>
              <button
                type="button"
                aria-label={dict.chrome.previous}
                disabled={audit.auditYear <= MIN_AUDIT_YEAR}
                onClick={() => setAuditYear(audit.auditYear - 1)}
                className="w-11 h-11 flex items-center justify-center cursor-pointer disabled:opacity-30"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="font-editorial text-2xl font-medium">
                {audit.auditYear} → {nextYear}
              </span>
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
          </div>

          <div className="space-y-2">
            <label
              htmlFor="threshold-name"
              className="text-sm font-medium block"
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
              className="ledger-input w-full min-h-[48px] px-1 text-base"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
          <button
            type="button"
            onClick={onNext}
            className="min-h-[48px] px-7 rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-opacity hover:opacity-90"
            style={{ backgroundColor: "var(--accent-primary)", color: "var(--accent-primary-fg)" }}
          >
            <span>
              {hasSavedDraft
                ? `${dict.threshold.resumeCta} ${audit.auditYear}`
                : `${dict.threshold.startCta} ${audit.auditYear}`}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>

          {onOpenVisionBoard && (
            <button
              type="button"
              onClick={onOpenVisionBoard}
              className="min-h-[48px] px-5 rounded-lg border text-sm font-medium inline-flex items-center justify-center cursor-pointer hover:opacity-85"
              style={{ borderColor: "var(--border-strong)", color: "var(--ink-primary)" }}
            >
              {dict.acts.vision} {nextYear}
            </button>
          )}
        </div>
      </div>

      {/* Safe secondary actions separated from primary CTA */}
      <div className="flex flex-wrap items-center justify-between gap-4 text-sm">
        <button
          type="button"
          onClick={onOpenBackup}
          className="inline-flex items-center gap-2 min-h-[44px] cursor-pointer hover:underline"
          style={{ color: "var(--ink-secondary)" }}
        >
          <Upload className="w-4 h-4" />
          <span>{dict.threshold.importBackup}</span>
        </button>

        {hasSavedDraft && (
          <div className="flex items-center gap-3">
            {!confirmFresh ? (
              <button
                type="button"
                onClick={() => setConfirmFresh(true)}
                className="min-h-[44px] text-sm underline-offset-4 hover:underline cursor-pointer"
                style={{ color: "var(--ink-muted)" }}
              >
                {dict.threshold.newAuditCta}
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmFresh(false);
                    startFreshAudit(audit.auditYear);
                  }}
                  className="min-h-[44px] px-4 rounded-lg text-xs font-semibold cursor-pointer"
                  style={{ backgroundColor: "var(--danger)", color: "#FCF9F4" }}
                >
                  {dict.threshold.confirmNewAuditCta}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmFresh(false)}
                  className="min-h-[44px] px-2 text-xs cursor-pointer"
                  style={{ color: "var(--ink-secondary)" }}
                >
                  {dict.chrome.cancel}
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {audit.previousYearOverlay && (
        <p className="text-sm" style={{ color: "var(--ink-muted)" }}>
          {dict.threshold.archiveAttached} : {audit.previousYearOverlay.year}
        </p>
      )}
    </section>
  );
}
