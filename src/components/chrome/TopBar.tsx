"use client";

import React, { useState } from "react";
import { Archive, Flame, Settings2, Sun, X } from "lucide-react";
import type { ActId } from "@/types/audit";
import { useLocale } from "@/lib/i18n/useLocale";
import { useTheme } from "@/lib/theme/useTheme";
import { useAuditStore } from "@/lib/state/useAuditStore";

interface TopBarProps {
  onOpenBackup: () => void;
  onOpenVisionBoard?: () => void;
}

export function TopBar({ onOpenBackup, onOpenVisionBoard }: TopBarProps) {
  const { locale, toggleLocale, dict } = useLocale();
  const { theme, toggleTheme } = useTheme();
  const { currentAct, setAct, initVisionBoardFromAudit } = useAuditStore();
  const [settingsOpen, setSettingsOpen] = useState(false);

  const handleOpenVision = () => {
    if (onOpenVisionBoard) {
      onOpenVisionBoard();
    } else {
      initVisionBoardFromAudit(dict);
      setAct(6);
    }
  };

  // Streamlined 5-space navigation (Cap fuses Target + Priorities)
  const tabs: Array<{ id: ActId; label: string; action: () => void }> = [
    { id: 1, label: dict.acts.wheel, action: () => setAct(1) },
    { id: 2, label: dict.acts.energy, action: () => setAct(2) },
    { id: 3, label: dict.acts.projection, action: () => setAct(3) },
    { id: 5, label: dict.acts.report, action: () => setAct(5) },
    { id: 6, label: dict.acts.vision, action: handleOpenVision },
  ];

  const isTabActive = (id: ActId) =>
    currentAct === id || (id === 3 && currentAct === 4);

  return (
    <>
      <header
        className="no-print sticky top-0 z-30 border-b"
        style={{
          backgroundColor: "var(--bg-canvas)",
          borderColor: "var(--border-hairline)",
        }}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-8 h-15 flex items-center justify-between gap-4">
          {/* Left: Brand + quiet desktop navigation */}
          <div className="flex items-center gap-7 min-w-0">
            <button
              type="button"
              onClick={() => setAct(0)}
              className="font-editorial text-2xl font-semibold tracking-tight cursor-pointer hover:opacity-80 transition-opacity shrink-0"
              style={{ color: "var(--ink-primary)" }}
            >
              {dict.brand}
            </button>

            <nav aria-label="Navigation" className="hidden md:flex items-center gap-6">
              {tabs.map((tab) => {
                const active = isTabActive(tab.id);
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-current={active ? "page" : undefined}
                    onClick={tab.action}
                    className="relative h-15 text-sm transition-colors cursor-pointer"
                    style={{
                      color: active ? "var(--ink-primary)" : "var(--ink-muted)",
                      fontWeight: active ? 600 : 400,
                    }}
                  >
                    <span>{tab.label}</span>
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-[2px]"
                        style={{ backgroundColor: "var(--accent-primary)" }}
                      />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Right: Quiet secondary utilities (Desktop) */}
          <div className="hidden md:flex items-center gap-5 text-sm">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "light" ? dict.chrome.switchToDark : dict.chrome.switchToLight}
              title={theme === "light" ? dict.chrome.themeDark : dict.chrome.themeLight}
              className="inline-flex items-center gap-1.5 min-h-[44px] cursor-pointer hover:opacity-80"
              style={{ color: "var(--ink-secondary)" }}
            >
              {theme === "light" ? <Flame className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
              <span>
                {theme === "light"
                  ? dict.chrome.themeDark.split(" ")[0]
                  : dict.chrome.themeLight.split(" ")[0]}
              </span>
            </button>

            <button
              type="button"
              onClick={toggleLocale}
              aria-label="FR / EN"
              className="min-h-[44px] font-medium cursor-pointer hover:opacity-80"
              style={{ color: "var(--ink-secondary)" }}
            >
              {locale === "fr" ? "EN" : "FR"}
            </button>

            <button
              type="button"
              onClick={onOpenBackup}
              aria-label={dict.chrome.backup}
              className="inline-flex items-center gap-1.5 min-h-[44px] cursor-pointer hover:opacity-80"
              style={{ color: "var(--ink-secondary)" }}
            >
              <Archive className="w-3.5 h-3.5" />
              <span>{dict.chrome.backup}</span>
            </button>
          </div>

          {/* Right: Single clean Settings trigger on Mobile */}
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            aria-label={dict.chrome.settings}
            className="md:hidden inline-flex items-center gap-1.5 min-h-[44px] px-2 text-sm font-medium cursor-pointer"
            style={{ color: "var(--ink-secondary)" }}
          >
            <Settings2 className="w-4 h-4" />
            <span>{dict.chrome.settings}</span>
          </button>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar — Always reachable under the thumb */}
      <nav
        aria-label="Navigation mobile"
        className="no-print md:hidden fixed bottom-0 inset-x-0 z-30 border-t"
        style={{
          backgroundColor: "var(--bg-canvas)",
          borderColor: "var(--border-hairline)",
          paddingBottom: "env(safe-area-inset-bottom, 0px)",
        }}
      >
        <div className="grid grid-cols-5 h-14">
          {tabs.map((tab) => {
            const active = isTabActive(tab.id);
            return (
              <button
                key={tab.id}
                type="button"
                aria-current={active ? "page" : undefined}
                onClick={tab.action}
                className="relative flex items-center justify-center text-xs font-medium cursor-pointer"
                style={{
                  color: active ? "var(--accent-primary)" : "var(--ink-muted)",
                  fontWeight: active ? 600 : 400,
                }}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 inset-x-3 h-[2px]"
                    style={{ backgroundColor: "var(--accent-primary)" }}
                  />
                )}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Mobile Settings Sheet (Theme, FR/EN, Backup) */}
      {settingsOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="no-print md:hidden fixed inset-0 z-50 flex items-end justify-center"
          style={{ backgroundColor: "rgba(17, 16, 14, 0.56)" }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setSettingsOpen(false);
          }}
        >
          <div
            className="w-full rounded-t-2xl p-5 pb-8 space-y-3 border-t"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--border-strong)",
            }}
          >
            <div className="flex items-center justify-between pb-2 border-b" style={{ borderColor: "var(--border-hairline)" }}>
              <span className="font-editorial text-2xl font-medium">{dict.chrome.settings}</span>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                aria-label={dict.chrome.close}
                className="w-11 h-11 flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                toggleTheme();
                setSettingsOpen(false);
              }}
              className="w-full min-h-[48px] px-4 rounded-xl editorial-surface flex items-center justify-between text-sm cursor-pointer"
            >
              <span>{theme === "light" ? dict.chrome.themeDark : dict.chrome.themeLight}</span>
              {theme === "light" ? <Flame className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => {
                toggleLocale();
                setSettingsOpen(false);
              }}
              className="w-full min-h-[48px] px-4 rounded-xl editorial-surface flex items-center justify-between text-sm cursor-pointer"
            >
              <span>{locale === "fr" ? "English (EN)" : "Français (FR)"}</span>
              <span className="font-num text-xs">{locale === "fr" ? "FR → EN" : "EN → FR"}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSettingsOpen(false);
                onOpenBackup();
              }}
              className="w-full min-h-[48px] px-4 rounded-xl editorial-surface flex items-center justify-between text-sm cursor-pointer"
            >
              <span>{dict.chrome.backup}</span>
              <Archive className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
