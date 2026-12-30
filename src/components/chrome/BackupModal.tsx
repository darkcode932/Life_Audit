"use client";

import React, { useRef, useState } from "react";
import { Download, Layers, Trash2, Upload, X } from "lucide-react";
import { useLocale } from "@/lib/i18n/useLocale";
import { useAuditStore } from "@/lib/state/useAuditStore";
import { buildBackupFileContent } from "@/lib/storage";
import { MAX_IMPORT_BYTES } from "@/lib/validation";

interface BackupModalProps {
  open: boolean;
  onClose: () => void;
}

export function BackupModal({ open, onClose }: BackupModalProps) {
  const { dict } = useLocale();
  const { audit, importBackupText, attachPreviousYearText, wipeDevice } = useAuditStore();
  const [feedback, setFeedback] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [confirmWipe, setConfirmWipe] = useState(false);
  const importRef = useRef<HTMLInputElement>(null);
  const overlayRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const handleExport = () => {
    const { filename, content } = buildBackupFileContent(audit);
    const blob = new Blob([content], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>, mode: "restore" | "overlay") => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > MAX_IMPORT_BYTES) {
      setFeedback({
        kind: "err",
        text: `${dict.backupModal.importErrorPrefix} ${dict.backupModal.errors.FILE_TOO_LARGE}`,
      });
      return;
    }
    const text = await file.text();
    if (mode === "restore") {
      const res = importBackupText(text);
      if (res.ok) setFeedback({ kind: "ok", text: dict.backupModal.importSuccess });
      else
        setFeedback({
          kind: "err",
          text: `${dict.backupModal.importErrorPrefix} ${dict.backupModal.errors[res.code]}`,
        });
    } else {
      const res = attachPreviousYearText(text);
      if (res.ok) setFeedback({ kind: "ok", text: `${dict.backupModal.overlaySuccess} (${res.year})` });
      else
        setFeedback({
          kind: "err",
          text: `${dict.backupModal.importErrorPrefix} ${dict.backupModal.errors[res.code]}`,
        });
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="backup-modal-title"
      className="no-print fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(18, 16, 14, 0.56)", backdropFilter: "blur(6px)" }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="editorial-card w-full max-w-md rounded-2xl p-6 sm:p-7 space-y-5 shadow-2xl"
        style={{ borderColor: "var(--border-strong)" }}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="backup-modal-title" className="font-editorial text-3xl font-medium">
              {dict.backupModal.title}
            </h2>
            <p className="text-xs leading-relaxed mt-1.5" style={{ color: "var(--ink-secondary)" }}>
              {dict.backupModal.lead}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={dict.chrome.close}
            className="p-1.5 rounded-full cursor-pointer hover:opacity-75"
            style={{ color: "var(--ink-muted)" }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={handleExport}
            className="w-full py-2.5 px-4 rounded-xl text-sm font-medium flex items-center justify-center gap-2 cursor-pointer transition-opacity hover:opacity-90"
            style={{ backgroundColor: "var(--accent-primary)", color: "var(--accent-primary-fg)" }}
          >
            <Download className="w-4 h-4" />
            <span>{dict.backupModal.exportBtn}</span>
          </button>

          <button
            type="button"
            onClick={() => importRef.current?.click()}
            className="editorial-surface w-full py-2.5 px-4 rounded-xl text-sm font-medium flex items-center justify-center gap-2 cursor-pointer hover:opacity-90"
          >
            <Upload className="w-4 h-4" />
            <span>{dict.backupModal.importBtn}</span>
          </button>

          <button
            type="button"
            onClick={() => overlayRef.current?.click()}
            className="editorial-surface w-full py-2.5 px-4 rounded-xl text-sm font-medium flex items-center justify-center gap-2 cursor-pointer hover:opacity-90"
          >
            <Layers className="w-4 h-4" />
            <span>{dict.backupModal.importOverlayBtn}</span>
          </button>

          <input
            ref={importRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => handleFileChange(e, "restore")}
          />
          <input
            ref={overlayRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => handleFileChange(e, "overlay")}
          />
        </div>

        {feedback && (
          <p
            className="text-xs rounded-lg px-3 py-2"
            style={{
              backgroundColor: "var(--bg-surface)",
              color: feedback.kind === "ok" ? "var(--accent-secondary)" : "var(--danger)",
            }}
          >
            {feedback.text}
          </p>
        )}

        <div className="pt-4 border-t space-y-2.5" style={{ borderColor: "var(--border-hairline)" }}>
          <div className="text-xs font-medium" style={{ color: "var(--ink-primary)" }}>
            {dict.backupModal.resetTitle}
          </div>
          <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
            {dict.backupModal.resetLead}
          </p>
          {!confirmWipe ? (
            <button
              type="button"
              onClick={() => setConfirmWipe(true)}
              className="text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer hover:underline"
              style={{ color: "var(--danger)" }}
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{dict.backupModal.resetBtn}</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  wipeDevice();
                  setConfirmWipe(false);
                  onClose();
                }}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer"
                style={{ backgroundColor: "var(--danger)", color: "#FBF8F2" }}
              >
                {dict.backupModal.resetConfirmBtn}
              </button>
              <button
                type="button"
                onClick={() => setConfirmWipe(false)}
                className="px-3 py-2 rounded-lg text-xs cursor-pointer"
                style={{ color: "var(--ink-secondary)" }}
              >
                {dict.chrome.cancel}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
