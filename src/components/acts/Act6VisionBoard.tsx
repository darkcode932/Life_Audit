"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Check, ImagePlus, LayoutGrid, Mail, Pencil, Plus, Sparkles, Trash2, X } from "lucide-react";
import type { GaugeVariant, VisionGoalCard } from "@/types/audit";
import { useLocale } from "@/lib/i18n/useLocale";
import { useAuditStore } from "@/lib/state/useAuditStore";
import { GoalGauge } from "@/components/vision/GoalGauge";
import { MosaicWallpaperStudio } from "@/components/vision/MosaicWallpaperStudio";
import { CurrencyPicker } from "@/components/chrome/CurrencyPicker";
import { formatCurrencySymbol } from "@/lib/currencies";

interface Act6VisionBoardProps {
  onBackToReport: () => void;
}

const GAUGE_KEYS: GaugeVariant[] = ["piggy", "plant", "film", "team", "plane", "stamps", "jar"];

function goalProgressPercent(g: VisionGoalCard): { gaugePct: number; totalPct: number } {
  const gp = Math.min(1, Math.max(0, g.currentValue / Math.max(1, g.targetValue)));
  const sp = g.steps.length > 0 ? g.steps.filter((s) => s.done).length / g.steps.length : null;
  const combined = sp === null ? gp : (gp + sp) / 2;
  return { gaugePct: gp, totalPct: Math.round(combined * 100) };
}

function compressPhotoFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 480 / Math.max(img.naturalWidth, img.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error("Canvas unavailable"));
        return;
      }
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.68));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Unsupported image"));
    };
    img.src = url;
  });
}

