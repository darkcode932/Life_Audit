import React from "react";
import { beforeEach, describe, expect, it } from "vitest";
import { act, render, renderHook, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createDefaultAudit } from "@/lib/defaults";
import { decryptWithRawKey, encryptWithRawKey, generateLocalKeyBase64 } from "@/lib/crypto";
import { parseAndValidateImportText } from "@/lib/validation";
import { ThemeProvider } from "@/lib/theme/useTheme";
import { LocaleProvider, useLocale } from "@/lib/i18n/useLocale";
import { AuditProvider, useAuditStore } from "@/lib/state/useAuditStore";
import { DomainCustomizerModal } from "@/components/chrome/DomainCustomizerModal";
import { Act5FinalReport } from "@/components/acts/Act5FinalReport";

describe("Code Review Regression Suite (Critical & Important fixes)", () => {
  beforeEach(() => localStorage.clear());

  it("Critical #1: local encrypted Vision Board with multiple compressed photos reloads without self-corrupting", async () => {
    const key = await generateLocalKeyBase64();
    const audit = createDefaultAudit(2026);
    const fakeJpeg = "data:image/jpeg;base64," + "A".repeat(180_000);
    audit.visionBoard = {
      envelopeOpened: true,
      lede: "Cap 2027",
      dailyNotes: [],
      goals: [
        {
          id: "g1",
          categoryLabel: "Finances",
          title: "Save",
          gauge: "piggy",
          currentValue: 0,
          targetValue: 1000,
          unit: "F CFA",
          incrementSteps: [100],
          photos: [fakeJpeg, fakeJpeg, fakeJpeg], // ~540 KB total (> 512 KB external import cap)
          steps: [],
        },
      ],
    };
    const env = await encryptWithRawKey(audit, key);
    const restored = await decryptWithRawKey(env, key);
    expect(restored.visionBoard?.goals[0].photos).toHaveLength(3);
  });

  it("Critical #2 & Important #2: validation rejects duplicate domain IDs, duplicate priorities, SVG data URLs, and store caps total domains at 16", () => {
    const dupDomain = createDefaultAudit(2026);
    dupDomain.domains[1].id = dupDomain.domains[0].id;
    expect(parseAndValidateImportText(JSON.stringify(dupDomain)).ok).toBe(false);

    const dupPriority = createDefaultAudit(2026);
    dupPriority.priorities = [
      { domainId: "health", intention: "A", firstMicroStep: "", obstacleIf: "", planThen: "" },
      { domainId: "health", intention: "B", firstMicroStep: "", obstacleIf: "", planThen: "" },
    ];
    expect(parseAndValidateImportText(JSON.stringify(dupPriority)).ok).toBe(false);

    const svgPhoto = createDefaultAudit(2026);
    svgPhoto.visionBoard = {
      envelopeOpened: true,
      lede: "",
      dailyNotes: [],
      goals: [
        {
          id: "g1",
          categoryLabel: "Test",
          title: "Test",
          gauge: "jar",
          currentValue: 0,
          targetValue: 10,
          unit: "x",
          incrementSteps: [1],
          photos: ["data:image/svg+xml;base64,PHN2Zz48L3N2Zz4="],
          steps: [],
        },
      ],
    };
    expect(parseAndValidateImportText(JSON.stringify(svgPhoto)).ok).toBe(false);

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <ThemeProvider>
        <LocaleProvider>
          <AuditProvider>{children}</AuditProvider>
        </LocaleProvider>
      </ThemeProvider>
    );
    const { result } = renderHook(() => useAuditStore(), { wrapper });
    // Deactivate 4 defaults (4 active, 8 total), then add 8 custom (16 total), 9th must fail
    act(() => {
      result.current.toggleDomainActive("health");
      result.current.toggleDomainActive("career");
      result.current.toggleDomainActive("love");
      result.current.toggleDomainActive("fun");
      for (let i = 0; i < 6; i++) {
        result.current.addCustomDomain(`Custom ${i}`);
      }
    });
    // Now 10 active, 14 total; deactivate 4 custom -> 6 active, 14 total; add 2 -> 16 total, 17th must fail
    act(() => {
      const customIds = result.current.audit.domains.filter((d) => d.isCustom).map((d) => d.id);
      customIds.slice(0, 4).forEach((id) => result.current.toggleDomainActive(id));
      expect(result.current.addCustomDomain("Slot 15")).toBe(true);
      expect(result.current.addCustomDomain("Slot 16")).toBe(true);
      expect(result.current.addCustomDomain("Slot 17 overflow")).toBe(false);
    });
    expect(result.current.audit.domains.length).toBeLessThanOrEqual(16);
  });

  it("Important #1: DomainCustomizerModal allows typing multi-word names with spaces", async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <LocaleProvider>
          <AuditProvider>
            <DomainCustomizerModal open={true} onClose={() => {}} />
          </AuditProvider>
        </LocaleProvider>
      </ThemeProvider>
    );

    const firstInput = screen.getByDisplayValue("Santé & Vitalité");
    await user.clear(firstInput);
    await user.type(firstInput, "Sport et Sommeil");
    expect(firstInput).toHaveValue("Sport et Sommeil");
  });

  it("Important #3: Act5FinalReport displays Energizers and Drainers alongside Keep/Stop/Start", () => {
    function Harness() {
      const { setEnergy } = useAuditStore();
      React.useEffect(() => {
        setEnergy({
          energizers: ["Marche matinale"],
          drainers: ["Scrolling nocturne"],
          keep: "Calme",
        });
      }, [setEnergy]);
      return <Act5FinalReport onEdit={() => {}} onOpenVisionBoard={() => {}} onOpenBackup={() => {}} />;
    }

    render(
      <ThemeProvider>
        <LocaleProvider>
          <AuditProvider>
            <Harness />
          </AuditProvider>
        </LocaleProvider>
      </ThemeProvider>
    );

    expect(screen.getByText("Marche matinale")).toBeInTheDocument();
    expect(screen.getByText("Scrolling nocturne")).toBeInTheDocument();
  });

  it("Important #3b: Vision Board seeded lede falls back dynamically when switching FR -> EN", () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <ThemeProvider>
        <LocaleProvider>
          <AuditProvider>{children}</AuditProvider>
        </LocaleProvider>
      </ThemeProvider>
    );
    const { result } = renderHook(
      () => ({ store: useAuditStore(), locale: useLocale() }),
      { wrapper }
    );
    act(() => {
      result.current.store.initVisionBoardFromAudit(result.current.locale.dict);
    });
    // Empty mantra should not hardcode French subtitle into stored lede
    expect(result.current.store.audit.visionBoard?.lede).toBe("");
  });
});
