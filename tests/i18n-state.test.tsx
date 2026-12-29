import React from "react";
import { describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { dictionaries, getDomainDisplayLabel } from "@/lib/i18n";
import { LocaleProvider, useLocale } from "@/lib/i18n/useLocale";
import { ThemeProvider, useTheme } from "@/lib/theme/useTheme";
import { AuditProvider, useAuditStore } from "@/lib/state/useAuditStore";

function collectLeafKeys(obj: unknown, prefix = ""): string[] {
  if (typeof obj !== "object" || obj === null) return [prefix];
  if (Array.isArray(obj)) return [prefix];
  return Object.entries(obj as Record<string, unknown>).flatMap(([k, v]) =>
    collectLeafKeys(v, prefix ? `${prefix}.${k}` : k)
  );
}

describe("FR / EN i18n parity & verbatim signature", () => {
  it("has identical key structure in FR and EN with verbatim Russel Atebede footer", () => {
    const frKeys = collectLeafKeys(dictionaries.fr).sort();
    const enKeys = collectLeafKeys(dictionaries.en).sort();
    expect(frKeys).toEqual(enKeys);
    expect(dictionaries.fr.footer.copyright).toBe("Copyright to Russel Atebede — Tous droits réservés");
    expect(dictionaries.en.footer.copyright).toBe("Copyright to Russel Atebede — All rights reserved");
  });
});

describe("AuditProvider, LocaleProvider, and ThemeProvider invariants", () => {
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <ThemeProvider>
      <LocaleProvider>
        <AuditProvider>{children}</AuditProvider>
      </LocaleProvider>
    </ThemeProvider>
  );

  it("preserves user notes, scores, currency, and act when toggling FR <-> EN and Light <-> Dark", () => {
    const { result } = renderHook(
      () => ({ locale: useLocale(), theme: useTheme(), store: useAuditStore() }),
      { wrapper }
    );

    act(() => {
      result.current.store.setAct(1);
      result.current.store.setCurrency("EUR");
      result.current.store.updateDomain("health", {
        currentScore: 8,
        presentNote: "Sommeil très stable cette année",
      });
    });

    const frLabel = getDomainDisplayLabel(result.current.store.audit.domains[0], result.current.locale.dict);
    expect(frLabel).toBe("Santé & Vitalité");

    act(() => {
      result.current.locale.toggleLocale();
      result.current.theme.toggleTheme();
    });

    const enLabel = getDomainDisplayLabel(result.current.store.audit.domains[0], result.current.locale.dict);
    expect(enLabel).toBe("Health & Vitality");
    expect(result.current.store.currentAct).toBe(1);
    expect(result.current.store.audit.currency).toBe("EUR");
    expect(result.current.store.audit.domains[0].currentScore).toBe(8);
    expect(result.current.store.audit.domains[0].presentNote).toBe("Sommeil très stable cette année");
  });

  it("enforces 4..10 active domains, prunes hidden priority domains, and caps priorities at 4", () => {
    const { result } = renderHook(() => useAuditStore(), { wrapper });

    // Select 4 priorities
    act(() => {
      expect(result.current.togglePriority("health").accepted).toBe(true);
      expect(result.current.togglePriority("career").accepted).toBe(true);
      expect(result.current.togglePriority("finances").accepted).toBe(true);
      expect(result.current.togglePriority("love").accepted).toBe(true);
    });
    // 5th priority must be rejected
    let fifthResult = { accepted: true, reason: undefined as string | undefined };
    act(() => {
      fifthResult = result.current.togglePriority("fun");
    });
    expect(fifthResult.accepted).toBe(false);
    expect(fifthResult.reason).toBe("MAX_PRIORITIES");
    expect(result.current.audit.priorities).toHaveLength(4);

    // Deactivating "health" must prune it from priorities
    act(() => {
      expect(result.current.toggleDomainActive("health")).toBe(true);
    });
    expect(result.current.audit.priorities.some((p) => p.domainId === "health")).toBe(false);

    // Deactivate 3 more down to 4 active, then refuse 5th deactivation
    act(() => {
      expect(result.current.toggleDomainActive("career")).toBe(true);
      expect(result.current.toggleDomainActive("love")).toBe(true);
      expect(result.current.toggleDomainActive("fun")).toBe(true);
      expect(result.current.toggleDomainActive("growth")).toBe(false);
    });
    expect(result.current.activeDomains).toHaveLength(4);

    // Reactivate 4 + add 2 custom = 10 active, then refuse 11th
    act(() => {
      result.current.toggleDomainActive("health");
      result.current.toggleDomainActive("career");
      result.current.toggleDomainActive("love");
      result.current.toggleDomainActive("fun");
      expect(result.current.addCustomDomain("Créativité")).toBe(true);
      expect(result.current.addCustomDomain("Impact social")).toBe(true);
      expect(result.current.addCustomDomain("Onzième")).toBe(false);
    });
    expect(result.current.activeDomains).toHaveLength(10);
  });

  it("seeds Act 6 Vision Board goals from priorities using selected currency", () => {
    const { result } = renderHook(
      () => ({ store: useAuditStore(), locale: useLocale() }),
      { wrapper }
    );

    act(() => {
      result.current.store.setCurrency("XOF");
      result.current.store.updateDomain("finances", { targetCriteria: "Épargner 3 000 000 F CFA" });
      result.current.store.togglePriority("finances");
      result.current.store.updatePriorityPlan("finances", {
        intention: "Construire mon épargne de liberté",
        firstMicroStep: "Ouvrir un compte épargne dédié",
      });
      result.current.store.initVisionBoardFromAudit(result.current.locale.dict);
    });

    const vb = result.current.store.audit.visionBoard;
    expect(vb).toBeDefined();
    expect(vb!.goals).toHaveLength(1);
    expect(vb!.goals[0].gauge).toBe("piggy");
    expect(vb!.goals[0].unit).toBe("F CFA");
    expect(vb!.goals[0].steps[0].label).toBe("Ouvrir un compte épargne dédié");
  });
});
