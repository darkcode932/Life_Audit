"use client";

import React, { useState } from "react";
import { X } from "lucide-react";
import { useAuditStore } from "@/lib/state/useAuditStore";
import { useLocale } from "@/lib/i18n/useLocale";
import { TopBar } from "@/components/chrome/TopBar";
import { Footer } from "@/components/chrome/Footer";
import { BackupModal } from "@/components/chrome/BackupModal";
import { Act0Threshold } from "@/components/acts/Act0Threshold";
import { Act1PresentWheel } from "@/components/acts/Act1PresentWheel";
import { Act2EnergyAudit } from "@/components/acts/Act2EnergyAudit";
import { Act3TargetProjection } from "@/components/acts/Act3TargetProjection";
import { Act4SeasonsPriorities } from "@/components/acts/Act4SeasonsPriorities";
import { Act5FinalReport } from "@/components/acts/Act5FinalReport";
import { Act6VisionBoard } from "@/components/acts/Act6VisionBoard";

export default function HomePage() {
  const {
    currentAct,
    setAct,
    initVisionBoardFromAudit,
    canUndoFreshAudit,
    undoFreshAudit,
    dismissUndoFreshAudit,
  } = useAuditStore();
  const { dict } = useLocale();
  const [backupOpen, setBackupOpen] = useState(false);

  const openVisionBoard = () => {
    initVisionBoardFromAudit(dict);
    setAct(6);
  };

  return (
    <div className="min-h-dvh flex flex-col">
      <TopBar onOpenBackup={() => setBackupOpen(true)} onOpenVisionBoard={openVisionBoard} />

      <main className="flex-1 w-full pb-16 md:pb-0">
        {currentAct === 0 && (
          <Act0Threshold
            onNext={() => setAct(1)}
            onOpenBackup={() => setBackupOpen(true)}
            onOpenVisionBoard={openVisionBoard}
          />
        )}
        {currentAct === 1 && (
          <Act1PresentWheel onBack={() => setAct(0)} onNext={() => setAct(2)} />
        )}
        {currentAct === 2 && (
          <Act2EnergyAudit onBack={() => setAct(1)} onNext={() => setAct(3)} />
        )}
        {currentAct === 3 && (
          <Act3TargetProjection onBack={() => setAct(2)} onNext={() => setAct(5)} />
        )}
        {currentAct === 4 && (
          <Act4SeasonsPriorities onBack={() => setAct(3)} onNext={() => setAct(5)} />
        )}
        {currentAct === 5 && (
          <Act5FinalReport
            onEdit={() => setAct(1)}
            onOpenVisionBoard={openVisionBoard}
            onOpenBackup={() => setBackupOpen(true)}
          />
        )}
        {currentAct === 6 && <Act6VisionBoard onBackToReport={() => setAct(5)} />}
      </main>

      {/* Safe Undo Banner when starting a fresh audit */}
      {canUndoFreshAudit && (
        <div
          role="status"
          className="no-print fixed bottom-18 md:bottom-6 left-1/2 -translate-x-1/2 z-40 editorial-card rounded-xl px-4 py-3 shadow-xl flex items-center gap-4 text-sm max-w-[92vw]"
          style={{ borderColor: "var(--border-strong)" }}
        >
          <span>{dict.threshold.freshAuditUndoToast}</span>
          <button
            type="button"
            onClick={undoFreshAudit}
            className="min-h-[36px] px-2 font-semibold underline cursor-pointer shrink-0"
            style={{ color: "var(--accent-primary)" }}
          >
            {dict.chrome.undo}
          </button>
          <button
            type="button"
            onClick={dismissUndoFreshAudit}
            aria-label={dict.chrome.close}
            className="p-1 cursor-pointer shrink-0"
            style={{ color: "var(--ink-muted)" }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <Footer />

      <BackupModal open={backupOpen} onClose={() => setBackupOpen(false)} />
    </div>
  );
}
