"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type {
  ActId,
  DomainEntry,
  EnergyAudit,
  GaugeVariant,
  LifeAuditData,
  PriorityPlan,
  ValidationErrorCode,
  VisionBoardState,
  VisionGoalCard,
} from "@/types/audit";
import {
  MAX_ACTIVE_DOMAINS,
  MAX_AUDIT_YEAR,
  MAX_PRIORITIES,
  MIN_ACTIVE_DOMAINS,
  MIN_AUDIT_YEAR,
  createDefaultAudit,
} from "@/lib/defaults";
import { loadAuditState, saveAuditState, wipeAllDeviceData } from "@/lib/storage";
import { parseAndValidateImportText } from "@/lib/validation";
import { formatCurrencySymbol, getDefaultFinancialIncrements } from "@/lib/currencies";
import { getDomainDisplayLabel, type Dictionary } from "@/lib/i18n";

const ACT_HASHES: Record<ActId, string> = {
  0: "#seuil",
  1: "#roue",
  2: "#energie",
  3: "#projection",
  4: "#saisons",
  5: "#bilan",
  6: "#vision",
};

const HASH_TO_ACT: Record<string, ActId> = {
  "#seuil": 0,
  "#roue": 1,
  "#energie": 2,
  "#projection": 3,
  "#saisons": 4,
  "#bilan": 5,
  "#vision": 6,
};

function defaultGaugeForDomain(domainId: string, used: Set<GaugeVariant>): GaugeVariant {
  const preferred: Record<string, GaugeVariant> = {
    finances: "piggy",
    career: "plant",
    health: "stamps",
    fun: "plane",
    love: "jar",
    family_friends: "jar",
    growth: "film",
    environment: "plane",
  };
  const first = preferred[domainId];
  if (first && !used.has(first)) return first;
  const order: GaugeVariant[] = ["plant", "stamps", "film", "plane", "jar", "piggy", "team"];
  return order.find((g) => !used.has(g)) ?? "plant";
}

export function extractExplicitTarget(text: string, isFinances: boolean): number | null {
  if (!text || !text.trim()) return null;
  // Strip clock times (23 h, 7h30, 18:00), calendar years (2026, 2027), scores (7/10), and ages
  const scrubbed = text
    .replace(/\u00A0/g, " ")
    .replace(/\b\d{1,2}\s*h(?:\s*\d{1,2})?\b/gi, " ")
    .replace(/\b\d{1,2}:\d{2}\b/g, " ")
    .replace(/\b(?:19|20)\d{2}\b/g, " ")
    .replace(/\b\d{1,2}\s*\/\s*10\b/g, " ")
    .replace(/\b\d{1,2}\s*ans\b/gi, " ");

  const parseNumeric = (rawNum: string): number | null => {
    const compact = rawNum.trim().replace(/\s+/g, "");
    // Treat comma as decimal only when followed by 1..2 digits (e.g. 2,5 millions), otherwise thousands separator
    const normalized = /,\d{1,2}$/.test(compact)
      ? compact.replace(/\./g, "").replace(",", ".")
      : compact.replace(/,/g, "");
    const n = Number(normalized);
    return Number.isFinite(n) && n > 0 ? n : null;
  };

  if (isFinances) {
    const moneyRe =
      /(\d[\d\s.,]*)\s*(milliards?|millions?|m(?![a-zà-ÿ])|k(?![a-zà-ÿ])|f\s*cfa|fcfa|xof|xaf|€|eur|euros?|\$|usd|dollars?|£|gbp|chf|cad|mad|dh)/i;
    const match = scrubbed.match(moneyRe);
    if (!match) return null;
    const base = parseNumeric(match[1]);
    if (base === null) return null;
    const unit = match[2].toLowerCase().trim();
    if (unit.startsWith("milliard")) return Math.round(base * 1_000_000_000);
    if (unit.startsWith("million") || unit === "m") return Math.round(base * 1_000_000);
    if (unit === "k") return Math.round(base * 1_000);
    return Math.round(base);
  }

  const countableRe =
    /(\d+(?:[.,]\d+)?)\s*(séances?|seances?|sessions?|livres?|books?|projets?|projects?|voyages?|trips?|pays|countries|certifications?|diplômes?|diplomes?|km|kilomètres?|kilometres?|jours?|days?|semaines?|weeks?|étapes?|etapes?|steps?|jalons?|milestones?|moments?|clients?|vidéos?|videos?|articles?)/i;
  const match = scrubbed.match(countableRe);
  if (!match) return null;
  const base = parseNumeric(match[1]);
  return base !== null ? Math.round(base) : null;
}

