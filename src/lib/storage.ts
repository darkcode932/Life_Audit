import type { LifeAuditData, Locale, ThemeMode } from "@/types/audit";
import { decryptWithRawKey, encryptWithRawKey, generateLocalKeyBase64 } from "./crypto";
import { parseAndValidateImportText } from "./validation";

export const STORAGE_KEYS = {
  state: "life_audit:v1:state",
  key: "life_audit:v1:k",
  prefs: "life_audit:v1:prefs",
} as const;

export interface StoredPrefs {
  locale?: Locale;
  theme?: ThemeMode;
}

export type LoadStateResult =
  | { kind: "empty" }
  | { kind: "ready"; data: LifeAuditData }
  | { kind: "corrupted" };

function safeGet(key: string): string | null {
  try {
    return globalThis.localStorage?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string): boolean {
  try {
    globalThis.localStorage?.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

async function getOrCreateDeviceKey(): Promise<string | null> {
  const existing = safeGet(STORAGE_KEYS.key);
  if (existing) return existing;
  try {
    const fresh = await generateLocalKeyBase64();
    const ok = safeSet(STORAGE_KEYS.key, fresh);
    return ok ? fresh : null;
  } catch {
    return null;
  }
}

export async function saveAuditState(data: LifeAuditData): Promise<{ persisted: boolean }> {
  const deviceKey = await getOrCreateDeviceKey();
  if (!deviceKey) {
    return { persisted: false };
  }
  try {
    const envelope = await encryptWithRawKey(data, deviceKey);
    const persisted = safeSet(STORAGE_KEYS.state, JSON.stringify(envelope));
    return { persisted };
  } catch {
    return { persisted: false };
  }
}

export async function loadAuditState(): Promise<LoadStateResult> {
  const raw = safeGet(STORAGE_KEYS.state);
  if (!raw) return { kind: "empty" };

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { kind: "corrupted" };
  }

  // Transparently decrypt encrypted envelopes (default storage mode)
  if (typeof parsed === "object" && parsed !== null && (parsed as { encrypted?: unknown }).encrypted === true) {
    const deviceKey = safeGet(STORAGE_KEYS.key);
    if (!deviceKey) return { kind: "corrupted" };
    try {
      const data = await decryptWithRawKey(parsed, deviceKey);
      return { kind: "ready", data };
    } catch {
      return { kind: "corrupted" };
    }
  }

  // Backwards-compatible fallback for plain JSON if ever present
  const validated = parseAndValidateImportText(raw);
  if (validated.ok) return { kind: "ready", data: validated.data };
  return { kind: "corrupted" };
}

export function loadPrefs(): StoredPrefs {
  const raw = safeGet(STORAGE_KEYS.prefs);
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const prefs: StoredPrefs = {};
    if (parsed.locale === "fr" || parsed.locale === "en") prefs.locale = parsed.locale;
    if (parsed.theme === "light" || parsed.theme === "dark") prefs.theme = parsed.theme;
    return prefs;
  } catch {
    return {};
  }
}

export function savePrefs(next: StoredPrefs): void {
  const merged = { ...loadPrefs(), ...next };
  safeSet(STORAGE_KEYS.prefs, JSON.stringify(merged));
}

export function wipeAllDeviceData(): void {
  try {
    const storage = globalThis.localStorage;
    if (!storage) return;
    const toRemove: string[] = [];
    for (let i = 0; i < storage.length; i++) {
      const k = storage.key(i);
      if (k && k.startsWith("life_audit:")) {
        toRemove.push(k);
      }
    }
    toRemove.forEach((k) => storage.removeItem(k));
  } catch {
    // ignore in restricted environments
  }
}

export function buildBackupFileContent(data: LifeAuditData): { filename: string; content: string } {
  const safeName = data.userName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const suffix = safeName ? `-${safeName}` : "";
  return {
    filename: `life-audit-${data.auditYear}${suffix}.json`,
    content: JSON.stringify(data, null, 2),
  };
}
