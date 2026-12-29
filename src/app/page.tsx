"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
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

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function HomePage() {
  const { currentAct, setAct, initVisionBoardFromAudit } = useAuditStore();
  const { dict } = useLocale();
  const [backupOpen, setBackupOpen] = useState(false);

  const openVisionBoard = () => {
    initVisionBoardFromAudit(dict);
    setAct(6);
  };

  return (
    <div className="min-h-dvh flex flex-col">
      <TopBar onOpenBackup={() => setBackupOpen(true)} onOpenVisionBoard={openVisionBoard} />

      <main className="flex-1 w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentAct}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.38, ease: EASE }}
          >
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
              <Act3TargetProjection onBack={() => setAct(2)} onNext={() => setAct(4)} />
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
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer />

      <BackupModal open={backupOpen} onClose={() => setBackupOpen(false)} />
    </div>
  );
}