export interface AuditStoreValue {
  audit: LifeAuditData;
  activeDomains: DomainEntry[];
  currentAct: ActId;
  visitedActs: ActId[];
  hasSavedDraft: boolean;
  canUndoFreshAudit: boolean;
  storageCorrupted: boolean;
  storagePersisted: boolean;
  hydrated: boolean;
  setAct: (act: ActId) => void;
  setAuditYear: (year: number) => void;
  setCurrency: (code: string) => void;
  setUserName: (name: string) => void;
  updateDomain: (id: string, patch: Partial<DomainEntry>) => void;
  toggleDomainActive: (id: string) => boolean;
  addCustomDomain: (label: string) => boolean;
  renameDomain: (id: string, label: string) => void;
  setEnergy: (patch: Partial<EnergyAudit>) => void;
  setWordOfPastYear: (word: string) => void;
  setMantraNextYear: (mantra: string) => void;
  togglePriority: (domainId: string) => { accepted: boolean; reason?: "MAX_PRIORITIES" | "INACTIVE" };
  updatePriorityPlan: (domainId: string, patch: Partial<PriorityPlan>) => void;
  initVisionBoardFromAudit: (dict: Dictionary) => void;
  updateVisionBoard: (updater: (prev: VisionBoardState) => VisionBoardState) => void;
  importBackupText: (raw: string) => { ok: true } | { ok: false; code: ValidationErrorCode; message: string };
  attachPreviousYearText: (raw: string) => { ok: true; year: number } | { ok: false; code: ValidationErrorCode; message: string };
  startFreshAudit: (year?: number) => void;
  undoFreshAudit: () => void;
  dismissUndoFreshAudit: () => void;
  wipeDevice: () => void;
}

const AuditContext = createContext<AuditStoreValue | null>(null);

