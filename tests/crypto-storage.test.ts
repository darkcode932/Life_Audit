import { beforeEach, describe, expect, it, vi } from "vitest";
import { createDefaultAudit } from "@/lib/defaults";
import {
  CryptoIntegrityError,
  decryptWithRawKey,
  encryptWithRawKey,
  generateLocalKeyBase64,
} from "@/lib/crypto";
import {
  STORAGE_KEYS,
  buildBackupFileContent,
  loadAuditState,
  loadPrefs,
  saveAuditState,
  savePrefs,
  wipeAllDeviceData,
} from "@/lib/storage";

describe("silent AES-256-GCM local crypto", () => {
  it("encrypts and decrypts LifeAuditData round-trip without leaking plaintext", async () => {
    const keyB64 = await generateLocalKeyBase64();
    const audit = createDefaultAudit(2026);
    audit.userName = "Russel";
    audit.domains[0].presentNote = "Secret personal reflection 2026";

    const envelope = await encryptWithRawKey(audit, keyB64);
    expect(envelope.encrypted).toBe(true);
    expect(envelope.version).toBe(1);
    expect(JSON.stringify(envelope)).not.toContain("Secret personal reflection 2026");

    const restored = await decryptWithRawKey(envelope, keyB64);
    expect(restored.userName).toBe("Russel");
    expect(restored.domains[0].presentNote).toBe("Secret personal reflection 2026");
  });

  it("rejects tampered ciphertext, tampered IV, or wrong key with CryptoIntegrityError", async () => {
    const keyA = await generateLocalKeyBase64();
    const keyB = await generateLocalKeyBase64();
    const audit = createDefaultAudit(2026);
    const env = await encryptWithRawKey(audit, keyA);

    await expect(decryptWithRawKey(env, keyB)).rejects.toBeInstanceOf(CryptoIntegrityError);

    const badCipher = { ...env, ciphertext: env.ciphertext.slice(0, -4) + "AAAA" };
    await expect(decryptWithRawKey(badCipher, keyA)).rejects.toBeInstanceOf(CryptoIntegrityError);

    const badIv = { ...env, iv: "AAAAAAAAAAAAAAAA" };
    await expect(decryptWithRawKey(badIv, keyA)).rejects.toBeInstanceOf(CryptoIntegrityError);
  });
});

describe("resilient encrypted localStorage layer", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("auto-encrypts saved state at rest and restores cleanly on load", async () => {
    const audit = createDefaultAudit(2026);
    audit.mantraNextYear = "Clarté et sérénité";
    const saved = await saveAuditState(audit);
    expect(saved.persisted).toBe(true);

    const rawStored = localStorage.getItem(STORAGE_KEYS.state) ?? "";
    expect(rawStored).toContain('"encrypted":true');
    expect(rawStored).not.toContain("Clarté et sérénité");

    const loaded = await loadAuditState();
    expect(loaded.kind).toBe("ready");
    if (loaded.kind === "ready") {
      expect(loaded.data.mantraNextYear).toBe("Clarté et sérénité");
    }
  });

  it("returns corrupted status cleanly if stored envelope is tampered", async () => {
    const audit = createDefaultAudit(2026);
    await saveAuditState(audit);
    localStorage.setItem(STORAGE_KEYS.state, '{"encrypted":true,"version":1,"iv":"bad","ciphertext":"tampered"}');
    const loaded = await loadAuditState();
    expect(loaded.kind).toBe("corrupted");
  });

  it("wipes all life_audit:* keys without touching unrelated storage keys", async () => {
    localStorage.setItem("other_app_key", "keep-me");
    await saveAuditState(createDefaultAudit(2026));
    savePrefs({ locale: "en", theme: "dark" });

    wipeAllDeviceData();

    expect(localStorage.getItem("other_app_key")).toBe("keep-me");
    expect(localStorage.getItem(STORAGE_KEYS.state)).toBeNull();
    expect(localStorage.getItem(STORAGE_KEYS.key)).toBeNull();
    expect(loadPrefs()).toEqual({});
  });

  it("degrades gracefully when localStorage throws in private mode", async () => {
    const spy = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("QuotaExceededError", "QuotaExceededError");
    });
    const res = await saveAuditState(createDefaultAudit(2026));
    expect(res.persisted).toBe(false);
    spy.mockRestore();
  });

  it("builds a clean JSON backup filename and payload", () => {
    const audit = createDefaultAudit(2026);
    const backup = buildBackupFileContent(audit);
    expect(backup.filename).toBe("life-audit-2026.json");
    expect(JSON.parse(backup.content).auditYear).toBe(2026);
  });
});