export function Act6VisionBoard({ onBackToReport }: Act6VisionBoardProps) {
  const { locale, dict } = useLocale();
  const { audit, initVisionBoardFromAudit, updateVisionBoard, setCurrency } = useAuditStore();

  const [noteIdx, setNoteIdx] = useState(0);
  const [activeTab, setActiveTab] = useState<"goals" | "mosaic">("goals");
  const [editingGoal, setEditingGoal] = useState<VisionGoalCard | null>(null);
  const [creatingNew, setCreatingNew] = useState(false);
  const [toast, setToast] = useState<{ text: string; undo?: () => void } | null>(null);
  const [photoTargetGoalId, setPhotoTargetGoalId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Seed Vision Board once if empty
  useEffect(() => {
    if (!audit.visionBoard) {
      initVisionBoardFromAudit(dict);
    }
  }, [audit.visionBoard, initVisionBoardFromAudit, dict]);

  const vb = audit.visionBoard;
  const targetYear = audit.auditYear + 1;

  const allNotes = useMemo(() => {
    const custom = vb?.dailyNotes.filter(Boolean) ?? [];
    return [...custom, ...dict.act6.defaultDailyNotes];
  }, [vb?.dailyNotes, dict.act6.defaultDailyNotes]);

  const globalPct = useMemo(() => {
    const list = vb?.goals ?? [];
    if (list.length === 0) return 0;
    const sum = list.reduce((acc, g) => acc + goalProgressPercent(g).totalPct, 0);
    return Math.round(sum / list.length);
  }, [vb?.goals]);

  const paceInfo = useMemo(() => {
    const now = new Date();
    const start = new Date(targetYear, 0, 1);
    const end = new Date(targetYear + 1, 0, 1);
    const dayMs = 86_400_000;
    if (now < start) {
      const left = Math.ceil((start.getTime() - new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()) / dayMs);
      const when =
        left > 1
          ? dict.act6.countdownMany.replace("{n}", String(left)).replace("{year}", String(targetYear))
          : dict.act6.countdownTomorrow.replace("{year}", String(targetYear));
      return { when, yearPct: null as number | null, message: dict.act6.readyMessage };
    }
    if (now < end) {
      const d = Math.floor((now.getTime() - start.getTime()) / dayMs) + 1;
      const yPct = Math.min(100, Math.round((d / 365) * 100));
      const when = dict.act6.dayProgress.replace("{d}", String(d));
      const message =
        globalPct >= yPct
          ? dict.act6.aheadMessage.replace("{y}", String(yPct)).replace("{g}", String(globalPct))
          : dict.act6.gentleNudgeMessage.replace("{y}", String(yPct)).replace("{g}", String(globalPct));
      return { when, yearPct: yPct, message };
    }
    return {
      when: `${dict.act6.titlePrefix} ${targetYear}`,
      yearPct: null,
      message: dict.act6.completedMessage.replace("{g}", String(globalPct)).replace("{year}", String(targetYear)),
    };
  }, [targetYear, globalPct, dict.act6]);

  const showToast = (text: string, undo?: () => void) => {
    setToast({ text, undo });
    setTimeout(() => setToast((cur) => (cur?.text === text ? null : cur)), 5500);
  };

  if (!vb) return null;

  const fmtNum = (n: number) =>
    new Intl.NumberFormat(locale === "fr" ? "fr-FR" : "en-US", { maximumFractionDigits: 2 }).format(n);

  // Always-available Vision Board tab bar (mobile & desktop, even before unsealing the envelope)
  const modeTabs = (
    <div
      role="tablist"
      aria-label={dict.acts.vision}
      className="flex items-center justify-center gap-6 border-b"
      style={{ borderColor: "var(--border-hairline)" }}
    >
      <button
        type="button"
        role="tab"
        aria-selected={activeTab === "goals"}
        onClick={() => setActiveTab("goals")}
        className="relative min-h-[44px] px-2 text-sm font-medium inline-flex items-center gap-2 cursor-pointer transition-colors"
        style={{
          color: activeTab === "goals" ? "var(--ink-primary)" : "var(--ink-muted)",
          fontWeight: activeTab === "goals" ? 600 : 400,
        }}
      >
        <Sparkles className="w-4 h-4" />
        <span>{dict.act6.tabGoals}</span>
        {activeTab === "goals" && (
          <span
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-[2px]"
            style={{ backgroundColor: "var(--accent-primary)" }}
          />
        )}
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={activeTab === "mosaic"}
        onClick={() => setActiveTab("mosaic")}
        className="relative min-h-[44px] px-2 text-sm font-medium inline-flex items-center gap-2 cursor-pointer transition-colors"
        style={{
          color: activeTab === "mosaic" ? "var(--ink-primary)" : "var(--ink-muted)",
          fontWeight: activeTab === "mosaic" ? 600 : 400,
        }}
      >
        <LayoutGrid className="w-4 h-4" />
        <span>{dict.act6.tabMosaic}</span>
        {activeTab === "mosaic" && (
          <span
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-[2px]"
            style={{ backgroundColor: "var(--accent-primary)" }}
          />
        )}
      </button>
    </div>
  );

  // If user chose Mosaic Studio tab directly, render it immediately (even if envelope is still sealed)
  if (activeTab === "mosaic") {
    return (
      <section className="max-w-6xl mx-auto px-4 sm:px-8 py-6 sm:py-10 space-y-8">
        {modeTabs}
        <MosaicWallpaperStudio />
      </section>
    );
  }

  // Opening Wax-Seal Heart Envelope Ritual — clean folded-flap geometry
  if (!vb.envelopeOpened) {
    return (
      <section className="max-w-2xl mx-auto px-4 sm:px-8 py-6 sm:py-12 space-y-8 text-center">
        {modeTabs}

        <div className="space-y-3 pt-4">
          <h1 className="font-editorial text-4xl sm:text-5xl font-medium">
            {dict.act6.titlePrefix} {targetYear}
          </h1>
          {audit.userName.trim() && (
            <p className="text-sm" style={{ color: "var(--ink-secondary)" }}>
              {audit.userName.trim()} · {dict.act6.envelopeSubtitle}
            </p>
          )}
        </div>

        <div className="vb-envelope-scene max-w-md mx-auto">
          <motion.button
            type="button"
            whileHover={{ scale: 1.015 }}
            whileTap={{ scale: 0.985 }}
            onClick={() => updateVisionBoard((prev) => ({ ...prev, envelopeOpened: true }))}
            aria-label={dict.act6.envelopeHint}
            className="relative w-full aspect-[3/2] rounded-lg flex flex-col items-center justify-center shadow-lg cursor-pointer overflow-hidden border"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--border-strong)",
            }}
          >
            {/* True folded triangular envelope flap + subtle interior shadow */}
            <svg
              viewBox="0 0 600 400"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="absolute inset-0 w-full h-full pointer-events-none"
            >
              <polygon points="0,0 600,0 300,215" fill="var(--bg-surface)" />
              <path d="M0 0 L300 215 L600 0" fill="none" stroke="var(--ink-primary)" strokeOpacity="0.16" strokeWidth="2" />
              <path d="M0 400 L255 182 M600 400 L345 182" fill="none" stroke="var(--ink-primary)" strokeOpacity="0.1" strokeWidth="1.5" />
            </svg>

            {/* Wax Heart Seal centered on the flap tip */}
            <motion.span
              animate={{ scale: [1, 1.08, 1] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
              className="relative z-10 mt-4 w-13 h-13 rounded-full flex items-center justify-center shadow-md"
              style={{ backgroundColor: "#9A2A3E" }}
            >
              <svg viewBox="0 0 24 24" className="w-6 h-6" aria-hidden="true">
                <path
                  d="M12 21 C5.5 16 2 11.8 2 7.8 C2 4.8 4.4 2.5 7.2 2.5 C9.1 2.5 10.9 3.6 12 5.2 C13.1 3.6 14.9 2.5 16.8 2.5 C19.6 2.5 22 4.8 22 7.8 C22 11.8 18.5 16 12 21Z"
                  fill="#FCF9F4"
                />
              </svg>
            </motion.span>
          </motion.button>
        </div>

        <p className="font-editorial italic text-xl" style={{ color: "var(--accent-primary)" }}>
          {dict.act6.envelopeHint}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-5 pt-1 text-sm">
          <button
            type="button"
            onClick={() => setActiveTab("mosaic")}
            className="min-h-[44px] underline underline-offset-4 cursor-pointer"
            style={{ color: "var(--ink-primary)" }}
          >
            {dict.act6.openMosaicDirectly}
          </button>

          <button
            type="button"
            onClick={onBackToReport}
            className="min-h-[44px] inline-flex items-center gap-1.5 cursor-pointer hover:underline"
            style={{ color: "var(--ink-secondary)" }}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{dict.act6.backToReport}</span>
          </button>
        </div>
      </section>
    );
  }

  const allPhotos = vb.goals.flatMap((g) => g.photos);

  const mutateGoal = (goalId: string, fn: (g: VisionGoalCard) => VisionGoalCard, label: string) => {
    const prevSnapshot = vb.goals;
    const prevGoal = vb.goals.find((g) => g.id === goalId);
    const prevPct = prevGoal ? goalProgressPercent(prevGoal).totalPct : 0;

    let nextPct = prevPct;
    updateVisionBoard((prev) => ({
      ...prev,
      goals: prev.goals.map((g) => {
        if (g.id !== goalId) return g;
        const updated = fn(g);
        nextPct = goalProgressPercent(updated).totalPct;
        return updated;
      }),
    }));

    const message =
      nextPct >= 100 && prevPct < 100
        ? dict.act6.goalAchievedToast
        : nextPct >= 50 && prevPct < 50
        ? dict.act6.halfwayToast
        : label;

    showToast(message, () => {
      updateVisionBoard((prev) => ({ ...prev, goals: prevSnapshot }));
    });
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !photoTargetGoalId) return;
    try {
      const dataUrl = await compressPhotoFile(file);
      mutateGoal(
        photoTargetGoalId,
        (g) => ({ ...g, photos: [...g.photos, dataUrl].slice(0, 3) }),
        dict.act6.addPhoto
      );
    } catch {
      // ignore invalid image
    }
    setPhotoTargetGoalId(null);
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-8 py-6 sm:py-10 space-y-8">
      {modeTabs}

      <>
          {/* Top Polaroid Collage Strip */}
      {allPhotos.length > 0 && (
        <div className="flex flex-wrap justify-center gap-3 pb-2">
          {allPhotos.map((src, idx) => (
            <div
              key={`${idx}-${src.slice(0, 24)}`}
              className="editorial-card p-1.5 pb-5 shadow-md w-24 sm:w-28"
              style={{ transform: `rotate(${((idx * 5) % 9) - 4}deg)` }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="w-full aspect-[4/5] object-cover rounded-xs" />
            </div>
          ))}
        </div>
      )}

      {/* Header + Global % */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div className="space-y-2">
          <p className="font-num text-xs" style={{ color: "var(--accent-primary)" }}>
            {paceInfo.when}
          </p>
          <h1 className="font-editorial text-4xl sm:text-6xl font-medium leading-[1.04]">
            {dict.act6.titlePrefix} {targetYear}
          </h1>
          <p className="text-sm max-w-xl" style={{ color: "var(--ink-secondary)" }}>
            {vb.lede || dict.act6.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div
            className="editorial-card rounded-2xl px-6 py-3.5 text-center"
            style={{ borderColor: "var(--accent-primary)" }}
          >
            <div className="font-num text-3xl sm:text-4xl font-semibold" style={{ color: "var(--accent-primary)" }}>
              {globalPct} %
            </div>
            <div className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
              {dict.act6.globalProgressLabel}
            </div>
          </div>

          <button
            type="button"
            onClick={() => updateVisionBoard((prev) => ({ ...prev, envelopeOpened: false }))}
            title={dict.act6.reopenEnvelope}
            className="editorial-surface h-11 px-3.5 rounded-xl text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Mail className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{dict.act6.reopenEnvelope}</span>
          </button>
        </div>
      </div>

      {/* 0-100% Wooden/Editorial Progress Ruler + Today Pace Marker */}
      <div className="space-y-2">
        <div
          role="img"
          aria-label={`${globalPct}%`}
          className="relative h-14 rounded-xl px-4 flex flex-col justify-between py-2 editorial-surface overflow-visible"
        >
          <div className="relative h-2.5 rounded-full overflow-hidden" style={{ backgroundColor: "var(--bg-canvas)" }}>
            <motion.div
              className="h-full rounded-full"
              style={{ backgroundColor: "var(--accent-primary)" }}
              initial={{ width: 0 }}
              animate={{ width: `${globalPct}%` }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
          <div className="flex justify-between font-num text-[10px]" style={{ color: "var(--ink-muted)" }}>
            {[0, 20, 40, 60, 80, 100].map((mark) => (
              <span key={mark}>{mark}</span>
            ))}
          </div>
          {paceInfo.yearPct !== null && (
            <div
              className="absolute -bottom-5 -translate-x-1/2 font-num text-[10px] whitespace-nowrap"
              style={{ left: `calc(16px + (100% - 32px) * ${paceInfo.yearPct / 100})`, color: "var(--accent-secondary)" }}
            >
              {dict.act6.todayLabel}
            </div>
          )}
        </div>
        <p className="text-xs pt-3" style={{ color: "var(--ink-secondary)" }}>
          {paceInfo.message}
        </p>
      </div>

      {/* Clickable Taped Daily Sticky Note */}
      <div className="flex justify-center">
        <button
          type="button"
          onClick={() => setNoteIdx((i) => (i + 1) % allNotes.length)}
          title={dict.act6.dailyNoteHint}
          className="editorial-card relative max-w-md w-full rounded-xl px-7 py-5 text-center cursor-pointer transition-transform hover:scale-[1.01] -rotate-[0.6deg]"
        >
          <span
            aria-hidden="true"
            className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-20 h-5 rounded-xs opacity-70"
            style={{ backgroundColor: "var(--bg-surface)", border: "1px solid var(--border-hairline)" }}
          />
          <span className="font-num text-[10px] tracking-[0.14em] block mb-1.5" style={{ color: "var(--ink-muted)" }}>
            {dict.act6.dailyNoteTag}
          </span>
          <span className="font-editorial italic text-2xl leading-snug block" style={{ color: "var(--accent-primary)" }}>
            {allNotes[noteIdx % allNotes.length]}
          </span>
        </button>
      </div>

      {/* Interactive Goal Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {vb.goals.map((g) => {
          const { gaugePct, totalPct } = goalProgressPercent(g);
          const done = totalPct >= 100;
          return (
            <article
              key={g.id}
              className="editorial-card relative rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4"
            >
              {done && (
                <span
                  className="absolute right-4 top-4 px-2.5 py-0.5 rounded-md border-2 font-num text-[11px] font-semibold -rotate-6"
                  style={{ borderColor: "var(--accent-secondary)", color: "var(--accent-secondary)" }}
                >
                  {dict.act6.achievedStamp}
                </span>
              )}

              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-num text-[11px]" style={{ color: "var(--accent-secondary)" }}>
                      {g.categoryLabel}
                    </span>
                    <h2 className="font-editorial text-2xl font-semibold leading-snug mt-0.5">{g.title}</h2>
                  </div>
                  <button
                    type="button"
                    aria-label={dict.act6.editGoal}
                    onClick={() => {
                      setCreatingNew(false);
                      setEditingGoal(g);
                    }}
                    className="p-2 rounded-full editorial-surface cursor-pointer hover:opacity-80 shrink-0"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Card Polaroid Strip */}
                <div className="flex items-center gap-2">
                  {g.photos.map((p, idx) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={idx}
                      src={p}
                      alt=""
                      className="w-14 h-16 object-cover rounded-md border"
                      style={{ borderColor: "var(--border-hairline)" }}
                    />
                  ))}
                  {g.photos.length < 3 && (
                    <button
                      type="button"
                      onClick={() => {
                        setPhotoTargetGoalId(g.id);
                        fileInputRef.current?.click();
                      }}
                      className="h-16 px-3 rounded-md border border-dashed text-[11px] inline-flex items-center gap-1.5 cursor-pointer hover:opacity-80"
                      style={{ borderColor: "var(--border-strong)", color: "var(--ink-muted)" }}
                    >
                      <ImagePlus className="w-3.5 h-3.5" />
                      <span>{dict.act6.addPhoto}</span>
                    </button>
                  )}
                </div>

                {/* Animated SVG Gauge */}
                <div className="editorial-surface rounded-xl py-2 px-3">
                  <GoalGauge gauge={g.gauge} progress={gaugePct} target={g.targetValue} unit={g.unit} />
                </div>

                {/* Counter & Quick + / - Controls */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-num text-sm">
                    <strong className="text-base">{fmtNum(g.currentValue)}</strong>{" "}
                    <span style={{ color: "var(--ink-muted)" }}>
                      / {fmtNum(g.targetValue)} {g.unit}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      aria-label="-"
                      disabled={g.currentValue <= 0}
                      onClick={() =>
                        mutateGoal(
                          g.id,
                          (cur) => ({ ...cur, currentValue: Math.max(0, cur.currentValue - cur.incrementSteps[0]) }),
                          `−${fmtNum(g.incrementSteps[0])} ${g.unit}`
                        )
                      }
                      className="h-8 min-w-8 px-2 rounded-full editorial-surface font-num text-xs cursor-pointer disabled:opacity-35"
                    >
                      −
                    </button>
                    {g.incrementSteps.map((inc) => (
                      <button
                        key={inc}
                        type="button"
                        onClick={() =>
                          mutateGoal(
                            g.id,
                            (cur) => ({ ...cur, currentValue: cur.currentValue + inc }),
                            `+${fmtNum(inc)} ${g.unit}`
                          )
                        }
                        className="h-8 px-2.5 rounded-full font-num text-xs font-semibold cursor-pointer transition-transform active:scale-95"
                        style={{ backgroundColor: "var(--accent-primary)", color: "var(--accent-primary-fg)" }}
                      >
                        +{fmtNum(inc)}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Checkable Concrete Steps */}
                {g.steps.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    <div className="text-[11px] font-medium" style={{ color: "var(--ink-muted)" }}>
                      {dict.act6.stepsTitle}
                    </div>
                    <ul className="space-y-1.5">
                      {g.steps.map((st) => (
                        <li key={st.id}>
                          <button
                            type="button"
                            onClick={() =>
                              mutateGoal(
                                g.id,
                                (cur) => ({
                                  ...cur,
                                  steps: cur.steps.map((s) => (s.id === st.id ? { ...s, done: !s.done } : s)),
                                }),
                                dict.act6.goalUpdatedToast
                              )
                            }
                            className="w-full text-left flex items-start gap-2.5 py-1 text-xs cursor-pointer"
                          >
                            <span
                              className="mt-0.5 w-4 h-4 rounded-xs border flex items-center justify-center shrink-0"
                              style={{
                                borderColor: st.done ? "var(--accent-secondary)" : "var(--border-strong)",
                                backgroundColor: st.done ? "var(--accent-secondary)" : "transparent",
                                color: "#FBF8F2",
                              }}
                            >
                              {st.done && <Check className="w-3 h-3" />}
                            </span>
                            <span
                              style={{
                                color: st.done ? "var(--ink-muted)" : "var(--ink-primary)",
                                textDecoration: st.done ? "line-through" : "none",
                              }}
                            >
                              {st.label}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Card Progress Bar */}
              <div className="flex items-center gap-3 pt-2 border-t" style={{ borderColor: "var(--border-hairline)" }}>
                <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ backgroundColor: "var(--bg-surface)" }}>
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(100, totalPct)}%`,
                      backgroundColor: done ? "var(--accent-secondary)" : "var(--accent-primary)",
                    }}
                  />
                </div>
                <span className="font-num text-xs font-semibold" style={{ color: "var(--accent-primary)" }}>
                  {totalPct} %
                </span>
              </div>
            </article>
          );
        })}
      </div>

      {/* Add Goal + Back to Report */}
      <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
        {vb.goals.length < 8 && (
          <button
            type="button"
            onClick={() => {
              setCreatingNew(true);
              setEditingGoal({
                id: `goal_${Date.now().toString(36)}`,
                categoryLabel: "",
                title: "",
                gauge: "jar",
                currentValue: 0,
                targetValue: 12,
                unit: "",
                incrementSteps: [1],
                photos: [],
                steps: [],
              });
            }}
            className="editorial-surface h-11 px-6 rounded-full text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{dict.act6.addGoal}</span>
          </button>
        )}

        <button
          type="button"
          onClick={onBackToReport}
          className="min-h-[44px] text-sm inline-flex items-center gap-1.5 cursor-pointer hover:underline"
          style={{ color: "var(--ink-secondary)" }}
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{dict.act6.backToReport}</span>
        </button>
      </div>
      </>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handlePhotoUpload}
      />

      {/* Undo Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 editorial-card rounded-full px-5 py-2.5 shadow-xl flex items-center gap-4 text-xs"
          style={{ borderColor: "var(--border-strong)" }}
        >
          <span>{toast.text}</span>
          {toast.undo && (
            <button
              type="button"
              onClick={() => {
                toast.undo?.();
                setToast(null);
              }}
              className="font-semibold underline cursor-pointer"
              style={{ color: "var(--accent-primary)" }}
            >
              {dict.chrome.undo}
            </button>
          )}
        </div>
      )}

      {/* Goal Editor Modal */}
      {editingGoal && (
        <GoalEditorModal
          goal={editingGoal}
          isNew={creatingNew}
          currencyCode={audit.currency}
          onChangeCurrency={setCurrency}
          onClose={() => setEditingGoal(null)}
          onSave={(saved) => {
            updateVisionBoard((prev) => ({
              ...prev,
              goals: creatingNew
                ? [...prev.goals, saved].slice(0, 8)
                : prev.goals.map((g) => (g.id === saved.id ? saved : g)),
            }));
            setEditingGoal(null);
          }}
          onDelete={(id) => {
            updateVisionBoard((prev) => ({
              ...prev,
              goals: prev.goals.filter((g) => g.id !== id),
            }));
            setEditingGoal(null);
          }}
        />
      )}
    </section>
  );
}

interface GoalEditorModalProps {
  goal: VisionGoalCard;
  isNew: boolean;
  currencyCode: string;
  onChangeCurrency: (code: string) => void;
  onClose: () => void;
  onSave: (goal: VisionGoalCard) => void;
  onDelete: (id: string) => void;
}

function GoalEditorModal({ goal, isNew, currencyCode, onChangeCurrency, onClose, onSave, onDelete }: GoalEditorModalProps) {
  const { dict } = useLocale();
  const currencySymbol = formatCurrencySymbol(currencyCode);
  const [tag, setTag] = useState(goal.categoryLabel);
  const [title, setTitle] = useState(goal.title);
  const [gauge, setGauge] = useState<GaugeVariant>(goal.gauge);
  const [cur, setCur] = useState(String(goal.currentValue));
  const [target, setTarget] = useState(String(goal.targetValue));
  const [unit, setUnit] = useState(goal.unit || (goal.gauge === "piggy" ? currencySymbol : ""));
  const [incText, setIncText] = useState(goal.incrementSteps.join(", "));
  const [steps, setSteps] = useState(goal.steps);
  const [stepDraft, setStepDraft] = useState("");
  const [confirmDel, setConfirmDel] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const MAX_VAL = 1_000_000_000_000;
    const parsedTarget = Math.min(MAX_VAL, Math.max(1, Number(target) || 1));
    const safeTarget = gauge === "team" ? Math.min(8, parsedTarget) : parsedTarget;
    const parsedCur = Math.min(MAX_VAL, Math.max(0, Number(cur) || 0));
    const parsedInc = incText
      .split(/[,\s;]+/)
      .map((s) => Number(s.replace(",", ".")))
      .filter((n) => Number.isFinite(n) && n > 0 && n <= MAX_VAL)
      .slice(0, 3);
    const cleanedSteps = steps
      .map((s) => ({ ...s, label: s.label.trim().slice(0, 120) }))
      .filter((s) => s.label.length > 0)
      .slice(0, 8);

    onSave({
      ...goal,
      categoryLabel: tag.trim().slice(0, 40) || dict.act6.formTag,
      title: title.trim().slice(0, 100),
      gauge,
      currentValue: parsedCur,
      targetValue: safeTarget,
      unit: unit.trim().slice(0, 24),
      incrementSteps: parsedInc.length > 0 ? parsedInc : [1],
      steps: cleanedSteps,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(18, 16, 14, 0.56)", backdropFilter: "blur(6px)" }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="editorial-card w-full max-w-lg max-h-[88dvh] overflow-y-auto rounded-2xl p-6 space-y-4 shadow-2xl"
        style={{ borderColor: "var(--border-strong)" }}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-editorial text-3xl font-medium">
            {isNew ? dict.act6.newGoalTitle : dict.act6.editGoal}
          </h2>
          <button type="button" onClick={onClose} aria-label={dict.chrome.close} className="p-1.5 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-medium">{dict.act6.formTag}</label>
            <input value={tag} onChange={(e) => setTag(e.target.value)} maxLength={40} className="editorial-input w-full rounded-xl px-3 py-2 text-sm" />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium">{dict.act6.formGauge}</label>
            <select
              value={gauge}
              onChange={(e) => setGauge(e.target.value as GaugeVariant)}
              className="editorial-input w-full rounded-xl px-3 py-2 text-sm"
            >
              {GAUGE_KEYS.map((gk) => (
                <option key={gk} value={gk}>
                  {dict.act6.gauges[gk]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium">{dict.act6.formTitle}</label>
          <input required value={title} onChange={(e) => setTitle(e.target.value)} maxLength={100} className="editorial-input w-full rounded-xl px-3 py-2 text-sm" />
        </div>

        {gauge === "piggy" && (
          <div className="flex flex-wrap items-center justify-between gap-2 editorial-surface rounded-xl px-3.5 py-2.5">
            <span className="text-xs font-medium" style={{ color: "var(--ink-secondary)" }}>
              {dict.act1.currencyLabel}
            </span>
            <CurrencyPicker
              value={currencyCode}
              compact
              onChange={(code) => {
                onChangeCurrency(code);
                setUnit(formatCurrencySymbol(code));
              }}
            />
          </div>
        )}

        <div className="grid grid-cols-3 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-medium">{dict.act6.formCurrent}</label>
            <input type="number" min={0} value={cur} onChange={(e) => setCur(e.target.value)} className="editorial-input w-full rounded-xl px-3 py-2 text-sm font-num" />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium">{dict.act6.formTarget}</label>
            <input type="number" min={1} max={gauge === "team" ? 8 : undefined} value={target} onChange={(e) => setTarget(e.target.value)} className="editorial-input w-full rounded-xl px-3 py-2 text-sm font-num" />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium">{dict.act6.formUnit}</label>
            <input value={unit} onChange={(e) => setUnit(e.target.value)} maxLength={24} placeholder={currencySymbol} className="editorial-input w-full rounded-xl px-3 py-2 text-sm" />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium">{dict.act6.formIncrements}</label>
          <input value={incText} onChange={(e) => setIncText(e.target.value)} className="editorial-input w-full rounded-xl px-3 py-2 text-sm font-num" />
        </div>

        <div className="space-y-2">
          <label className="text-xs font-medium block">{dict.act6.formSteps}</label>
          {steps.map((s) => (
            <div key={s.id} className="flex items-center gap-2">
              <input
                value={s.label}
                maxLength={120}
                onChange={(e) =>
                  setSteps((prev) => prev.map((x) => (x.id === s.id ? { ...x, label: e.target.value } : x)))
                }
                className="editorial-input flex-1 rounded-lg px-3 py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={() => setSteps((prev) => prev.filter((x) => x.id !== s.id))}
                className="p-1.5 cursor-pointer"
                style={{ color: "var(--ink-muted)" }}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
          {steps.length < 8 && (
            <div className="flex gap-2">
              <input
                value={stepDraft}
                onChange={(e) => setStepDraft(e.target.value)}
                placeholder={dict.act6.addStep}
                className="editorial-input flex-1 rounded-lg px-3 py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  if (!stepDraft.trim()) return;
                  setSteps((prev) => [...prev, { id: `st_${Date.now().toString(36)}`, label: stepDraft.trim().slice(0, 120), done: false }]);
                  setStepDraft("");
                }}
                className="editorial-surface px-3 py-1.5 rounded-lg text-xs cursor-pointer"
              >
                +
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between pt-3 border-t" style={{ borderColor: "var(--border-hairline)" }}>
          {!isNew ? (
            !confirmDel ? (
              <button
                type="button"
                onClick={() => setConfirmDel(true)}
                className="text-xs inline-flex items-center gap-1 cursor-pointer"
                style={{ color: "var(--danger)" }}
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{dict.chrome.delete}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onDelete(goal.id)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                style={{ backgroundColor: "var(--danger)", color: "#FBF8F2" }}
              >
                {dict.act6.confirmDeleteGoal}
              </button>
            )
          ) : (
            <span />
          )}

          <div className="flex items-center gap-2">
            <button type="button" onClick={onClose} className="editorial-surface px-4 py-2 rounded-xl text-xs cursor-pointer">
              {dict.chrome.cancel}
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-xs font-semibold cursor-pointer"
              style={{ backgroundColor: "var(--accent-primary)", color: "var(--accent-primary-fg)" }}
            >
              {dict.chrome.save}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
