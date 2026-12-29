"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Download,
  ImagePlus,
  Monitor,
  Smartphone,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useLocale } from "@/lib/i18n/useLocale";
import { useAuditStore } from "@/lib/state/useAuditStore";
import {
  MOSAIC_PREVIEW_DIMENSIONS,
  exportMosaicWallpaperPng,
  renderMosaicToCanvas,
  type MosaicFormat,
  type MosaicTheme,
} from "@/lib/export/mosaicGenerator";

interface LoadedPhoto {
  id: string;
  src: string;
  isObjectUrl: boolean;
  img: HTMLImageElement;
}

const MAX_MOSAIC_PHOTOS = 24;

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Image load error"));
    img.src = src;
  });
}

export function MosaicWallpaperStudio() {
  const { dict } = useLocale();
  const { audit } = useAuditStore();

  const targetYear = audit.auditYear + 1;
  const goalPhotos = useMemo(
    () => (audit.visionBoard?.goals ?? []).flatMap((g) => g.photos),
    [audit.visionBoard?.goals]
  );

  const defaultKeywords = useMemo(() => {
    const fromPriorities = audit.priorities
      .map((p) => {
        const d = audit.domains.find((x) => x.id === p.domainId);
        if (!d) return "";
        if (d.isCustom && d.customLabel) return d.customLabel;
        return dict.domains[d.id as keyof typeof dict.domains] ?? d.id;
      })
      .filter(Boolean)
      .slice(0, 4);
    if (fromPriorities.length > 0) return fromPriorities.join(" · ");
    return dict.mosaic.defaultKeywords;
  }, [audit.priorities, audit.domains, dict]);

  const [photos, setPhotos] = useState<LoadedPhoto[]>([]);
  const [format, setFormat] = useState<MosaicFormat>("pc");
  const [theme, setTheme] = useState<MosaicTheme>("night");
  const [title, setTitle] = useState("vision board");
  const [mantra, setMantra] = useState(audit.mantraNextYear || dict.mosaic.defaultMantra);
  const [keywords, setKeywords] = useState(defaultKeywords);
  const [dragging, setDragging] = useState(false);
  const [exporting, setExporting] = useState<MosaicFormat | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const photosRef = useRef<LoadedPhoto[]>([]);

  useEffect(() => {
    photosRef.current = photos;
  }, [photos]);

  // Clean up object URLs on unmount
  useEffect(() => {
    return () => {
      for (const p of photosRef.current) {
        if (p.isObjectUrl) URL.revokeObjectURL(p.src);
      }
    };
  }, []);

  // Re-render live preview canvas whenever photos or settings change
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    renderMosaicToCanvas(
      canvas,
      photos.map((p) => p.img),
      { format, theme, year: targetYear, title, mantra, keywords },
      MOSAIC_PREVIEW_DIMENSIONS[format]
    );
  }, [photos, format, theme, targetYear, title, mantra, keywords]);

  const addFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList).filter((f) => f.type.startsWith("image/"));
    if (files.length === 0) return;

    const remaining = MAX_MOSAIC_PHOTOS - photos.length;
    const toAdd = files.slice(0, Math.max(0, remaining));
    const loaded: LoadedPhoto[] = [];

    for (const file of toAdd) {
      const url = URL.createObjectURL(file);
      try {
        const img = await loadImageElement(url);
        loaded.push({
          id: `mp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
          src: url,
          isObjectUrl: true,
          img,
        });
      } catch {
        URL.revokeObjectURL(url);
      }
    }

    if (loaded.length > 0) {
      setPhotos((prev) => [...prev, ...loaded].slice(0, MAX_MOSAIC_PHOTOS));
    }
  };

  const importGoalPhotos = async () => {
    if (goalPhotos.length === 0) return;
    const existingSrcs = new Set(photos.map((p) => p.src));
    const remaining = MAX_MOSAIC_PHOTOS - photos.length;
    const candidates = goalPhotos.filter((s) => !existingSrcs.has(s)).slice(0, Math.max(0, remaining));
    const loaded: LoadedPhoto[] = [];
    for (const src of candidates) {
      try {
        const img = await loadImageElement(src);
        loaded.push({
          id: `gp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
          src,
          isObjectUrl: false,
          img,
        });
      } catch {
        // skip invalid data url
      }
    }
    if (loaded.length > 0) {
      setPhotos((prev) => [...prev, ...loaded].slice(0, MAX_MOSAIC_PHOTOS));
    }
  };

  const removePhoto = (id: string) => {
    setPhotos((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target?.isObjectUrl) URL.revokeObjectURL(target.src);
      return prev.filter((p) => p.id !== id);
    });
  };

  const movePhoto = (index: number, delta: -1 | 1) => {
    setPhotos((prev) => {
      const nextIdx = index + delta;
      if (nextIdx < 0 || nextIdx >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(nextIdx, 0, item);
      return copy;
    });
  };

  const clearAll = () => {
    for (const p of photos) {
      if (p.isObjectUrl) URL.revokeObjectURL(p.src);
    }
    setPhotos([]);
  };

  const handleDownload = (targetFormat: MosaicFormat) => {
    if (photos.length === 0) return;
    setExporting(targetFormat);
    requestAnimationFrame(() => {
      try {
        exportMosaicWallpaperPng(
          photos.map((p) => p.img),
          { format: targetFormat, theme, year: targetYear, title, mantra, keywords }
        );
      } finally {
        setExporting(null);
      }
    });
  };

  return (
    <div className="space-y-8">
      {/* Intro & Upload Dropzone */}
      <div className="editorial-card rounded-2xl p-5 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <h2 className="font-editorial text-2xl sm:text-3xl font-medium">
              {dict.mosaic.studioTitle}
            </h2>
            <p className="text-xs sm:text-sm" style={{ color: "var(--ink-secondary)" }}>
              {dict.mosaic.studioLead}
            </p>
          </div>
          <span
            className="font-num text-xs px-3 py-1 rounded-full self-start sm:self-center"
            style={{ backgroundColor: "var(--bg-surface)", color: "var(--ink-secondary)" }}
          >
            {photos.length} / {MAX_MOSAIC_PHOTOS} {dict.mosaic.photosUnit}
          </span>
        </div>

        {/* Multi-file dropzone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            if (e.dataTransfer.files?.length) {
              void addFiles(e.dataTransfer.files);
            }
          }}
          className="rounded-2xl border-2 border-dashed p-6 sm:p-8 text-center transition-colors space-y-3"
          style={{
            borderColor: dragging ? "var(--accent-primary)" : "var(--border-strong)",
            backgroundColor: dragging ? "var(--bg-surface)" : "transparent",
          }}
        >
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              disabled={photos.length >= MAX_MOSAIC_PHOTOS}
              onClick={() => fileInputRef.current?.click()}
              className="h-11 px-5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer disabled:opacity-40 hover:opacity-90"
              style={{ backgroundColor: "var(--accent-primary)", color: "var(--accent-primary-fg)" }}
            >
              <ImagePlus className="w-4 h-4" />
              <span>{dict.mosaic.uploadBtn}</span>
            </button>

            {goalPhotos.length > 0 && (
              <button
                type="button"
                disabled={photos.length >= MAX_MOSAIC_PHOTOS}
                onClick={() => void importGoalPhotos()}
                className="editorial-surface h-11 px-4 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40 hover:opacity-85"
              >
                <Sparkles className="w-3.5 h-3.5" style={{ color: "var(--accent-primary)" }} />
                <span>{dict.mosaic.importFromGoalsBtn}</span>
              </button>
            )}

            {photos.length > 0 && (
              <button
                type="button"
                onClick={clearAll}
                className="editorial-surface h-11 px-3.5 rounded-xl text-xs inline-flex items-center gap-1.5 cursor-pointer hover:opacity-85"
                style={{ color: "var(--danger)" }}
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{dict.mosaic.clearAllBtn}</span>
              </button>
            )}
          </div>
          <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
            {dict.mosaic.dropHint}
          </p>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.length) {
                void addFiles(e.target.files);
              }
              e.target.value = "";
            }}
          />
        </div>

        {/* Uploaded photo strip with reorder & remove */}
        {photos.length > 0 && (
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2.5 pt-1">
            {photos.map((p, idx) => (
              <div
                key={p.id}
                className="group relative rounded-lg overflow-hidden border aspect-[3/4]"
                style={{ borderColor: "var(--border-hairline)", backgroundColor: "var(--bg-surface)" }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.src} alt="" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => removePhoto(p.id)}
                  aria-label={dict.chrome.delete}
                  className="absolute top-1 right-1 w-6 h-6 rounded-full flex items-center justify-center cursor-pointer opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
                  style={{ backgroundColor: "rgba(12, 11, 10, 0.82)", color: "#FBF8F2" }}
                >
                  <X className="w-3 h-3" />
                </button>
                <div className="absolute bottom-1 inset-x-1 flex items-center justify-between opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => movePhoto(idx, -1)}
                    aria-label={dict.chrome.previous}
                    className="w-5 h-5 rounded-full flex items-center justify-center cursor-pointer disabled:opacity-30"
                    style={{ backgroundColor: "rgba(12, 11, 10, 0.82)", color: "#FBF8F2" }}
                  >
                    <ArrowLeft className="w-2.5 h-2.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === photos.length - 1}
                    onClick={() => movePhoto(idx, 1)}
                    aria-label={dict.chrome.next}
                    className="w-5 h-5 rounded-full flex items-center justify-center cursor-pointer disabled:opacity-30"
                    style={{ backgroundColor: "rgba(12, 11, 10, 0.82)", color: "#FBF8F2" }}
                  >
                    <ArrowRight className="w-2.5 h-2.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Customizer + Live Preview Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Controls Column */}
        <div className="lg:col-span-4 editorial-card rounded-2xl p-5 sm:p-6 space-y-5">
          {/* Format Toggle */}
          <div className="space-y-2">
            <label className="text-xs font-medium block" style={{ color: "var(--ink-secondary)" }}>
              {dict.mosaic.formatLabel}
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setFormat("pc")}
                className="h-11 rounded-xl border text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                style={{
                  borderColor: format === "pc" ? "var(--accent-primary)" : "var(--border-hairline)",
                  backgroundColor: format === "pc" ? "var(--bg-surface)" : "transparent",
                  color: format === "pc" ? "var(--accent-primary)" : "var(--ink-secondary)",
                }}
              >
                <Monitor className="w-3.5 h-3.5" />
                <span>{dict.mosaic.formatPc}</span>
              </button>
              <button
                type="button"
                onClick={() => setFormat("mobile")}
                className="h-11 rounded-xl border text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                style={{
                  borderColor: format === "mobile" ? "var(--accent-primary)" : "var(--border-hairline)",
                  backgroundColor: format === "mobile" ? "var(--bg-surface)" : "transparent",
                  color: format === "mobile" ? "var(--accent-primary)" : "var(--ink-secondary)",
                }}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>{dict.mosaic.formatMobile}</span>
              </button>
            </div>
          </div>

          {/* Style Theme */}
          <div className="space-y-2">
            <label className="text-xs font-medium block" style={{ color: "var(--ink-secondary)" }}>
              {dict.mosaic.themeLabel}
            </label>
            <div className="grid grid-cols-1 gap-2">
              {(["night", "paper", "pure"] as MosaicTheme[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTheme(t)}
                  className="px-3.5 py-2.5 rounded-xl border text-left text-xs font-medium flex items-center justify-between cursor-pointer transition-colors"
                  style={{
                    borderColor: theme === t ? "var(--accent-primary)" : "var(--border-hairline)",
                    backgroundColor: theme === t ? "var(--bg-surface)" : "transparent",
                    color: theme === t ? "var(--ink-primary)" : "var(--ink-secondary)",
                  }}
                >
                  <span>{dict.mosaic.themes[t]}</span>
                  <span
                    className="w-4 h-4 rounded-full border"
                    style={{
                      backgroundColor: t === "paper" ? "#F7F3EC" : "#0E0D0C",
                      borderColor: t === "night" ? "#D99B52" : t === "paper" ? "#B55D3C" : "#666",
                    }}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Centerpiece Wording (hidden when pure) */}
          {theme !== "pure" && (
            <div className="space-y-3 pt-1">
              <div className="space-y-1">
                <label className="text-xs font-medium block" style={{ color: "var(--ink-secondary)" }}>
                  {dict.mosaic.titleInputLabel}
                </label>
                <input
                  value={title}
                  maxLength={40}
                  onChange={(e) => setTitle(e.target.value)}
                  className="editorial-input w-full rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium block" style={{ color: "var(--ink-secondary)" }}>
                  {dict.mosaic.mantraInputLabel}
                </label>
                <input
                  value={mantra}
                  maxLength={80}
                  onChange={(e) => setMantra(e.target.value)}
                  className="editorial-input w-full rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium block" style={{ color: "var(--ink-secondary)" }}>
                  {dict.mosaic.keywordsInputLabel}
                </label>
                <input
                  value={keywords}
                  maxLength={90}
                  onChange={(e) => setKeywords(e.target.value)}
                  className="editorial-input w-full rounded-xl px-3 py-2 text-xs font-num"
                />
              </div>
            </div>
          )}

          {/* Export Buttons */}
          <div className="space-y-2.5 pt-2 border-t" style={{ borderColor: "var(--border-hairline)" }}>
            <button
              type="button"
              disabled={photos.length === 0 || exporting !== null}
              onClick={() => handleDownload("pc")}
              className="w-full h-11 px-4 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 hover:opacity-90"
              style={{ backgroundColor: "var(--accent-primary)", color: "var(--accent-primary-fg)" }}
            >
              <Download className="w-3.5 h-3.5" />
              <span>{exporting === "pc" ? dict.mosaic.exporting : dict.mosaic.downloadPcBtn}</span>
            </button>
            <button
              type="button"
              disabled={photos.length === 0 || exporting !== null}
              onClick={() => handleDownload("mobile")}
              className="w-full h-11 px-4 rounded-xl editorial-surface text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 hover:opacity-85"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{exporting === "mobile" ? dict.mosaic.exporting : dict.mosaic.downloadMobileBtn}</span>
            </button>
          </div>
        </div>

        {/* Live Canvas Preview Column */}
        <div className="lg:col-span-8 editorial-card rounded-2xl p-4 sm:p-6 space-y-3">
          <div className="flex items-center justify-between text-xs" style={{ color: "var(--ink-muted)" }}>
            <span>{dict.mosaic.previewLabel}</span>
            <span className="font-num">
              {format === "pc" ? "3840 × 2160 (16:9)" : "1440 × 2560 (9:16)"}
            </span>
          </div>

          <div
            className="w-full rounded-xl overflow-hidden flex items-center justify-center p-2 sm:p-4"
            style={{ backgroundColor: "var(--bg-surface)", minHeight: "320px" }}
          >
            {photos.length === 0 ? (
              <div className="text-center py-14 px-4 space-y-2 max-w-sm">
                <p className="font-editorial text-2xl">{dict.mosaic.emptyTitle}</p>
                <p className="text-xs leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                  {dict.mosaic.emptyLead}
                </p>
              </div>
            ) : (
              <canvas
                ref={canvasRef}
                className="rounded-lg shadow-xl max-w-full h-auto"
                style={{
                  maxHeight: format === "mobile" ? "640px" : "460px",
                  width: "auto",
                }}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