export function AuditProvider({ children }: { children: React.ReactNode }) {
  const [audit, setAuditState] = useState<LifeAuditData>(() => createDefaultAudit());
  const auditRef = useRef<LifeAuditData>(audit);
  const setAudit = useCallback((nextOrUpdater: LifeAuditData | ((prev: LifeAuditData) => LifeAuditData)) => {
    const next =
      typeof nextOrUpdater === "function" ? nextOrUpdater(auditRef.current) : nextOrUpdater;
    auditRef.current = next;
    setAuditState(next);
  }, []);
  const [currentAct, setCurrentAct] = useState<ActId>(0);
  const [visitedActs, setVisitedActs] = useState<ActId[]>([0]);
  const [hasSavedDraft, setHasSavedDraft] = useState(false);
  const [previousAuditSnapshot, setPreviousAuditSnapshot] = useState<LifeAuditData | null>(null);
  const [storageCorrupted, setStorageCorrupted] = useState(false);
  const [storagePersisted, setStoragePersisted] = useState(true);
  const [hydrated, setHydrated] = useState(false);
  const skipFirstSave = useRef(true);

  useEffect(() => {
    let active = true;
    loadAuditState().then((res) => {
      if (!active) return;
      if (res.kind === "ready") {
        setAudit(res.data);
        setHasSavedDraft(true);
      } else if (res.kind === "corrupted") {
        setStorageCorrupted(true);
      }
      setHydrated(true);
    });
    return () => {
      active = false;
    };
  }, [setAudit]);

  // Sync URL hash back/forward navigation cleanly
  useEffect(() => {
    if (typeof window === "undefined") return;
    const initial = HASH_TO_ACT[window.location.hash];
    if (initial !== undefined) {
      queueMicrotask(() => {
        setCurrentAct(initial);
        setVisitedActs((prev) => (prev.includes(initial) ? prev : [...prev, initial]));
      });
    }
    const onHash = () => {
      const mapped = HASH_TO_ACT[window.location.hash];
      if (mapped !== undefined) {
        setCurrentAct(mapped);
        setVisitedActs((prev) => (prev.includes(mapped) ? prev : [...prev, mapped]));
      }
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  // Debounced silent encrypted auto-save (paused while storageCorrupted awaits explicit reset/import)
  useEffect(() => {
    if (!hydrated || storageCorrupted) return;
    if (skipFirstSave.current) {
      skipFirstSave.current = false;
      return;
    }
    const timer = setTimeout(() => {
      saveAuditState(audit).then(({ persisted }) => {
        setStoragePersisted(persisted);
        if (persisted) setHasSavedDraft(true);
      });
    }, 300);
    return () => clearTimeout(timer);
  }, [audit, hydrated, storageCorrupted]);

  const mutateAudit = useCallback(
    (fn: (prev: LifeAuditData) => LifeAuditData) => {
      setAudit((prev) => {
        const next = fn(prev);
        return { ...next, updatedAt: new Date().toISOString() };
      });
    },
    [setAudit]
  );

  const setAct = useCallback((act: ActId) => {
    setCurrentAct(act);
    setVisitedActs((prev) => (prev.includes(act) ? prev : [...prev, act]));
    if (typeof window !== "undefined") {
      const targetHash = ACT_HASHES[act];
      if (window.location.hash !== targetHash) {
        window.history.pushState(null, "", targetHash);
      }
      try {
        window.scrollTo?.({ top: 0, behavior: "smooth" });
      } catch {
        // ignore in jsdom
      }
    }
  }, []);

  const setAuditYear = useCallback(
    (year: number) => {
      const clamped = Math.min(MAX_AUDIT_YEAR, Math.max(MIN_AUDIT_YEAR, Math.round(year)));
      mutateAudit((prev) => ({ ...prev, auditYear: clamped }));
    },
    [mutateAudit]
  );

  const setCurrency = useCallback(
    (code: string) => {
      const upper = code.trim().toUpperCase().slice(0, 3);
      if (!/^[A-Z]{3}$/.test(upper)) return;
      mutateAudit((prev) => ({ ...prev, currency: upper }));
    },
    [mutateAudit]
  );

  const setUserName = useCallback(
    (name: string) => {
      mutateAudit((prev) => ({ ...prev, userName: name.slice(0, 60) }));
    },
    [mutateAudit]
  );

  const updateDomain = useCallback(
    (id: string, patch: Partial<DomainEntry>) => {
      mutateAudit((prev) => ({
        ...prev,
        domains: prev.domains.map((d) => {
          if (d.id !== id) return d;
          const next = { ...d, ...patch };
          if (next.currentScore !== null) {
            next.currentScore = Math.min(10, Math.max(1, Math.round(next.currentScore)));
          }
          if (next.targetScore !== null) {
            next.targetScore = Math.min(10, Math.max(1, Math.round(next.targetScore)));
          }
          return next;
        }),
      }));
    },
    [mutateAudit]
  );

  const toggleDomainActive = useCallback(
    (id: string): boolean => {
      const prev = auditRef.current;
      const target = prev.domains.find((d) => d.id === id);
      if (!target) return false;
      const activeCount = prev.domains.filter((d) => d.active).length;
      if (target.active && activeCount <= MIN_ACTIVE_DOMAINS) return false;
      if (!target.active && activeCount >= MAX_ACTIVE_DOMAINS) return false;
      const nextDomains = prev.domains.map((d) => (d.id === id ? { ...d, active: !d.active } : d));
      const nextPriorities = target.active
        ? prev.priorities.filter((p) => p.domainId !== id)
        : prev.priorities;
      setAudit({
        ...prev,
        domains: nextDomains,
        priorities: nextPriorities,
        updatedAt: new Date().toISOString(),
      });
      return true;
    },
    [setAudit]
  );

  const addCustomDomain = useCallback(
    (label: string): boolean => {
      const clean = label.trim().slice(0, 60);
      if (!clean) return false;
      const prev = auditRef.current;
      const activeCount = prev.domains.filter((d) => d.active).length;
      if (activeCount >= MAX_ACTIVE_DOMAINS || prev.domains.length >= 16) return false;
      const slug =
        "custom_" +
        clean
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "_")
          .replace(/^_|_$/g, "") +
        "_" +
        Date.now().toString(36).slice(-4);
      const entry: DomainEntry = {
        id: slug,
        isCustom: true,
        customLabel: clean,
        active: true,
        currentScore: null,
        targetScore: null,
        presentNote: "",
        targetCriteria: "",
      };
      setAudit({
        ...prev,
        domains: [...prev.domains, entry],
        updatedAt: new Date().toISOString(),
      });
      return true;
    },
    [setAudit]
  );

  const renameDomain = useCallback(
    (id: string, label: string) => {
      const clean = label.trim().slice(0, 60);
      mutateAudit((prev) => ({
        ...prev,
        domains: prev.domains.map((d) =>
          d.id === id ? { ...d, customLabel: clean || undefined } : d
        ),
      }));
    },
    [mutateAudit]
  );

  const setEnergy = useCallback(
    (patch: Partial<EnergyAudit>) => {
      mutateAudit((prev) => ({
        ...prev,
        energy: {
          ...prev.energy,
          ...patch,
          energizers: (patch.energizers ?? prev.energy.energizers).slice(0, 10),
          drainers: (patch.drainers ?? prev.energy.drainers).slice(0, 10),
        },
      }));
    },
    [mutateAudit]
  );

  const setWordOfPastYear = useCallback(
    (word: string) => mutateAudit((prev) => ({ ...prev, wordOfPastYear: word.slice(0, 60) })),
    [mutateAudit]
  );

  const setMantraNextYear = useCallback(
    (mantra: string) => mutateAudit((prev) => ({ ...prev, mantraNextYear: mantra.slice(0, 160) })),
    [mutateAudit]
  );

  const togglePriority = useCallback(
    (domainId: string): { accepted: boolean; reason?: "MAX_PRIORITIES" | "INACTIVE" } => {
      const prev = auditRef.current;
      const domain = prev.domains.find((d) => d.id === domainId && d.active);
      if (!domain) {
        return { accepted: false, reason: "INACTIVE" };
      }
      const exists = prev.priorities.some((p) => p.domainId === domainId);
      if (exists) {
        setAudit({
          ...prev,
          priorities: prev.priorities.filter((p) => p.domainId !== domainId),
          updatedAt: new Date().toISOString(),
        });
        return { accepted: true };
      }
      if (prev.priorities.length >= MAX_PRIORITIES) {
        return { accepted: false, reason: "MAX_PRIORITIES" };
      }
      setAudit({
        ...prev,
        priorities: [
          ...prev.priorities,
          { domainId, intention: "", firstMicroStep: "", obstacleIf: "", planThen: "" },
        ],
        updatedAt: new Date().toISOString(),
      });
      return { accepted: true };
    },
    [setAudit]
  );

  const updatePriorityPlan = useCallback(
    (domainId: string, patch: Partial<PriorityPlan>) => {
      mutateAudit((prev) => ({
        ...prev,
        priorities: prev.priorities.map((p) => (p.domainId === domainId ? { ...p, ...patch } : p)),
      }));
    },
    [mutateAudit]
  );

  const initVisionBoardFromAudit = useCallback(
    (dict: Dictionary) => {
      mutateAudit((prev) => {
        if (prev.visionBoard && prev.visionBoard.goals.length > 0) {
          return prev;
        }
        const usedGauges = new Set<GaugeVariant>();
        const currencySym = formatCurrencySymbol(prev.currency);
        const finIncrements = getDefaultFinancialIncrements(prev.currency);

        const sourceDomains =
          prev.priorities.length > 0
            ? prev.priorities
                .map((p) => ({ plan: p, domain: prev.domains.find((d) => d.id === p.domainId && d.active) }))
                .filter((x): x is { plan: PriorityPlan; domain: DomainEntry } => Boolean(x.domain))
            : prev.domains
                .filter((d) => d.active)
                .slice(0, 3)
                .map((domain) => ({
                  domain,
                  plan: { domainId: domain.id, intention: "", firstMicroStep: "", obstacleIf: "", planThen: "" },
                }));

        const goals: VisionGoalCard[] = sourceDomains.map(({ domain, plan }, idx) => {
          const gauge = defaultGaugeForDomain(domain.id, usedGauges);
          usedGauges.add(gauge);
          const categoryLabel = getDomainDisplayLabel(domain, dict);
          const isFinances = domain.id === "finances" || gauge === "piggy";
          const extracted = extractExplicitTarget(domain.targetCriteria, isFinances);

          const defaultTarget = isFinances
            ? extracted ?? (prev.currency === "XOF" || prev.currency === "XAF" ? 3_000_000 : 10_000)
            : gauge === "stamps"
            ? extracted ?? 48
            : gauge === "plane"
            ? Math.min(8, extracted ?? 3)
            : gauge === "team"
            ? Math.min(8, extracted ?? 4)
            : extracted ?? 12;

          const isFr = dict.footer.copyright.includes("Tous droits");
          const unit = isFinances
            ? currencySym
            : gauge === "stamps"
            ? isFr
              ? "séances"
              : "sessions"
            : gauge === "plane"
            ? isFr
              ? "étapes"
              : "stops"
            : gauge === "jar"
            ? "moments"
            : isFr
            ? "jalons"
            : "milestones";

          const scoreHint =
            domain.currentScore !== null && domain.targetScore !== null
              ? ` (${domain.currentScore} → ${domain.targetScore}/10)`
              : "";
          const title =
            plan.intention.trim() ||
            domain.targetCriteria.trim().slice(0, 80) ||
            `${categoryLabel}${scoreHint}`;

          const steps = [
            plan.firstMicroStep.trim(),
            plan.obstacleIf.trim() && plan.planThen.trim()
              ? `${plan.obstacleIf.trim()} → ${plan.planThen.trim()}`
              : "",
          ]
            .filter(Boolean)
            .map((label, sIdx) => ({
              id: `st_${idx}_${sIdx}`,
              label: label.slice(0, 110),
              done: false,
            }));

          return {
            id: `goal_${domain.id}_${idx}`,
            domainId: domain.id,
            categoryLabel: categoryLabel.slice(0, 35),
            title: title.slice(0, 90),
            gauge,
            currentValue: 0,
            targetValue: defaultTarget,
            unit,
            incrementSteps: isFinances ? finIncrements : [1],
            photos: [],
            steps,
          };
        });

        const personalNotes = [
          prev.mantraNextYear.trim(),
          prev.energy.start.trim() ? prev.energy.start.trim().slice(0, 100) : "",
        ].filter(Boolean);

        return {
          ...prev,
          visionBoard: {
            envelopeOpened: false,
            lede: prev.mantraNextYear.trim(),
            dailyNotes: personalNotes,
            goals,
          },
        };
      });
    },
    [mutateAudit]
  );

  const updateVisionBoard = useCallback(
    (updater: (prev: VisionBoardState) => VisionBoardState) => {
      mutateAudit((prev) => {
        const base: VisionBoardState = prev.visionBoard ?? {
          envelopeOpened: false,
          lede: prev.mantraNextYear,
          dailyNotes: [],
          goals: [],
        };
        return { ...prev, visionBoard: updater(base) };
      });
    },
    [mutateAudit]
  );

  const importBackupText = useCallback(
    (raw: string): { ok: true } | { ok: false; code: ValidationErrorCode; message: string } => {
      const res = parseAndValidateImportText(raw);
      if (!res.ok) return { ok: false, code: res.code, message: res.message };
      skipFirstSave.current = false;
      setAudit(res.data);
      setStorageCorrupted(false);
      setHasSavedDraft(true);
      void saveAuditState(res.data).then(({ persisted }) => {
        setStoragePersisted(persisted);
      });
      return { ok: true };
    },
    [setAudit]
  );

  const attachPreviousYearText = useCallback(
    (raw: string): { ok: true; year: number } | { ok: false; code: ValidationErrorCode; message: string } => {
      const res = parseAndValidateImportText(raw);
      if (!res.ok) return { ok: false, code: res.code, message: res.message };
      const scoresByDomainId: Record<string, number> = {};
      for (const d of res.data.domains) {
        if (d.active && d.currentScore !== null) scoresByDomainId[d.id] = d.currentScore;
      }
      mutateAudit((prev) => ({
        ...prev,
        previousYearOverlay: {
          year: res.data.auditYear,
          scoresByDomainId,
        },
      }));
      return { ok: true, year: res.data.auditYear };
    },
    [mutateAudit]
  );

  const startFreshAudit = useCallback(
    (year?: number) => {
      const prev = auditRef.current;
      const hadAnyContent =
        hasSavedDraft ||
        prev.domains.some((d) => d.currentScore !== null || d.targetScore !== null || d.presentNote.trim() || d.targetCriteria.trim()) ||
        Boolean(prev.userName.trim() || prev.mantraNextYear.trim() || prev.wordOfPastYear.trim());

      if (hadAnyContent) {
        setPreviousAuditSnapshot(prev);
      }

      const fresh = createDefaultAudit(year);
      // Preserve previous audit scores as archive overlay when starting a newer year
      const ratedPrevScores: Record<string, number> = {};
      for (const d of prev.domains) {
        if (d.active && d.currentScore !== null) ratedPrevScores[d.id] = d.currentScore;
      }
      if (Object.keys(ratedPrevScores).length > 0 && fresh.auditYear > prev.auditYear) {
        fresh.previousYearOverlay = {
          year: prev.auditYear,
          scoresByDomainId: ratedPrevScores,
        };
      }

      skipFirstSave.current = false;
      setAudit(fresh);
      setStorageCorrupted(false);
      setCurrentAct(1);
      setVisitedActs([0, 1]);
      void saveAuditState(fresh).then(({ persisted }) => {
        setStoragePersisted(persisted);
      });
    },
    [hasSavedDraft, setAudit]
  );

  const undoFreshAudit = useCallback(() => {
    if (!previousAuditSnapshot) return;
    const restored = previousAuditSnapshot;
    skipFirstSave.current = false;
    setAudit(restored);
    setPreviousAuditSnapshot(null);
    setHasSavedDraft(true);
    void saveAuditState(restored).then(({ persisted }) => {
      setStoragePersisted(persisted);
    });
  }, [previousAuditSnapshot, setAudit]);

  const dismissUndoFreshAudit = useCallback(() => {
    setPreviousAuditSnapshot(null);
  }, []);

  const wipeDevice = useCallback(() => {
    wipeAllDeviceData();
    setAudit(createDefaultAudit());
    setHasSavedDraft(false);
    setStorageCorrupted(false);
    setCurrentAct(0);
    setVisitedActs([0]);
  }, [setAudit]);

  const activeDomains = useMemo(() => audit.domains.filter((d) => d.active), [audit.domains]);

  const value = useMemo<AuditStoreValue>(
    () => ({
      audit,
      activeDomains,
      currentAct,
      visitedActs,
      hasSavedDraft,
      canUndoFreshAudit: previousAuditSnapshot !== null,
      storageCorrupted,
      storagePersisted,
      hydrated,
      setAct,
      setAuditYear,
      setCurrency,
      setUserName,
      updateDomain,
      toggleDomainActive,
      addCustomDomain,
      renameDomain,
      setEnergy,
      setWordOfPastYear,
      setMantraNextYear,
      togglePriority,
      updatePriorityPlan,
      initVisionBoardFromAudit,
      updateVisionBoard,
      importBackupText,
      attachPreviousYearText,
      startFreshAudit,
      undoFreshAudit,
      dismissUndoFreshAudit,
      wipeDevice,
    }),
    [
      audit,
      activeDomains,
      currentAct,
      visitedActs,
      hasSavedDraft,
      previousAuditSnapshot,
      storageCorrupted,
      storagePersisted,
      hydrated,
      setAct,
      setAuditYear,
      setCurrency,
      setUserName,
      updateDomain,
      toggleDomainActive,
      addCustomDomain,
      renameDomain,
      setEnergy,
      setWordOfPastYear,
      setMantraNextYear,
      togglePriority,
      updatePriorityPlan,
      initVisionBoardFromAudit,
      updateVisionBoard,
      importBackupText,
      attachPreviousYearText,
      startFreshAudit,
      undoFreshAudit,
      dismissUndoFreshAudit,
      wipeDevice,
    ]
  );

  return <AuditContext.Provider value={value}>{children}</AuditContext.Provider>;
}

export function useAuditStore(): AuditStoreValue {
  const ctx = useContext(AuditContext);
  if (!ctx) {
    throw new Error("useAuditStore must be used inside AuditProvider");
  }
  return ctx;
}
