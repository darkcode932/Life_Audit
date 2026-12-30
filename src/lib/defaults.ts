import type { DefaultDomainId, DomainEntry, LifeAuditData } from "@/types/audit";

export const DEFAULT_DOMAIN_IDS: readonly DefaultDomainId[] = [
  "health",
  "career",
  "finances",
  "love",
  "family_friends",
  "fun",
  "growth",
  "environment",
] as const;

export const MIN_AUDIT_YEAR = 2020;
export const MAX_AUDIT_YEAR = 2040;
export const MIN_ACTIVE_DOMAINS = 4;
export const MAX_ACTIVE_DOMAINS = 10;
export const MAX_PRIORITIES = 4;

export function inferDefaultAuditYear(now: Date = new Date()): number {
  const month = now.getMonth(); // 0-indexed: 9 = October
  const raw = month >= 9 ? now.getFullYear() : now.getFullYear() - 1;
  return Math.min(MAX_AUDIT_YEAR, Math.max(MIN_AUDIT_YEAR, raw));
}

export function createDefaultDomains(): DomainEntry[] {
  return DEFAULT_DOMAIN_IDS.map((id) => ({
    id,
    isCustom: false,
    active: true,
    currentScore: null,
    targetScore: null,
    presentNote: "",
    targetCriteria: "",
  }));
}

export function createDefaultAudit(auditYear: number = inferDefaultAuditYear()): LifeAuditData {
  const clampedYear = Math.min(MAX_AUDIT_YEAR, Math.max(MIN_AUDIT_YEAR, Math.round(auditYear)));
  return {
    schemaVersion: 1,
    auditYear: clampedYear,
    currency: "XOF",
    userName: "",
    updatedAt: new Date().toISOString(),
    wordOfPastYear: "",
    mantraNextYear: "",
    domains: createDefaultDomains(),
    energy: {
      energizers: [],
      drainers: [],
      keep: "",
      stop: "",
      start: "",
    },
    priorities: [],
  };
}
