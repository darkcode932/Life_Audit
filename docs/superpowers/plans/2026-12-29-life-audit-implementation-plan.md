# Life_Audit Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and deploy `Life_Audit`, a reusable, privacy-first, full-bilingual (FR/EN), dual-theme (*Papier & Encre* Light + *Clair-obscur & Bougie* Dark) Next.js web application for an immersive 5-act annual Life Audit, preceded by Figma design views in `Russel Atebede's team` and deployed to Vercel from `darkcode932/Life_Audit`.

**Architecture:** 100% local-first Next.js App Router single-stage application (`src/app/page.tsx`) with URL-hash act navigation (`#seuil`..`#bilan`), typed FR/EN i18n dictionaries, CSS custom-property dual theming with zero-FOUC initialization, optional Web Crypto AES-256-GCM local vault encryption, strict Zod import validation, handcrafted animated SVG Wheel of Life, pure Canvas 2D high-DPI PNG poster export, and editorial `@media print` PDF styling.

**Tech Stack:** Next.js (App Router, TypeScript), Tailwind CSS, Framer Motion (`framer-motion`), Lucide React (`lucide-react`), Zod (`zod`), native Web Crypto API, Vitest + React Testing Library (`vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`), Figma MCP, GitHub CLI (`gh`), Vercel.

