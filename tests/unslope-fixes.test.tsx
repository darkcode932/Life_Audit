import React from "react";
import { describe, expect, it, beforeEach } from "vitest";
import { act, render, renderHook, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AuditProvider, extractExplicitTarget, useAuditStore } from "@/lib/state/useAuditStore";
import { LocaleProvider } from "@/lib/i18n/useLocale";
import { ThemeProvider } from "@/lib/theme/useTheme";
import { createDefaultAudit } from "@/lib/defaults";
import { MAX_IMPORT_BYTES, parseAndValidateImportText } from "@/lib/validation";
import { buildOrganicRingPath } from "@/components/wheel/geometry";
import { Act6VisionBoard } from "@/components/acts/Act6VisionBoard";
import { loadAuditState } from "@/lib/storage";

function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <LocaleProvider>
        <AuditProvider>{children}</AuditProvider>
      </LocaleProvider>
    </ThemeProvider>
  );
}

describe("Unslope Critical Fixes Regression Suite", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("Bug #4: fresh audit domains start unrated (null), never prefilled with 5 -> 7", () => {
    const fresh = createDefaultAudit(2026);
    for (const d of fresh.domains) {
      expect(d.currentScore).toBeNull();
      expect(d.targetScore).toBeNull();
    }
  });

  it("Bug #5: extractExplicitTarget ignores clock times like 23 h and extracts real money/counts", () => {
    expect(extractExplicitTarget("Me coucher avant 23 h en semaine", false)).toBeNull();
    expect(extractExplicitTarget("Me coucher avant 23 h en semaine", true)).toBeNull();
    expect(extractExplicitTarget("Me lever à 6h30 tous les matins en 2027", false)).toBeNull();
    expect(extractExplicitTarget("Épargner 10 Millions F CFA", true)).toBe(10_000_000);
    expect(extractExplicitTarget("Lancer un projet avec 3M", true)).toBe(3_000_000);
    expect(extractExplicitTarget("Mettre 500 000 F CFA de côté", true)).toBe(500_000);
    expect(extractExplicitTarget("Lire 12 livres cette année", false)).toBe(12);
    expect(extractExplicitTarget("Faire 80 séances de sport", false)).toBe(80);
  });

  it("Bug #2: MAX_IMPORT_BYTES supports 5 MB backups including embedded photos and validates nullable scores", () => {
    expect(MAX_IMPORT_BYTES).toBe(5 * 1024 * 1024);
    const audit = createDefaultAudit(2026);
    const parsed = parseAndValidateImportText(JSON.stringify(audit));
    expect(parsed.ok).toBe(true);
  });

  it("Bug #3: restoring a backup after corrupted storage persists immediately across reload", async () => {
    // Seed corrupted data in localStorage using the exact STORAGE_KEYS.state key
    localStorage.setItem("life_audit:v1:state", "{corrupted-not-valid-json");

    const validBackup = createDefaultAudit(2026);
    validBackup.userName = "RusselRestored";
    validBackup.domains[0].currentScore = 8;

    const { result } = renderHook(() => useAuditStore(), { wrapper: Providers });

    await waitFor(() => expect(result.current.storageCorrupted).toBe(true));

    await act(async () => {
      const res = result.current.importBackupText(JSON.stringify(validBackup));
      expect(res.ok).toBe(true);
    });

    await waitFor(async () => {
      const reloaded = await loadAuditState();
      expect(reloaded.kind).toBe("ready");
      if (reloaded.kind === "ready") {
        expect(reloaded.data.userName).toBe("RusselRestored");
        expect(reloaded.data.domains[0].currentScore).toBe(8);
      }
    });
  });

  it("Bug #1: startFreshAudit snapshots previous audit and undoFreshAudit restores it completely", async () => {
    const { result } = renderHook(() => useAuditStore(), { wrapper: Providers });

    await waitFor(() => expect(result.current.hydrated).toBe(true));

    act(() => {
      result.current.setUserName("Awa");
      result.current.updateDomain("health", { currentScore: 9 });
    });

    act(() => {
      result.current.startFreshAudit(2026);
    });

    expect(result.current.audit.userName).toBe("");
    expect(result.current.canUndoFreshAudit).toBe(true);

    act(() => {
      result.current.undoFreshAudit();
    });

    expect(result.current.audit.userName).toBe("Awa");
    expect(result.current.audit.domains.find((d) => d.id === "health")?.currentScore).toBe(9);
  });

  it("Organic tree-ring geometry produces smooth closed cubic spline even with unrated domains", () => {
    const path = buildOrganicRingPath([null, 8, 4, null, 7, 6, 9, 5], 230, 230, 148, 1);
    expect(path.startsWith("M ")).toBe(true);
    expect(path.includes("C ")).toBe(true);
    expect(path.endsWith(" Z")).toBe(true);
  });

  it("Vision Board renders Mosaic Studio tab immediately even before opening the envelope (mobile & desktop)", async () => {
    const user = userEvent.setup();
    render(
      <Providers>
        <Act6VisionBoard onBackToReport={() => {}} />
      </Providers>
    );

    const mosaicTab = await screen.findByRole("tab", { name: /Mosaïque/i });
    await user.click(mosaicTab);

    expect(await screen.findByText(/Studio Mosaïque/i)).toBeTruthy();
  });
});
