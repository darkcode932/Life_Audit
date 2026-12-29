import { describe, expect, it } from "vitest";
import { createDefaultAudit, inferDefaultAuditYear } from "@/lib/defaults";
import { formatCurrencySymbol, getWorldCurrencies } from "@/lib/currencies";
import { MAX_IMPORT_BYTES, parseAndValidateImportText } from "@/lib/validation";

describe("defaults & year inference", () => {
  it("infers current year in Oct-Dec and previous year in Jan-Sep", () => {
    expect(inferDefaultAuditYear(new Date("2026-12-29"))).toBe(2026);
    expect(inferDefaultAuditYear(new Date("2027-01-15"))).toBe(2026);
    expect(inferDefaultAuditYear(new Date("2027-10-02"))).toBe(2027);
  });

  it("creates a valid default audit with 8 active domains and XOF default currency", () => {
    const audit = createDefaultAudit(2026);
    expect(audit.schemaVersion).toBe(1);
    expect(audit.auditYear).toBe(2026);
    expect(audit.currency).toBe("XOF");
    expect(audit.domains).toHaveLength(8);
    expect(audit.domains.every((d) => d.active && !d.isCustom)).toBe(true);
  });
});

describe("world currencies", () => {
  it("pins XOF, XAF, EUR, USD at the top followed by all world ISO 4217 currencies", () => {
    const listFr = getWorldCurrencies("fr");
    expect(listFr.slice(0, 4).map((c) => c.code)).toEqual(["XOF", "XAF", "EUR", "USD"]);
    expect(listFr.length).toBeGreaterThanOrEqual(100);
    expect(listFr.some((c) => c.code === "GBP")).toBe(true);
    expect(listFr.some((c) => c.code === "MAD")).toBe(true);
    expect(listFr.some((c) => c.code === "JPY")).toBe(true);
    expect(formatCurrencySymbol("XOF")).toBe("F CFA");
    expect(formatCurrencySymbol("XAF")).toBe("F CFA");
    expect(formatCurrencySymbol("EUR")).toBe("€");
    expect(formatCurrencySymbol("USD")).toBe("$");
  });
});

describe("hardened JSON import validation", () => {
  it("accepts a valid serialized LifeAuditData including optional Act 6 Vision Board", () => {
    const audit = createDefaultAudit(2026);
    audit.visionBoard = {
      envelopeOpened: true,
      lede: "Clarté et élan en 2027",
      dailyNotes: ["Un pas calme chaque jour."],
      goals: [
        {
          id: "g1",
          domainId: "finances",
          categoryLabel: "Finances",
          title: "Épargner 3 000 000 F CFA",
          gauge: "piggy",
          currentValue: 500000,
          targetValue: 3000000,
          unit: "F CFA",
          incrementSteps: [50000, 100000],
          photos: [],
          steps: [{ id: "s1", label: "Ouvrir un compte dédié", done: true }],
        },
      ],
    };
    const res = parseAndValidateImportText(JSON.stringify(audit));
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.data.auditYear).toBe(2026);
      expect(res.data.visionBoard?.goals[0].gauge).toBe("piggy");
    }
  });

  it("rejects files exceeding 512 KB before parsing", () => {
    const huge = "x".repeat(MAX_IMPORT_BYTES + 10);
    const res = parseAndValidateImportText(huge);
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.code).toBe("FILE_TOO_LARGE");
  });

  it("rejects malformed JSON cleanly", () => {
    const res = parseAndValidateImportText("{broken json");
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.code).toBe("INVALID_JSON");
  });

  it("rejects prototype pollution keys (__proto__, constructor)", () => {
    const malicious = '{"schemaVersion":1,"__proto__":{"polluted":true}}';
    const res = parseAndValidateImportText(malicious);
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.code).toBe("UNSAFE_PAYLOAD");
  });

  it("rejects scores outside 1..10, <4 active domains, >4 priorities, and invalid priority domain refs", () => {
    const badScore = createDefaultAudit(2026);
    badScore.domains[0].currentScore = 11;
    expect(parseAndValidateImportText(JSON.stringify(badScore)).ok).toBe(false);

    const tooFewActive = createDefaultAudit(2026);
    tooFewActive.domains.forEach((d, i) => {
      d.active = i < 3;
    });
    expect(parseAndValidateImportText(JSON.stringify(tooFewActive)).ok).toBe(false);

    const tooManyPriorities = createDefaultAudit(2026);
    tooManyPriorities.priorities = tooManyPriorities.domains.slice(0, 5).map((d) => ({
      domainId: d.id,
      intention: "Test",
      firstMicroStep: "Step",
      obstacleIf: "If",
      planThen: "Then",
    }));
    expect(parseAndValidateImportText(JSON.stringify(tooManyPriorities)).ok).toBe(false);

    const orphanPriority = createDefaultAudit(2026);
    orphanPriority.domains[0].active = false;
    orphanPriority.priorities = [
      {
        domainId: orphanPriority.domains[0].id,
        intention: "Test",
        firstMicroStep: "Step",
        obstacleIf: "If",
        planThen: "Then",
      },
    ];
    expect(parseAndValidateImportText(JSON.stringify(orphanPriority)).ok).toBe(false);
  });
});
