"use client";

import React from "react";
import { Archive, Flame, Sun } from "lucide-react";
import type { ActId } from "@/types/audit";
import { useLocale } from "@/lib/i18n/useLocale";
import { useTheme } from "@/lib/theme/useTheme";
import { useAuditStore } from "@/lib/state/useAuditStore";

interface TopBarProps {
  onOpenBackup: () => void;
}

export function TopBar({ onOpenBackup }: TopBarProps) {
  const { locale, toggleLocale, dict } = useLocale();
  const { theme, toggleTheme } = useTheme();
  const { audit, currentAct, visitedActs, setAct } = useAuditStore();

  const navActs: Array<{ id: ActId; label: string }> = [
    { id: 1, label: dict.acts.wheel },
    { id: 2, label: dict.acts.energy },
    { id: 3, label: dict.acts.projection },
    { id: 4, label: dict.acts.seasons },
    { id: 5, label: dict.acts.report },
    ...(audit.visionBoard || visitedActs.includes(6)
      ? [{ id: 6 as ActId, label: dict.acts.vision }]
      : []),
  ];

  return (
    <header
      className="no-print sticky top-0 z-30 backdrop-blur-md border-b"
      style={{
        backgroundColor: "color-mix(in srgb, var(--bg-canvas) 84%, transparent)",
        borderColor: "var(--border-hairline)",
      }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-3">
        {/* Brand + Year */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setAct(0)}
            className="font-editorial text-2xl font-semibold tracking-tight cursor-pointer hover:opacity-80 transition-opacity"
            style={{ color: "var(--ink-primary)" }}
          >
            {dict.brand}
          </button>
          <span
            className="hidden sm:inline-flex items-center font-num text-[11px] px-2.5 py-0.5 rounded-full"
            style={{ backgroundColor: "var(--bg-surface)", color: "var(--ink-secondary)" }}
          >
            {audit.auditYear} → {audit.auditYear + 1}
          </span>
        </div>

        {/* Quiet Stepper (desktop, shown once user enters the ritual) */}
        {currentAct > 0 && (
          <nav aria-label="Progression" className="hidden md:flex items-center gap-5">
            {navActs.map((step, idx) => {
              const isActive = currentAct === step.id;
              const isReachable = visitedActs.includes(step.id) || step.id <= currentAct;
              return (
                <button
                  key={step.id}
                  type="button"
                  disabled={!isReachable}
                  onClick={() => setAct(step.id)}
                  className="text-xs transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-35 disabled:cursor-default"
                  style={{
                    color: isActive ? "var(--accent-primary)" : "var(--ink-secondary)",
                    fontWeight: isActive ? 600 : 400,
                  }}
                >
                  <span className="font-num text-[10px] opacity-70">{idx + 1}.</span>
                  <span>{step.label}</span>
                </button>
              );
            })}
          </nav>
        )}

        {/* Calm controls: Theme, Language, Backup */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "light" ? dict.chrome.switchToDark : dict.chrome.switchToLight}
            title={theme === "light" ? dict.chrome.themeDark : dict.chrome.themeLight}
            className="h-9 px-3 rounded-full border flex items-center gap-1.5 text-xs cursor-pointer transition-colors hover:opacity-85"
            style={{
              borderColor: "var(--border-hairline)",
              backgroundColor: "var(--bg-elevated)",
              color: "var(--ink-secondary)",
            }}
          >
            {theme === "light" ? <Flame className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">
              {theme === "light" ? dict.chrome.themeDark.split(" ")[0] : dict.chrome.themeLight.split(" ")[0]}
            </span>
          </button>

          <button
            type="button"
            onClick={toggleLocale}
            aria-label="FR / EN"
            className="h-9 px-3 rounded-full border font-num text-[11px] font-medium cursor-pointer transition-colors hover:opacity-85"
            style={{
              borderColor: "var(--border-hairline)",
              backgroundColor: "var(--bg-elevated)",
              color: "var(--ink-primary)",
            }}
          >
            {locale === "fr" ? "FR · EN" : "EN · FR"}
          </button>

          <button
            type="button"
            onClick={onOpenBackup}
            aria-label={dict.chrome.backup}
            title={dict.chrome.backup}
            className="h-9 px-3 rounded-full border flex items-center gap-1.5 text-xs cursor-pointer transition-colors hover:opacity-85"
            style={{
              borderColor: "var(--border-hairline)",
              backgroundColor: "var(--bg-elevated)",
              color: "var(--ink-secondary)",
            }}
          >
            <Archive className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{dict.chrome.backup}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
