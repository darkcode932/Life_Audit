"use client";

import React, { useState } from "react";
import { Check, Copy, Sparkles } from "lucide-react";
import { useLocale } from "@/lib/i18n/useLocale";
import { useTheme } from "@/lib/theme/useTheme";
import { getDomainDisplayLabel } from "@/lib/i18n";
import { useAuditStore } from "@/lib/state/useAuditStore";
import { WheelOfLife } from "@/components/wheel/WheelOfLife";
import { formatVisionBoardBrief } from "@/lib/export-brief";
import { downloadSummaryPng } from "@/lib/export-png";

interface Act5FinalReportProps {
  onEdit: () => void;
  onOpenVisionBoard: () => void;
  onOpenBackup: () => void;
}

export function Act5FinalReport({ onEdit, onOpenVisionBoard, onOpenBackup }: Act5FinalReportProps) {
  const { locale, dict } = useLocale();
  const { theme } = useTheme();
  const { audit, activeDomains } = useAuditStore();
  const [copied, setCopied] = useState(false);

  const nextYear = audit.auditYear + 1;

  const handleCopyBrief = async () => {
    const text = formatVisionBoardBrief(audit, locale);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2600);
    } catch {
      // ignore if clipboard blocked
    }
  };

  return (
    <article className="max-w-5xl mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-12">
      {/* Editorial Ledger Cover — Notes & Criteria immediately accessible, quiet inline actions */}
      <header
        className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b pb-6"
        style={{ borderColor: "var(--border-hairline)" }}
      >
        <div className="space-y-2">
          <h1 className="font-editorial text-4xl sm:text-6xl font-medium leading-[1.06]">
            {dict.act5.titlePrefix} {audit.auditYear}
            {audit.userName.trim() ? `, ${audit.userName.trim()}` : ` → ${nextYear}`}
          </h1>
          {audit.mantraNextYear.trim() && (
            <p className="font-editorial italic text-2xl" style={{ color: "var(--accent-primary)" }}>
              {audit.mantraNextYear.trim()}
            </p>
          )}
          <div className="no-print flex flex-wrap items-center gap-x-5 gap-y-1 pt-2 text-sm">
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[44px] underline-offset-4 hover:underline cursor-pointer"
              style={{ color: "var(--ink-secondary)" }}
            >
              {dict.act5.printPdfBtn}
            </button>
            <button
              type="button"
              onClick={() => downloadSummaryPng(audit, locale, theme)}
              className="min-h-[44px] underline-offset-4 hover:underline cursor-pointer"
              style={{ color: "var(--ink-secondary)" }}
            >
              {dict.act5.downloadPngBtn}
            </button>
            <button
              type="button"
              onClick={onOpenBackup}
              className="min-h-[44px] underline-offset-4 hover:underline cursor-pointer"
              style={{ color: "var(--ink-secondary)" }}
            >
              {dict.act5.exportBackupBtn}
            </button>
            <button
              type="button"
              onClick={onEdit}
              className="min-h-[44px] underline-offset-4 hover:underline cursor-pointer"
              style={{ color: "var(--ink-secondary)" }}
            >
              {dict.act5.editAuditBtn}
            </button>
          </div>
        </div>

        {audit.wordOfPastYear.trim() && (
          <div className="md:text-right shrink-0 space-y-0.5">
            <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
              {dict.act5.wordPrefix} {audit.auditYear}
            </p>
            <p className="font-editorial text-3xl font-medium" style={{ color: "var(--accent-primary)" }}>
              {audit.wordOfPastYear.trim()}
            </p>
          </div>
        )}
      </header>

      {/* Organic Wheel + Responsive Domain Ledger */}
      <section className="print-avoid-break grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 space-y-3">
          <WheelOfLife
            domains={activeDomains}
            showTarget
            previousOverlay={audit.previousYearOverlay}
          />
          <div className="flex justify-center gap-5 text-xs" style={{ color: "var(--ink-muted)" }}>
            <span style={{ color: "var(--accent-primary)" }}>
              ■ {dict.act3.legendPresent} {audit.auditYear}
            </span>
            <span style={{ color: "var(--accent-secondary)" }}>
              ■ {dict.act3.legendTarget} {nextYear}
            </span>
          </div>
        </div>

        <div className="lg:col-span-7">
          {/* Desktop / Tablet Ledger Table */}
          <table className="hidden sm:table w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b" style={{ borderColor: "var(--border-strong)", color: "var(--ink-muted)" }}>
                <th className="py-2.5 pr-3 font-medium">{dict.act5.domainCol}</th>
                <th className="py-2.5 px-2 font-num font-medium text-right">{audit.auditYear}</th>
                <th className="py-2.5 px-2 font-num font-medium text-right">{nextYear}</th>
                <th className="py-2.5 px-2 font-num font-medium text-right">{dict.act5.deltaCol}</th>
                <th className="py-2.5 pl-4 font-medium">{dict.act5.criteriaCol}</th>
              </tr>
            </thead>
            <tbody>
              {activeDomains.map((dom) => {
                const delta =
                  dom.currentScore !== null && dom.targetScore !== null
                    ? dom.targetScore - dom.currentScore
                    : null;
                return (
                  <tr key={dom.id} className="border-b" style={{ borderColor: "var(--border-hairline)" }}>
                    <td className="py-3 pr-3 font-medium">{getDomainDisplayLabel(dom, dict)}</td>
                    <td className="py-3 px-2 font-num text-right">
                      {dom.currentScore !== null ? dom.currentScore : "—"}
                    </td>
                    <td className="py-3 px-2 font-num text-right" style={{ color: "var(--accent-secondary)" }}>
                      {dom.targetScore !== null ? dom.targetScore : "—"}
                    </td>
                    <td
                      className="py-3 px-2 font-num text-right"
                      style={{
                        color:
                          delta === null
                            ? "var(--ink-muted)"
                            : delta >= 0
                            ? "var(--accent-secondary)"
                            : "var(--accent-primary)",
                      }}
                    >
                      {delta === null ? "—" : delta >= 0 ? `+${delta}` : delta}
                    </td>
                    <td className="py-3 pl-4 text-sm leading-snug" style={{ color: "var(--ink-secondary)" }}>
                      {dom.targetCriteria.trim() || "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* Mobile Spacious Stacked Ledger Rows (fixes 2-words-per-line squashing!) */}
          <div className="sm:hidden divide-y" style={{ borderColor: "var(--border-hairline)" }}>
            {activeDomains.map((dom) => {
              const delta =
                dom.currentScore !== null && dom.targetScore !== null
                  ? dom.targetScore - dom.currentScore
                  : null;
              return (
                <div
                  key={dom.id}
                  className="py-3.5 space-y-1.5 border-b"
                  style={{ borderColor: "var(--border-hairline)" }}
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-medium text-base">{getDomainDisplayLabel(dom, dict)}</span>
                    <span className="font-num text-sm shrink-0 flex items-center gap-2">
                      <span>{dom.currentScore !== null ? dom.currentScore : "—"}</span>
                      <span style={{ color: "var(--ink-muted)" }}>→</span>
                      <span style={{ color: "var(--accent-secondary)" }}>
                        {dom.targetScore !== null ? dom.targetScore : "—"}
                      </span>
                      {delta !== null && (
                        <span
                          className="text-xs"
                          style={{
                            color: delta >= 0 ? "var(--accent-secondary)" : "var(--accent-primary)",
                          }}
                        >
                          ({delta >= 0 ? `+${delta}` : delta})
                        </span>
                      )}
                    </span>
                  </div>
                  {dom.targetCriteria.trim() && (
                    <p className="text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                      {dom.targetCriteria.trim()}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Priority Seasons */}
      <section className="space-y-5 border-t pt-8" style={{ borderColor: "var(--border-hairline)" }}>
        <h2 className="font-editorial text-3xl sm:text-4xl font-medium">
          {dict.act5.prioritiesTitle} ({nextYear})
        </h2>
        {audit.priorities.length === 0 ? (
          <p className="text-sm" style={{ color: "var(--ink-muted)" }}>
            {dict.act5.noPriorities}
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {audit.priorities.map((p) => {
              const dom = activeDomains.find((d) => d.id === p.domainId);
              if (!dom) return null;
              const curStr = dom.currentScore !== null ? `${dom.currentScore}/10` : "—";
              const tgtStr = dom.targetScore !== null ? `${dom.targetScore}/10` : "—";
              return (
                <div
                  key={p.domainId}
                  className="print-avoid-break border-l-2 pl-4 py-1 space-y-2"
                  style={{ borderColor: "var(--accent-secondary)" }}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-editorial text-2xl font-medium">
                      {getDomainDisplayLabel(dom, dict)}
                    </h3>
                    <span className="font-num text-xs" style={{ color: "var(--accent-primary)" }}>
                      {curStr} → {tgtStr}
                    </span>
                  </div>
                  {p.intention.trim() && <p className="text-sm font-medium">{p.intention.trim()}</p>}
                  {dom.targetCriteria.trim() && (
                    <p className="text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                      {dom.targetCriteria.trim()}
                    </p>
                  )}
                  {p.firstMicroStep.trim() && (
                    <p className="text-sm" style={{ color: "var(--accent-secondary)" }}>
                      • {p.firstMicroStep.trim()}
                    </p>
                  )}
                  {(p.obstacleIf.trim() || p.planThen.trim()) && (
                    <p className="text-sm" style={{ color: "var(--ink-muted)" }}>
                      {p.obstacleIf.trim() || "—"} → {p.planThen.trim() || "—"}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Energy & Keep/Stop/Start */}
      <section className="print-avoid-break space-y-5 border-t pt-8" style={{ borderColor: "var(--border-hairline)" }}>
        <h2 className="font-editorial text-3xl sm:text-4xl font-medium">{dict.act5.energyTitle}</h2>

        {(audit.energy.energizers.length > 0 || audit.energy.drainers.length > 0) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <div className="text-sm font-semibold" style={{ color: "var(--accent-secondary)" }}>
                {dict.act2.energizersTitle}
              </div>
              <p className="text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                {audit.energy.energizers.length > 0 ? audit.energy.energizers.join(" · ") : "—"}
              </p>
            </div>
            <div className="space-y-2">
              <div className="text-sm font-semibold" style={{ color: "var(--accent-primary)" }}>
                {dict.act2.drainersTitle}
              </div>
              <p className="text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                {audit.energy.drainers.length > 0 ? audit.energy.drainers.join(" · ") : "—"}
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
          {[
            { label: dict.act2.keepLabel, value: audit.energy.keep },
            { label: dict.act2.stopLabel, value: audit.energy.stop },
            { label: dict.act2.startLabel, value: audit.energy.start },
          ].map((col) => (
            <div key={col.label} className="border-t pt-3 space-y-1" style={{ borderColor: "var(--border-hairline)" }}>
              <div className="font-editorial text-2xl font-medium">{col.label}</div>
              <p className="text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                {col.value.trim() || "—"}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Your Vision Board CTA */}
      <section
        className="no-print border-t pt-8 space-y-4"
        style={{ borderColor: "var(--border-strong)" }}
      >
        <div className="space-y-1.5 max-w-2xl">
          <h2 className="font-editorial text-3xl sm:text-4xl font-medium">
            {dict.act5.bridgeTitle} {nextYear}
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
            {dict.act5.bridgeLead}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onOpenVisionBoard}
            className="min-h-[48px] px-6 rounded-lg text-sm font-semibold inline-flex items-center gap-2 cursor-pointer transition-opacity hover:opacity-90"
            style={{ backgroundColor: "var(--accent-primary)", color: "var(--accent-primary-fg)" }}
          >
            <Sparkles className="w-4 h-4" />
            <span>
              {dict.act5.openVisionBoardBtn} {nextYear}
            </span>
          </button>

          <button
            type="button"
            onClick={handleCopyBrief}
            className="min-h-[48px] px-5 rounded-lg border text-sm font-medium inline-flex items-center gap-2 cursor-pointer hover:opacity-85"
            style={{ borderColor: "var(--border-strong)", color: "var(--ink-primary)" }}
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? dict.act5.copiedBriefBtn : dict.act5.copyBriefBtn}</span>
          </button>
        </div>
      </section>
    </article>
  );
}
