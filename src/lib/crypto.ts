import type { EncryptedEnvelope, LifeAuditData } from "@/types/audit";
import { EncryptedEnvelopeSchema, parseAndValidateImportText } from "./validation";

export class CryptoIntegrityError extends Error {
  constructor(message = "Failed to verify or decrypt local audit data.") {
    super(message);
    this.name = "CryptoIntegrityError";
  }
}

function getSubtle(): SubtleCrypto {
  const c = globalThis.crypto;
  if (!c?.subtle) {
    throw new CryptoIntegrityError("Web Crypto API is unavailable in this environment.");
  }
  return c.subtle;
}

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function fromBase64(b64: string): Uint8Array {
  try {
    const binary = atob(b64);
    const out = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      out[i] = binary.charCodeAt(i);
    }
    return out;
  } catch {
    throw new CryptoIntegrityError("Invalid base64 encoding.");
  }
}

export async function generateLocalKeyBase64(): Promise<string> {
  const bytes = new Uint8Array(32);
  globalThis.crypto.getRandomValues(bytes);
  return toBase64(bytes);
}

async function importAesKey(rawKeyBase64: string): Promise<CryptoKey> {
  const raw = fromBase64(rawKeyBase64);
  if (raw.byteLength !== 32) {
    throw new CryptoIntegrityError("Invalid AES-256 key length.");
  }
  return getSubtle().importKey("raw", raw.buffer as ArrayBuffer, { name: "AES-GCM" }, false, [
    "encrypt",
    "decrypt",
  ]);
}

export async function encryptWithRawKey(
  data: LifeAuditData,
  rawKeyBase64: string
): Promise<EncryptedEnvelope> {
  const key = await importAesKey(rawKeyBase64);
  const iv = new Uint8Array(12);
  globalThis.crypto.getRandomValues(iv);
  const encoded = new TextEncoder().encode(JSON.stringify(data));
  const encryptedBuffer = await getSubtle().encrypt(
    { name: "AES-GCM", iv: iv.buffer as ArrayBuffer },
    key,
    encoded.buffer as ArrayBuffer
  );
  return {
    encrypted: true,
    version: 1,
    iv: toBase64(iv),
    ciphertext: toBase64(new Uint8Array(encryptedBuffer)),
  };
}

export async function decryptWithRawKey(
  envelope: unknown,
  rawKeyBase64: string
): Promise<LifeAuditData> {
  const parsedEnv = EncryptedEnvelopeSchema.safeParse(envelope);
  if (!parsedEnv.success) {
    throw new CryptoIntegrityError("Invalid encrypted envelope structure.");
  }
  const key = await importAesKey(rawKeyBase64);
  const iv = fromBase64(parsedEnv.data.iv);
  const ciphertext = fromBase64(parsedEnv.data.ciphertext);

  if (iv.byteLength !== 12 || ciphertext.byteLength < 16) {
    throw new CryptoIntegrityError("Malformed IV or ciphertext length.");
  }

  let decryptedBuffer: ArrayBuffer;
  try {
    decryptedBuffer = await getSubtle().decrypt(
      { name: "AES-GCM", iv: iv.buffer as ArrayBuffer },
      key,
      ciphertext.buffer as ArrayBuffer
    );
  } catch {
    throw new CryptoIntegrityError("AES-GCM authentication failed.");
  }

  const plaintext = new TextDecoder().decode(decryptedBuffer);
  const validated = parseAndValidateImportText(plaintext, { skipSizeLimit: true });
  if (!validated.ok) {
    throw new CryptoIntegrityError(`Decrypted payload invalid: ${validated.message}`);
  }
  return validated.data;
}