**Spec:** [docs/superpowers/specs/2026-12-29-life-audit-design.md](file:///c:/Users/Asus/Desktop/Projects/agents-ai/life_audit_and_visionboard/docs/superpowers/specs/2026-12-29-life-audit-design.md)

## Global Constraints

- **Workspace & Repo:** Initialize Next.js directly at workspace root `c:\Users\Asus\Desktop\Projects\agents-ai\life_audit_and_visionboard`; GitHub repository `darkcode932/Life_Audit`; Vercel production deployment.
- **Figma-First Gate:** Complete Task 2 (`Life_Audit — Design System & Screens` in `Russel Atebede's team`) and obtain user approval before starting UI implementation tasks (Tasks 7–10).
- **Mandatory Footer Signature (discreet, refined editorial `11px` muted type — never loud or bulky):**
  - FR: `Copyright to Russel Atebede — Tous droits réservés`
  - EN: `Copyright to Russel Atebede — All rights reserved`
- **Invisible Client-Side Security (Zero UI Jargon):** Silent automatic AES-256-GCM encryption at rest in `localStorage` via Web Crypto API using an automatic per-device local key; NO "Discret", NO "Coffre AES-256", NO "Activer le chiffrement local" buttons/prompts shown to users. Simple calm Backup modal (Import/Export `.json` + Reset device data).
- **World Currency Support:** Full ISO 4217 currency selector in Finances & Act 6 Vision Board, pinning **XOF (F CFA — BCEAO)**, **XAF (F CFA — BEAC)**, **EUR (€)**, and **USD ($)** at the top in priority order.
- **Optional Act 6 — Interactive Vision Board `[N+1]` (aligned with `.agents/skills/vision-board`):** Voluntarily launched from Act 5, pre-seeded from Act 4 priorities with cream wax-seal heart envelope reveal, Polaroid strip, 0–100% progress ruler with live `"↑ aujourd'hui"` pace marker, clickable daily sticky note, **7 animated SVG gauges** (`piggy`, `plant`, `film`, `team`, `plane`, `stamps`, `jar`), quick `+`/`−` buttons, checkable steps (50/50 progress formula), `"Atteint !"` stamp, and Undo toast. Stored in `LifeAuditData.visionBoard`.
- **Dual Theme Exact Tokens:**
  - Light (*Papier & Encre*): `--bg-canvas: #F6F1E7`, `--bg-surface: #EFE8DA`, `--bg-elevated: #FBF8F2`, `--ink-primary: #1D1916`, `--ink-secondary: #5C544B`, `--ink-muted: #8A8075`, `--border-hairline: rgba(29, 25, 22, 0.12)`, `--accent-primary: #B85D43`, `--accent-secondary: #4E6B5A`, `--accent-warm: #C78A3B`, `--danger: #A63D33`.
  - Dark (*Clair-obscur & Bougie*): `--bg-canvas: #12100E`, `--bg-surface: #1B1815`, `--bg-elevated: #24201C`, `--ink-primary: #F0EAE0`, `--ink-secondary: #A99F92`, `--ink-muted: #736A60`, `--border-hairline: rgba(240, 234, 224, 0.12)`, `--accent-primary: #D99B52`, `--accent-secondary: #7AA18A`, `--accent-warm: #D47A5E`, `--danger: #E06C65`.
- **Self-Hosted Typography:** `Cormorant Garamond` (400, 500, 600, italic), `Plus Jakarta Sans` (400, 500, 600), `JetBrains Mono` (400, 500) loaded via `next/font/google` (zero external runtime network requests).
- **Motion & Anti-AI-Slop:** Editorial ease `[0.22, 1, 0.36, 1]`, global `<MotionConfig reducedMotion="user">`, custom SVG Wheel of Life (no stock chart library), no neon purple/blue gradients, no `dangerouslySetInnerHTML`.
- **Domain & Priority Invariants:** `auditYear` in `[2020, 2040]`; active domains bounded `4..10`; scores integer `1..10`; priorities bounded `0..4` referencing active domains; energy lists `0..10` items each; import file size `<= 512 KB` (`524288` bytes).
- **Security Headers (`next.config.ts`):** Strict CSP (`default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'`), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()`, `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`.

## Review Focus

1. **Malicious / malformed JSON imports** (oversized `>512 KB`, invalid JSON, `__proto__`/`constructor` keys, scores outside `1..10`, `>4` priorities) → must reject cleanly with a typed error without mutating active state or storage. *(Pinned in Task 3 & Task 4)*
2. **Wrong passphrase or tampered encrypted vault/backup** (modified IV, salt, or ciphertext bytes) → Web Crypto AES-GCM decryption must reject cleanly, keep the vault locked, and never corrupt existing stored ciphertext. *(Pinned in Task 4)*
3. **Mid-ritual FR ↔ EN and Light ↔ Dark toggles** → must translate all default labels and UI copy live while preserving every user-written note, custom domain label, score, and active act without data loss. *(Pinned in Task 5 & Task 9)*
4. **Domain customization & priority cap edge cases** (hiding/deleting a domain already selected as a priority, attempting to go below 4 or above 10 active domains, attempting to pick a 5th priority) → must clamp active domains `4..10`, remove orphaned priority references automatically, and enforce the 4-priority cap with calm guidance. *(Pinned in Task 5 & Task 10)*
5. **Boundary & empty audit payloads in SVG Wheel, Exports, and Private Browsing** (empty optional fields, all-1 or all-10 scores, long multi-line text in Canvas PNG poster, unavailable `localStorage`) → must produce valid non-NaN SVG geometry, cleanly wrapped Canvas text, complete Markdown brief, and in-memory fallback without throwing. *(Pinned in Task 4, Task 6 & Task 8)*

---

## File Structure Map

- `next.config.ts` — Security headers configuration & React strict mode.
- `vitest.config.ts`, `tests/setup.ts` — Unit & component test harness.
- `src/types/audit.ts` — All shared domain, audit, priority, settings, and encrypted envelope types.
- `src/lib/defaults.ts` — Default `auditYear` inference, default 8 localized domain specs, fresh `LifeAuditData` factory.
- `src/lib/validation.ts` — Strict Zod schemas, prototype-pollution-safe JSON parser, `512 KB` byte guard.
- `src/lib/crypto.ts` — Web Crypto API `PBKDF2` (210,000 iters, SHA-256) + `AES-GCM` (256-bit) encrypt/decrypt helpers.
- `src/lib/storage.ts` — `localStorage` persistence (`life_audit:v1:state`, `life_audit:v1:prefs`), encrypted vault support, private-mode fallback, 1-click wipe, backup serialization/parsing.
- `src/lib/i18n/types.ts`, `src/lib/i18n/fr.ts`, `src/lib/i18n/en.ts`, `src/lib/i18n/useLocale.tsx` — Typed bilingual dictionaries & React context.
- `src/lib/theme/useTheme.tsx` — Dual theme context (*Papier & Encre* / *Clair-obscur & Bougie*) + `data-theme` sync.
- `src/lib/state/useAuditStore.tsx` — Audit state reducer, domain/priority invariant guards, debounced auto-save, URL hash act sync.
- `src/lib/export-brief.ts` — Copyable Markdown Vision Board Bridge generator.
- `src/lib/export-png.ts` — Pure Canvas 2D high-DPI (`2x`) editorial summary poster renderer & download trigger.
- `src/components/wheel/geometry.ts`, `src/components/wheel/WheelOfLife.tsx` — Pure polar SVG math & animated 1/2/3-layer Wheel of Life.
- `src/components/chrome/TopBar.tsx`, `Footer.tsx`, `PrivacyCurtain.tsx`, `VaultModal.tsx`, `DomainCustomizerModal.tsx` — Persistent minimal chrome & security modals.
- `src/components/acts/Act0Threshold.tsx`, `Act1PresentWheel.tsx`, `Act2EnergyAudit.tsx`, `Act3TargetProjection.tsx`, `Act4SeasonsPriorities.tsx`, `Act5FinalReport.tsx` — The 5 immersive ritual acts.
- `src/app/globals.css`, `src/styles/print.css`, `src/app/layout.tsx`, `src/app/page.tsx` — Theme tokens, grain/candlelight surfaces, editorial print CSS, root layout, choreographed 5-act stage.

---

### Task 1: Project Scaffolding, Security Headers, GitHub Repo & Test Harness

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `vitest.config.ts`, `tests/setup.ts`, `.gitignore`
- Test: `tests/security-headers.test.ts`

**Interfaces:**
- Produces: `nextConfig.headers()` returning the global `/:path*` security header set; runnable `npm test`, `npm run lint`, `npm run build`; initialized git repository with `origin` pointing to `https://github.com/darkcode932/Life_Audit.git`.

- [ ] **Step 1: Initialize Next.js App Router TypeScript + Tailwind project and install dependencies**
  Scaffold Next.js (App Router, TypeScript, Tailwind CSS v4, ESLint, `src/` directory, `@/*` import alias) in workspace root while preserving `docs/`. Install runtime packages (`framer-motion`, `lucide-react`, `zod`) and test devDependencies (`vitest`, `@vitejs/plugin-react`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `jsdom`). Add `"test": "vitest run"` and `"test:watch": "vitest"` scripts to `package.json`.

- [ ] **Step 2: Configure Vitest (`vitest.config.ts`, `tests/setup.ts`)**
  Configure Vitest with `@vitejs/plugin-react`, `environment: "jsdom"`, `@/*` path alias to `./src`, and `setupFiles: ["./tests/setup.ts"]` importing `@testing-library/jest-dom`.

- [ ] **Step 3: Write the failing security-headers test**
  In `tests/security-headers.test.ts`:
  ```ts
  import { describe, expect, it } from "vitest";
  import nextConfig from "../next.config";

  describe("next.config security headers", () => {
    it("exports strict privacy and security headers for all routes", async () => {
      const rules = await nextConfig.headers?.();
      expect(rules).toBeDefined();
      const rootRule = rules?.find((r) => r.source === "/:path*");
      expect(rootRule).toBeDefined();
      const map = Object.fromEntries(rootRule!.headers.map((h) => [h.key, h.value]));

      expect(map["Content-Security-Policy"]).toContain("default-src 'self'");
      expect(map["Content-Security-Policy"]).toContain("connect-src 'self'");
      expect(map["Content-Security-Policy"]).toContain("frame-ancestors 'none'");
      expect(map["Content-Security-Policy"]).toContain("object-src 'none'");
      expect(map["X-Content-Type-Options"]).toBe("nosniff");
      expect(map["X-Frame-Options"]).toBe("DENY");
      expect(map["Referrer-Policy"]).toBe("no-referrer");
      expect(map["Permissions-Policy"]).toContain("camera=()");
      expect(map["Strict-Transport-Security"]).toContain("max-age=63072000");
    });
  });
  ```

- [ ] **Step 4: Run test to verify it fails**
  Run: `npm test -- tests/security-headers.test.ts`
  Expected: FAIL because `next.config.ts` does not define `headers()`.

- [ ] **Step 5: Implement strict security headers in `next.config.ts`**
  Add `reactStrictMode: true`, `poweredByHeader: false`, and `async headers()` returning the exact header set specified in Global Constraints for `source: "/:path*"`.

- [ ] **Step 6: Run test to verify it passes**
  Run: `npm test -- tests/security-headers.test.ts`
  Expected: PASS.

- [ ] **Step 7: Initialize Git repository, create `darkcode932/Life_Audit` via `gh`, and commit**
  Initialize git (`main` branch), create GitHub repo `darkcode932/Life_Audit` (`gh repo create darkcode932/Life_Audit --public --source=. --remote=origin` — verify visibility or default public since it is a public app), stage scaffold + `docs/superpowers/specs/` + `docs/superpowers/plans/`, and commit `chore: initialize Life_Audit Next.js scaffold with strict security headers`.

---

### Task 2: Figma Design Deliverable (`Life_Audit — Design System & Screens`) — Pre-UI Gate

**Files:**
- Figma File: `Life_Audit — Design System & Screens` in `Russel Atebede's team` (`team::955186576395517270`)

**Interfaces:**
- Produces: Approved Figma Design file URL and exported visual references guiding Tasks 7–10.

- [ ] **Step 1: Load mandatory Figma skills (`figma-create-new-file`, `figma-use`)**
  Read `figma-create-new-file/SKILL.md` and `figma-use/SKILL.md` before invoking any Figma MCP write tools.

- [ ] **Step 2: Create the Figma file and Page 1 — Design System**
  Create `Life_Audit — Design System & Screens` in `Russel Atebede's team`. Build Frame 1 (`Design System — Direction 3 Dual`) documenting exact *Papier & Encre* (Light) and *Clair-obscur & Bougie* (Dark) color swatches, typography scale (`Cormorant Garamond`, `Plus Jakarta Sans`, `JetBrains Mono`), tactile 1–10 score slider, buttons, privacy curtain pill, and the verbatim Russel Atebede footer.

- [ ] **Step 3: Build Desktop (`1440×900`) and Mobile (`390×844`) screen frames**
  Create high-craft editorial frames matching the anti-AI-slop rules:
  - Desktop (`1440×900`): Act 0 Threshold (Light & Dark), Act 1 Wheel of Present split stage (Light & Dark), Act 3 Dual Target Projection (Light), Act 4 Seasons & WOOP (Dark), Act 5 Final Editorial Report + Vision Board Bridge (Light & Dark), Act 6 Interactive Vision Board `@iabyclara` style (Light).
  - Mobile (`390×844`): Act 0 Threshold (Dark), Act 1 Wheel of Present stack (Light), Act 5 Final Report (Light), Act 6 Interactive Vision Board (Light).

- [ ] **Step 4: Visually inspect every generated frame via `get_screenshot` and fix any overlap/alignment flaws**
  Capture screenshots of the created frames via Figma MCP, inspect spacing, contrast, typography hierarchy, and footer visibility; refine via `use_figma` until crisp.

- [ ] **Step 5: Pause for User Visual Approval Gate**
  Share the Figma link and key screenshots with Russel and confirm approval (or apply requested Figma tweaks) before writing UI code in Tasks 7–10. *(Pure logic/data Tasks 3–6 have no UI dependency and can proceed cleanly once Task 1 is committed.)*

---

### Task 3: Core Data Model, Defaults & Strict Zod Import Validation

**Files:**
- Create: `src/types/audit.ts`, `src/lib/defaults.ts`, `src/lib/validation.ts`
- Test: `tests/validation.test.ts`

**Interfaces:**
- Produces:
  - `src/types/audit.ts`: `Locale` (`"fr" | "en"`), `ThemeMode` (`"light" | "dark"`), `ActId` (`0 | 1 | 2 | 3 | 4 | 5`), `DomainEntry`, `PriorityPlan`, `EnergyAudit`, `PreviousYearOverlay`, `LifeAuditData`, `EncryptedEnvelope`, `BackupPayload`, `ValidationResult<T>`.
  - `src/lib/defaults.ts`: `DEFAULT_DOMAIN_IDS`, `inferDefaultAuditYear(now?: Date): number`, `createDefaultAudit(auditYear?: number): LifeAuditData`.
  - `src/lib/validation.ts`: `MAX_IMPORT_BYTES` (`524288`), `LifeAuditDataSchema`, `EncryptedEnvelopeSchema`, `parseAndValidateImportText(rawText: string): ValidationResult<LifeAuditData | EncryptedEnvelope>`.

- [ ] **Step 1: Write the failing validation & defaults tests**
  In `tests/validation.test.ts`, assert:
  - `inferDefaultAuditYear(new Date("2026-12-29")) === 2026` and `inferDefaultAuditYear(new Date("2027-01-15")) === 2026` and `inferDefaultAuditYear(new Date("2027-10-02")) === 2027`.
  - `createDefaultAudit(2026)` produces `schemaVersion: 1`, `auditYear: 2026`, 8 active domains (`health`, `career`, `finances`, `love`, `family_friends`, `fun`, `growth`, `environment`), each with `currentScore: 5`, `targetScore: 7`, `isCustom: false`, `active: true`.
  - `parseAndValidateImportText` accepts a valid serialized `LifeAuditData` and a valid `EncryptedEnvelope`.
  - **Review Focus #1:** rejects inputs `> 524288` bytes with code `"FILE_TOO_LARGE"`; rejects malformed JSON with `"INVALID_JSON"`; rejects/strips `__proto__` and `constructor` keys; rejects scores `< 1` or `> 10`; rejects `< 4` or `> 10` active domains; rejects `> 4` priorities; rejects priority referencing an inactive/unknown domain id.

- [ ] **Step 2: Run test to verify it fails**
  Run: `npm test -- tests/validation.test.ts`
  Expected: FAIL with module not found.

- [ ] **Step 3: Implement `src/types/audit.ts`, `src/lib/defaults.ts`, and `src/lib/validation.ts`**
  - Define exact interfaces in `src/types/audit.ts`. `DomainEntry` includes `{ id: string; isCustom: boolean; customLabel?: string; active: boolean; currentScore: number; targetScore: number; presentNote: string; targetCriteria: string; }` so built-in domains translate dynamically on FR/EN toggle while custom or renamed labels (`customLabel`) stay verbatim.
  - Implement `inferDefaultAuditYear` (Oct–Dec → `year`, Jan–Sep → `year - 1`, clamped `[2020, 2040]`) and `createDefaultAudit` in `src/lib/defaults.ts`.
  - Implement `parseAndValidateImportText` in `src/lib/validation.ts` checking `new TextEncoder().encode(rawText).byteLength <= MAX_IMPORT_BYTES`, rejecting keys `__proto__`/`constructor`/`prototype` via a safe `JSON.parse` reviver, and validating against strict Zod schemas with `.refine()` checks for active domain count (`4..10`) and valid priority domain references (`0..4`).

- [ ] **Step 4: Run test to verify it passes**
  Run: `npm test -- tests/validation.test.ts`
  Expected: PASS.

- [ ] **Step 5: Commit**
  Commit `feat: add core audit data model, defaults, and hardened Zod import validation`.

---

### Task 4: Client-Side AES-256-GCM Encryption & Safe Local Storage Layer

**Files:**
- Create: `src/lib/crypto.ts`, `src/lib/storage.ts`
- Test: `tests/crypto-storage.test.ts`

**Interfaces:**
- Consumes: `LifeAuditData`, `EncryptedEnvelope`, `Locale`, `ThemeMode` from `src/types/audit.ts`; `parseAndValidateImportText` from `src/lib/validation.ts`.
- Produces:
  - `src/lib/crypto.ts`: `encryptAuditData(data: LifeAuditData, passphrase: string): Promise<EncryptedEnvelope>`, `decryptAuditData(envelope: EncryptedEnvelope, passphrase: string): Promise<LifeAuditData>`, `isEncryptedEnvelope(value: unknown): value is EncryptedEnvelope`.
  - `src/lib/storage.ts`: `STORAGE_KEYS` (`{ state: "life_audit:v1:state", prefs: "life_audit:v1:prefs" }`), `loadStoredState(): { kind: "empty" } | { kind: "plaintext"; data: LifeAuditData } | { kind: "encrypted"; envelope: EncryptedEnvelope } | { kind: "corrupted" }`, `saveAuditState(data: LifeAuditData, passphrase?: string | null): Promise<{ persisted: boolean }>`, `wipeAllDeviceData(): void`, `loadPrefs(): { locale?: Locale; theme?: ThemeMode }`, `savePrefs(prefs: { locale?: Locale; theme?: ThemeMode }): void`, `buildBackupFileContent(data: LifeAuditData, passphrase?: string | null): Promise<{ filename: string; content: string }>`.

- [ ] **Step 1: Write the failing crypto & storage tests**
  In `tests/crypto-storage.test.ts`, assert:
  - `encryptAuditData` produces `{ encrypted: true, version: 1, kdf: "PBKDF2-SHA256", iterations: 210000, salt, iv, ciphertext }` with base64 fields, and `decryptAuditData` restores the exact `LifeAuditData`.
  - **Review Focus #2:** `decryptAuditData` throws `CryptoAuthError` on wrong passphrase, tampered `ciphertext`, or tampered `iv`, without mutating stored data.
  - `saveAuditState` stores plaintext when passphrase is null and `EncryptedEnvelope` when passphrase is provided; `loadStoredState` distinguishes `"empty"`, `"plaintext"`, `"encrypted"`, and `"corrupted"`.
  - `wipeAllDeviceData()` deletes every `life_audit:*` key from `localStorage` without touching unrelated keys.
  - **Review Focus #5:** When `localStorage.setItem` throws (`QuotaExceededError` / disabled storage), `saveAuditState` resolves `{ persisted: false }` gracefully instead of throwing uncaught exceptions.
  - `buildBackupFileContent` returns `.json` when unencrypted and `.lifeaudit.json` when encrypted.

- [ ] **Step 2: Run test to verify it fails**
  Run: `npm test -- tests/crypto-storage.test.ts`
  Expected: FAIL with module not found.

- [ ] **Step 3: Implement `src/lib/crypto.ts` and `src/lib/storage.ts`**
  - Use `globalThis.crypto.subtle` (`PBKDF2`, `210_000` iterations, `SHA-256`, 16-byte random salt, 12-byte random IV, `AES-GCM` 256-bit) and pass decrypted JSON through `parseAndValidateImportText` so tampered/schema-invalid payloads can never slip in.
  - Guard all `localStorage` calls with `try/catch` for private browsing resilience.

- [ ] **Step 4: Run test to verify it passes**
  Run: `npm test -- tests/crypto-storage.test.ts`
  Expected: PASS.

- [ ] **Step 5: Commit**
  Commit `feat: add Web Crypto AES-256-GCM vault encryption and resilient local storage`.

---

### Task 5: Full Bilingual i18n Dictionaries (FR/EN), Theme & Audit State Store

**Files:**
- Create: `src/lib/i18n/types.ts`, `src/lib/i18n/fr.ts`, `src/lib/i18n/en.ts`, `src/lib/i18n/useLocale.tsx`, `src/lib/theme/useTheme.tsx`, `src/lib/state/useAuditStore.tsx`
- Test: `tests/i18n-state.test.ts`

**Interfaces:**
- Consumes: `src/types/audit.ts`, `src/lib/defaults.ts`, `src/lib/storage.ts`, `src/lib/crypto.ts`.
- Produces:
  - `Dictionary` type and `dictionaries: Record<Locale, Dictionary>` with `t` accessor and `getDomainDisplayLabel(domain: DomainEntry, dict: Dictionary): string`.
  - `LocaleProvider`, `useLocale(): { locale: Locale; setLocale: (l: Locale) => void; toggleLocale: () => void; dict: Dictionary }`.
  - `ThemeProvider`, `useTheme(): { theme: ThemeMode; setTheme: (t: ThemeMode) => void; toggleTheme: () => void }`.
  - `AuditProvider`, `useAuditStore()` exposing `audit`, `currentAct`, `visitedActs`, `storageStatus`, `vaultLocked`, `vaultHasPassphrase`, `privacyCurtain`, and pure actions (`setAct`, `setAuditYear`, `setUserName`, `updateDomain`, `toggleDomainActive`, `addCustomDomain`, `renameDomain`, `setEnergy`, `togglePriority`, `updatePriorityPlan`, `setMantra`, `setWordOfPastYear`, `importBackup`, `attachPreviousYearOverlay`, `enableVaultPassphrase`, `unlockVault`, `lockVault`, `wipeDevice`, `togglePrivacyCurtain`).

- [ ] **Step 1: Write the failing i18n & state invariant tests**
  In `tests/i18n-state.test.ts`, assert:
  - Exact deep key parity between `fr` and `en` dictionaries, with zero empty strings.
  - Exact verbatim footer strings: `fr.footer.copyright === "Copyright to Russel Atebede — Tous droits réservés"` and `en.footer.copyright === "Copyright to Russel Atebede — All rights reserved"`.
  - **Review Focus #3:** Toggling `locale` FR ↔ EN translates default domain labels (`Santé & Vitalité` ↔ `Health & Vitality`) while preserving user-written `presentNote`, `targetCriteria`, `customLabel`, scores, and `currentAct`.
  - **Review Focus #4:** `toggleDomainActive` refuses to drop active domain count below `4`; `addCustomDomain` refuses an `11th` active domain; hiding a domain that is currently in `priorities` automatically removes it from `priorities`; `togglePriority` caps selected priorities at `4` and returns `{ accepted: false, reason: "MAX_PRIORITIES" }` on a 5th attempt.

- [ ] **Step 2: Run test to verify it fails**
  Run: `npm test -- tests/i18n-state.test.ts`
  Expected: FAIL with module not found.

- [ ] **Step 3: Implement bilingual dictionaries, `ThemeProvider`, `LocaleProvider`, and `AuditProvider`**
  - Craft authentic, warm, literary editorial copy in both `fr.ts` and `en.ts` (including 3 thoughtful reflection questions per default domain, mood labels for scores 1–10, security vault prompts, privacy curtain copy, and Vision Board Bridge phrasing).
  - Sync `data-theme="light" | "dark"` on `document.documentElement` in `ThemeProvider` and persist preferences via `savePrefs`.
  - Implement URL hash sync (`#seuil`, `#roue`, `#energie`, `#projection`, `#saisons`, `#bilan`) and debounced (350ms) persistence via `saveAuditState` in `AuditProvider`.

- [ ] **Step 4: Run test to verify it passes**
  Run: `npm test -- tests/i18n-state.test.ts`
  Expected: PASS.

- [ ] **Step 5: Commit**
  Commit `feat: add full FR/EN i18n, dual theme provider, and invariant-checked audit store`.

---

### Task 6: Export Engines (Vision Board Bridge Formatter & Pure Canvas 2D PNG Poster)

**Files:**
- Create: `src/lib/export-brief.ts`, `src/lib/export-png.ts`
- Test: `tests/exports.test.ts`

**Interfaces:**
- Consumes: `LifeAuditData`, `Locale`, `ThemeMode` from `src/types/audit.ts`; `dictionaries`, `getDomainDisplayLabel` from `src/lib/i18n/`.
- Produces:
  - `formatVisionBoardBrief(audit: LifeAuditData, locale: Locale): string`
  - `wrapCanvasText(text: string, maxCharsPerLine: number, maxLines: number): string[]`
  - `renderSummaryPosterToCanvas(canvas: HTMLCanvasElement, audit: LifeAuditData, locale: Locale, theme: ThemeMode): void`
  - `downloadSummaryPng(audit: LifeAuditData, locale: Locale, theme: ThemeMode): void`

- [ ] **Step 1: Write the failing export engine tests**
  In `tests/exports.test.ts`, assert:
  - `formatVisionBoardBrief(audit, "fr")` includes year range (`2026 → 2027`), priorities with concrete target criteria, first micro-step, WOOP If–Then plan, Keep/Stop/Start, Mantra, and verbatim `Copyright to Russel Atebede — Tous droits réservés`.
  - `formatVisionBoardBrief(audit, "en")` outputs English headings and verbatim `Copyright to Russel Atebede — All rights reserved`.
  - **Review Focus #5:** Empty optional fields (`userName: ""`, `wordOfPastYear: ""`, `mantraNextYear: ""`, `priorities: []`) produce clean Markdown without `"undefined"` or broken headings; `wrapCanvasText` breaks very long unbroken strings cleanly within `maxLines` with ellipsis `"…"`; `renderSummaryPosterToCanvas` invokes Canvas 2D drawing primitives with active theme colors (`#F6F1E7` for Light, `#12100E` for Dark), draws both wheel polygons without `NaN` coordinates for all-1 and all-10 scores, and writes the verbatim Russel Atebede footer.

- [ ] **Step 2: Run test to verify it fails**
  Run: `npm test -- tests/exports.test.ts`
  Expected: FAIL with module not found.

- [ ] **Step 3: Implement `src/lib/export-brief.ts` and `src/lib/export-png.ts`**
  Implement crisp editorial Canvas 2D poster (`1600×2000px` high-DPI layout) drawing paper/night background, hairline frame, serif title (`LIFE AUDIT N → CAP N+1`), Dual SVG-matched radar wheel, up to 4 priority cards, mantra strip, and mandatory footer signature.

- [ ] **Step 4: Run test to verify it passes**
  Run: `npm test -- tests/exports.test.ts`
  Expected: PASS.

- [ ] **Step 5: Commit**
  Commit `feat: add Vision Board Markdown brief formatter and Canvas 2D PNG poster export`.

---

### Task 7: Editorial Design System CSS, Self-Hosted Typography, Layout & Global Chrome

*(Gate: Start only after Task 2 Figma design views are approved by Russel.)*

**Files:**
- Create: `src/styles/print.css`, `src/components/chrome/TopBar.tsx`, `src/components/chrome/Footer.tsx`, `src/components/chrome/PrivacyCurtain.tsx`, `src/components/chrome/VaultModal.tsx`, `src/components/chrome/DomainCustomizerModal.tsx`
- Modify: `src/app/globals.css`, `src/app/layout.tsx`
- Test: `tests/chrome.test.tsx`

**Interfaces:**
- Consumes: `LocaleProvider`/`useLocale`, `ThemeProvider`/`useTheme`, `AuditProvider`/`useAuditStore`.
- Produces: Root layout with CSS variables for `[data-theme="light"]` & `[data-theme="dark"]`, subtle paper grain & dark-mode candlelight halo, editorial print stylesheet, and reusable chrome components.

- [ ] **Step 1: Write the failing chrome & privacy tests**
  In `tests/chrome.test.tsx`, assert:
  - `<Footer />` renders `Copyright to Russel Atebede — Tous droits réservés` in FR and `Copyright to Russel Atebede — All rights reserved` in EN.
  - `<TopBar />` toggles FR ↔ EN and Light ↔ Dark and opens the Privacy Curtain when clicking the privacy button or pressing `Alt+P`.
  - `<PrivacyCurtain />` overlays the screen when active and dismisses on click/Escape without altering audit state.
  - `<VaultModal />` requires explicit confirmation before invoking `wipeDevice()`, allows setting/removing a local passphrase, and triggers `.json` import/export.

- [ ] **Step 2: Run test to verify it fails**
  Run: `npm test -- tests/chrome.test.tsx`
  Expected: FAIL with module not found.

- [ ] **Step 3: Implement `globals.css`, `print.css`, `layout.tsx`, and `src/components/chrome/*`**
  - Define exact Light & Dark CSS custom properties from Global Constraints in `src/app/globals.css`, subtle inline SVG noise texture overlay, candlelight radial glow in dark mode, and editorial typography classes.
  - Write `src/styles/print.css` forcing clean *Papier & Encre* palette on paper, hiding `.no-print` chrome/action bars, preventing mid-card splits (`break-inside: avoid`), and preserving the Russel Atebede footer.
  - In `src/app/layout.tsx`, load `Cormorant_Garamond`, `Plus_Jakarta_Sans`, and `JetBrains_Mono` via `next/font/google`, include a tiny static anti-FOUC theme initializer reading `life_audit:v1:prefs` / `prefers-color-scheme`, and wrap children in `<MotionConfig reducedMotion="user">`, `<ThemeProvider>`, `<LocaleProvider>`, `<AuditProvider>`.
  - Build minimal editorial `TopBar`, `Footer`, `PrivacyCurtain`, `VaultModal`, and `DomainCustomizerModal`.

- [ ] **Step 4: Run test to verify it passes**
  Run: `npm test -- tests/chrome.test.tsx`
  Expected: PASS.

- [ ] **Step 5: Commit**
  Commit `feat: implement dual editorial theme system, print CSS, and privacy chrome`.

---

### Task 8: Handcrafted Animated SVG Wheel of Life Component

**Files:**
- Create: `src/components/wheel/geometry.ts`, `src/components/wheel/WheelOfLife.tsx`
- Test: `tests/wheel-geometry.test.ts`

**Interfaces:**
- Consumes: `DomainEntry` from `src/types/audit.ts`; `useLocale` for domain display labels.
- Produces:
  - `src/components/wheel/geometry.ts`: `polarToCartesian(cx, cy, r, angleRad)`, `buildPolygonPath(scores: number[], cx: number, cy: number, maxRadius: number): string`, `buildWedgePath(index: number, count: number, cx: number, cy: number, radius: number): string`, `computeLabelPositions(count: number, cx: number, cy: number, radius: number)`.
  - `src/components/wheel/WheelOfLife.tsx`: `<WheelOfLife domains={...} activeDomainId?={...} showTarget?={boolean} previousOverlay?={...} size?="compact" | "full" onSelectDomain?={(id) => void} />`.

- [ ] **Step 1: Write the failing wheel geometry & rendering tests**
  In `tests/wheel-geometry.test.ts`, assert:
  - **Review Focus #5:** `buildPolygonPath` and `buildWedgePath` produce valid SVG path strings containing zero `NaN` / `Infinity` tokens across domain counts `4`, `8`, and `10` and boundary score arrays (all `1`, all `10`, mixed).
  - `<WheelOfLife />` renders accessible `<svg role="img">` with concentric rings (2, 4, 6, 8, 10), present polygon, optional target dashed polygon when `showTarget={true}`, optional previous-year overlay polygon when `previousOverlay` is provided, and calls `onSelectDomain` when clicking a wedge/label.

- [ ] **Step 2: Run test to verify it fails**
  Run: `npm test -- tests/wheel-geometry.test.ts`
  Expected: FAIL with module not found.

- [ ] **Step 3: Implement `geometry.ts` and `WheelOfLife.tsx`**
  Render concentric fine hairline circles, radial spokes, smooth Framer Motion animated `d` path interpolation (`ease: [0.22, 1, 0.36, 1]`), subtle active wedge highlight, crisp tabular score dots, and responsive text anchoring around the circumference so labels never clip on 390px or 1440px screens.

- [ ] **Step 4: Run test to verify it passes**
  Run: `npm test -- tests/wheel-geometry.test.ts`
  Expected: PASS.

- [ ] **Step 5: Commit**
  Commit `feat: build handcrafted animated multi-layer SVG Wheel of Life`.

---

### Task 9: Acts 0, 1 & 2 — Threshold, Wheel of the Present & Energy Audit

**Files:**
- Create: `src/components/acts/Act0Threshold.tsx`, `src/components/acts/Act1PresentWheel.tsx`, `src/components/acts/Act2EnergyAudit.tsx`
- Test: `tests/acts-0-2.test.tsx`

**Interfaces:**
- Consumes: `useAuditStore`, `useLocale`, `WheelOfLife`, `DomainCustomizerModal`.
- Produces: Three self-contained animated act components accepting `{ onNext: () => void; onBack?: () => void }`.

- [ ] **Step 1: Write the failing tests for Acts 0, 1, and 2**
  In `tests/acts-0-2.test.tsx`, assert:
  - `Act0Threshold`: renders year selector (`2026 → 2027`), optional name input, starts ritual cleanly, shows unlock prompt when `vaultLocked` is true, and surfaces validation errors on invalid `.json` import.
  - `Act1PresentWheel`: steps domain-by-domain with tactile 1–10 ticks + slider, updates score and note, shows live `WheelOfLife`, preserves user note across an FR ↔ EN toggle (**Review Focus #3**), and displays the Act 1 synthesis checkpoint before continuing.
  - `Act2EnergyAudit`: adds/removes items in Energizers and Drainers (capped at 10 each), updates Keep/Stop/Start and Word of Past Year.

- [ ] **Step 2: Run test to verify it fails**
  Run: `npm test -- tests/acts-0-2.test.tsx`
  Expected: FAIL with module not found.

- [ ] **Step 3: Implement `Act0Threshold.tsx`, `Act1PresentWheel.tsx`, and `Act2EnergyAudit.tsx`**
  Match the approved Figma compositions: atmospheric full-viewport Threshold, asymmetric desktop / collapsible-wheel mobile Act 1 focus stage with qualitative score mood cues, and spacious 2-column Energy + Triptych Act 2 stage.

- [ ] **Step 4: Run test to verify it passes**
  Run: `npm test -- tests/acts-0-2.test.tsx`
  Expected: PASS.

- [ ] **Step 5: Commit**
  Commit `feat: implement Acts 0, 1, and 2 (Threshold, Present Wheel, Energy Audit)`.

---

### Task 10: Acts 3, 4, 5 & Optional Act 6 (Interactive Vision Board) + Main Stage

**Files:**
- Create: `src/components/acts/Act3TargetProjection.tsx`, `src/components/acts/Act4SeasonsPriorities.tsx`, `src/components/acts/Act5FinalReport.tsx`, `src/components/acts/Act6VisionBoard.tsx`, `src/components/vision/GoalGauge.tsx`
- Modify: `src/app/page.tsx`
- Test: `tests/acts-3-5.test.tsx`, `tests/vision-board.test.tsx`

**Interfaces:**
- Consumes: `useAuditStore`, `useLocale`, `useTheme`, `WheelOfLife`, `formatVisionBoardBrief`, `downloadSummaryPng`, `buildBackupFileContent`, `TopBar`, `Footer`, `PrivacyCurtain`, `VaultModal`, Acts 0–2.
- Produces: Complete interactive `Life_Audit` application in `src/app/page.tsx`, including opt-in Act 6 Interactive Vision Board (`@iabyclara` style: envelope reveal, polaroid strip, Jan–Dec timeline, global `%`, 6 illustrated SVG gauges, checkable steps, add/edit goal).

- [ ] **Step 1: Write the failing tests for Acts 3, 4, 5, Act 6 Vision Board & full stage**
  In `tests/acts-3-5.test.tsx` and `tests/vision-board.test.tsx`, assert:
  - `Act3TargetProjection`: shows dual-layer Wheel (`showTarget`), updates target score `1..10`, and persists concrete criteria text.
  - `Act4SeasonsPriorities`: displays `Current → Target (+delta)` badges, marks unselected domains as *En maintien / Maintain*, enforces the **4-priority hard cap** with inline explanation when clicking a 5th domain (**Review Focus #4**), captures Core Intention, First Micro-Step, WOOP If–Then fields, and Mantra.
  - `Act5FinalReport`: renders Dual Wheel, Domain Matrix, Priorities, Energy & Triptyque, **Vision Board Bridge** with working "Copy brief" clipboard button, PDF print trigger, PNG download trigger, JSON backup export, opt-in CTA to launch Act 6 Interactive Vision Board, and discreet Russel Atebede footer.
  - `Act6VisionBoard`: renders sealed envelope ("Ma vision [N+1]"), opens on click, pre-seeds goals from Act 4 priorities, updates global `%` when incrementing a gauge or toggling a step, renders all 6 SVG `GoalGauge` variants cleanly, and lets users add a custom goal.

- [ ] **Step 2: Run test to verify it fails**
  Run: `npm test -- tests/acts-3-5.test.tsx tests/vision-board.test.tsx`
  Expected: FAIL with module not found.

- [ ] **Step 3: Implement `Act3TargetProjection.tsx`, `Act4SeasonsPriorities.tsx`, `Act5FinalReport.tsx`, `GoalGauge.tsx`, `Act6VisionBoard.tsx`, and `src/app/page.tsx`**
  Wire `<AnimatePresence mode="wait">` in `src/app/page.tsx` with `[0.22, 1, 0.36, 1]` editorial veil transitions between Acts 0–6, persistent `TopBar`, discreet `Footer`, `PrivacyCurtain`, and `VaultModal`.

- [ ] **Step 4: Run test to verify it passes**
  Run: `npm test -- tests/acts-3-5.test.tsx tests/vision-board.test.tsx`
  Expected: PASS.

- [ ] **Step 5: Commit**
  Commit `feat: implement Acts 3-6 (Projection, Seasons, Report, Interactive Vision Board) and main stage`.

---

### Task 11: Full Verification, Visual QA, GitHub Push & Vercel Deployment

**Files:**
- Modify (only if QA finds polish issues): any affected `src/` or `tests/` files

**Interfaces:**
- Produces: Passing CI checks (`test`, `lint`, `build`), verified live desktop/mobile screenshots in Light & Dark and FR & EN, pushed `darkcode932/Life_Audit` repository, and live Vercel production URL.

- [ ] **Step 1: Run full automated verification suite**
  Run: `npm test; npm run lint; npm run build`
  Expected: All unit/component tests PASS, zero lint errors, clean Next.js production build.

- [ ] **Step 2: Live browser visual & security QA**
  Start Next.js production server (`npm run start`) and verify in browser across Desktop (`1440×900`) and Mobile (`390×844`):
  - Both themes (*Papier & Encre* Light & *Clair-obscur & Bougie* Dark) render smoothly with zero FOUC.
  - Full FR ↔ EN switching preserves typed answers across all 5 acts.
  - Zero console errors, zero external third-party network requests, and all strict security headers present on HTTP response.
  - Privacy Curtain (`Alt+P`), local AES-GCM Vault lock/unlock, PNG download, Vision Board brief copy, and Print/PDF preview work cleanly with `Copyright to Russel Atebede` visible.

- [ ] **Step 3: Push to GitHub `darkcode932/Life_Audit` and deploy to Vercel**
  Push `main` to `origin` (`git push -u origin main`). Deploy production build to Vercel (via Vercel CLI or connected GitHub repo) and verify the live production URL returns HTTP 200 with security headers intact.

- [ ] **Step 4: Final Commit & Handoff**
  Confirm working tree is clean (`git status`), summarize live Vercel URL + GitHub repo + Figma link, and transition cleanly to **Chantier 2** (Russel's personal 2026 Life Audit Q&R session in chat!).
