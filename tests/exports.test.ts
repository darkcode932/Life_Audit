import { describe, expect, it, vi } from "vitest";
import { createDefaultAudit } from "@/lib/defaults";
import { formatVisionBoardBrief } from "@/lib/export-brief";
import { renderSummaryPosterToCanvas, wrapCanvasText } from "@/lib/export-png";

describe("Vision Board brief formatter", () => {
  it("formats a complete FR brief with priorities, WOOP, mantra, and verbatim footer", () => {
    const audit = createDefaultAudit(2026);
    audit.userName = "Russel";
    audit.currency = "XOF";
    audit.wordOfPastYear = "Élan";
    audit.mantraNextYear = "Faire moins, mais avec le cœur.";
    audit.domains[2].currentScore = 4;
    audit.domains[2].targetScore = 8;
    audit.domains[2].targetCriteria = "Épargner 3 000 000 F CFA";
    audit.energy.keep = "Marche matinale";
    audit.energy.stop = "Dispersion";
    audit.energy.start = "Revue mensuelle";
    audit.priorities = [
      {
        domainId: "finances",
        intention: "Construire ma sérénité financière",
        firstMicroStep: "Virement auto 250 000 F CFA",
        obstacleIf: "Envie d'achat impulsif",
        planThen: "Attendre 48 heures",
      },
    ];

    const brief = formatVisionBoardBrief(audit, "fr");
    expect(brief).toContain("2026 → 2027");
    expect(brief).toContain("Russel");
    expect(brief).toContain("Épargner 3 000 000 F CFA");
    expect(brief).toContain("Virement auto 250 000 F CFA");
    expect(brief).toContain("Attendre 48 heures");
    expect(brief).toContain("Faire moins, mais avec le cœur.");
    expect(brief).toContain("Copyright to Russel Atebede — Tous droits réservés");
  });

  it("handles empty optional fields cleanly in EN without undefined tokens", () => {
    const audit = createDefaultAudit(2026);
    const brief = formatVisionBoardBrief(audit, "en");
    expect(brief).not.toContain("undefined");
    expect(brief).toContain("2026 → 2027");
    expect(brief).toContain("Copyright to Russel Atebede — All rights reserved");
  });
});

describe("Canvas 2D summary poster renderer", () => {
  it("wraps long multi-line and unbroken strings cleanly within maxLines", () => {
    const lines = wrapCanvasText(
      "Une très longue phrase qui doit absolument revenir à la ligne sans jamais déborder du cadre éditorial de notre affiche récapitulative.",
      32,
      3
    );
    expect(lines.length).toBeLessThanOrEqual(3);
    expect(lines[lines.length - 1].endsWith("…")).toBe(true);

    const unbroken = wrapCanvasText("A".repeat(80), 20, 2);
    expect(unbroken).toHaveLength(2);
    expect(unbroken[0].length).toBeLessThanOrEqual(20);
  });

  it("renders both Light and Dark posters without NaN geometry for boundary scores and draws verbatim signature", () => {
    const drawnTexts: string[] = [];
    const fillStyles: string[] = [];
    const coords: number[] = [];

    let currentFillStyle = "";
    const mockCtx = {
      get fillStyle() {
        return currentFillStyle;
      },
      set fillStyle(v: string) {
        currentFillStyle = v;
        fillStyles.push(v);
      },
      strokeStyle: "",
      lineWidth: 1,
      font: "",
      textAlign: "left" as CanvasTextAlign,
      textBaseline: "alphabetic" as CanvasTextBaseline,
      globalAlpha: 1,
      setLineDash: vi.fn(),
      fillRect: vi.fn(),
      strokeRect: vi.fn(),
      beginPath: vi.fn(),
      closePath: vi.fn(),
      arc: vi.fn((x: number, y: number, r: number) => coords.push(x, y, r)),
      moveTo: vi.fn((x: number, y: number) => coords.push(x, y)),
      lineTo: vi.fn((x: number, y: number) => coords.push(x, y)),
      fill: vi.fn(),
      stroke: vi.fn(),
      fillText: vi.fn((t: string, x: number, y: number) => {
        drawnTexts.push(t);
        coords.push(x, y);
      }),
      save: vi.fn(),
      restore: vi.fn(),
    } as unknown as CanvasRenderingContext2D;

    const fakeCanvas = {
      width: 0,
      height: 0,
      getContext: () => mockCtx,
    } as unknown as HTMLCanvasElement;

    const auditMin = createDefaultAudit(2026);
    auditMin.domains.forEach((d) => {
      d.currentScore = 1;
      d.targetScore = 10;
    });

    renderSummaryPosterToCanvas(fakeCanvas, auditMin, "fr", "light");
    expect(fillStyles).toContain("#F6F1E7");
    expect(drawnTexts).toContain("Copyright to Russel Atebede — Tous droits réservés");
    expect(coords.every((n) => Number.isFinite(n))).toBe(true);

    drawnTexts.length = 0;
    fillStyles.length = 0;
    renderSummaryPosterToCanvas(fakeCanvas, auditMin, "en", "dark");
    expect(fillStyles).toContain("#12100E");
    expect(drawnTexts).toContain("Copyright to Russel Atebede — All rights reserved");
  });
});
