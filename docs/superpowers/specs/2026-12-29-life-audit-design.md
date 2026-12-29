# Life_Audit — Design Document

**Date:** 2026-12-29  
**Owner:** Russel Atebede  
**Repository:** `darkcode932/Life_Audit`  
**Target Hosting:** Vercel (Next.js App Router)  
**Scope Size:** Full Project (Figma design views + Next.js web application + GitHub & Vercel deployment)

---

## 1. Intent & Why

**Life_Audit** is a public, reusable, end-of-year interactive web application that guides anyone through an honest annual review (e.g., auditing 2026 to prepare 2027, then reusing the same ritual every December/January for 2027 → 2028 and beyond).

Most people jump straight into creating a Vision Board without first measuring where they actually stand. **Life_Audit** fills that gap with a calm, emotionally immersive, step-by-step reflection ritual grounded in:
1. **The Wheel of Life (3-Step Method)**: honest current scoring (1–10), concrete target definitions for the upcoming year, and disciplined prioritization (3–4 focus areas max — the "seasons of life" principle).
2. **Evidence-based behavioral psychology**: energy audit (energizers vs. drainers), Keep / Stop / Start triad, first micro-step, and WOOP "If–Then" obstacle planning.

**Core boundary:** `Life_Audit` never forces an automated Vision Board. At the end of the 5-act Life Audit, the user gets a rich, printable/exportable **Final Editorial Report** with a **"Vision Board Bridge / Guide"** — AND can optionally open **Act 6 — Interactive Vision Board `[N+1]`** (inspired by `@iabyclara`), pre-seeded from their chosen priority seasons so they can track their goals all year long if they wish.

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- **Reusable every year:** No hardcoded years. The user picks `auditYear` (e.g., `2026`), and the app frames the ritual as `auditYear` → `auditYear + 1` (e.g., `2026 → 2027`). Default `auditYear` is inferred from the current date (Oct–Dec → current year; Jan–Sep → previous year), editable between `2020` and `2040`.
- **Guided, emotionally immersive flow:** 5 sequential acts (Threshold → Wheel of the Present → Energy Audit → Target Projection → Seasons & Final Report) with one focused prompt at a time, tactile interactions, a live-drawing custom SVG Wheel of Life, and choreographed transitions.
- **Full Bilingual Support (FR / EN):** Instant language switch (`FR | EN`) available at every step without page reload or losing user input. Translates all UI copy, default domain labels, introspection prompts, report headings, and exports while preserving user-written text verbatim.
- **Dual Immersive Theme (Direction 3):**
  - **Light Mode — *Papier & Encre* (Paper & Ink):** Warm editorial notebook atmosphere (textured linen cream, charcoal ink, terracotta & sage accents).
  - **Dark Mode — *Clair-obscur & Bougie* (Chiaroscuro & Candlelight):** Deep warm espresso night, warm ivory typography, soft amber/candlelight glow.
  - Smooth theme switching with zero flash of unstyled content (FOUC).
- **Mandatory Understated Footer Signature:** Present cleanly and discreetly on every screen and export (refined small editorial type `11px`, muted ink, never loud or heavy — clearly signed as Russel's app):
  - FR: `Copyright to Russel Atebede — Tous droits réservés`
  - EN: `Copyright to Russel Atebede — All rights reserved`
- **Optional Interactive Vision Board (`Act 6`, `@iabyclara` style):** Triggered voluntarily from Act 5 once the audit is done (pre-seeded from Act 4 priorities, fully customizable): envelope reveal (*"Ma vision [N+1]"*), polaroid moodboard strip, Jan–Dec timeline + global `%`, mantra banner, and interactive goal cards with 6 selectable illustrated SVG gauges (piggy bank, growing plant, journey route, session dots, memory jar, milestone shelf), quick increment buttons, and checkable steps — persisted in the same private local vault & backups.
- **Privacy-First & Invisible Security (Zero Accounts, Zero Jargon):**
  - 100% local-first (`localStorage` auto-save). Zero personal reflection data ever leaves the browser.
  - **Silent automatic AES-256-GCM encryption at rest** in `localStorage` via Web Crypto API using an auto-generated local device key (never shown to the user, zero passphrases or technical "AES-256" / "Discret" badges that could trigger anxiety).
  - Calm, human-friendly **Backup / Data menu** (Import `.json`, Export `.json`, Reset local data) + strict HTTP security headers (CSP, `Referrer-Policy: no-referrer`, `X-Frame-Options: DENY`), strict Zod schema validation (`<= 512 KB`, prototype-pollution-safe), and zero `dangerouslySetInnerHTML`.
- **Global World Currency Selector (Finances & Vision Board):**
  - User chooses freely among **all ISO 4217 world currencies**, with **XOF (F CFA — BCEAO)**, **XAF (F CFA — BEAC)**, **EUR (€ — Euro)**, and **USD ($ — US Dollar)** pinned at the top in priority order.
- **Optional Interactive Vision Board (`Act 6`, aligned with `.agents/skills/vision-board`):** Triggered voluntarily from Act 5 once the audit is done (pre-seeded from Act 4 priorities, fully customizable): cream wax-seal heart envelope (*"Ma vision [N+1]"*), Polaroid photo collage, 0–100% ruler with live `"↑ aujourd'hui"` pace marker, clickable daily taped sticky note, and interactive goal cards with **7 animated SVG gauges** (`piggy`, `plant`, `film`, `team`, `plane`, `stamps`, `jar`), quick `+`/`−` buttons, checkable steps (50/50 progress formula), `"Atteint !"` stamp, and Undo toast — persisted in the same silent encrypted local store & `.json` backups.
- **Responsive Design:** Equally refined and tactile on mobile phones (`375px+`), tablets, and wide desktops (`1440px+`).
- **Figma-First Visual Validation:** Create a Figma file in `Russel Atebede's team` presenting the design system and key Desktop & Mobile screens in both themes for review before implementing the UI.
- **Production Deployment:** Clean GitHub repo `darkcode932/Life_Audit` deployed live on Vercel.

### Non-Goals
- User accounts, authentication, cloud database, or server-side storage of audits.
- Forced/automatic Vision Board generation (Act 6 is strictly opt-in from Act 5).
- Server-side PDF rendering in v1 (v1 uses high-resolution client-side Canvas PNG export + bespoke editorial `@media print` CSS for PDF).
- Social sharing feeds, community comments, or third-party analytics/tracking.

### Anti-Goals (Failure Conditions)
- **"AI Slop" Aesthetics:** No purple/blue neon gradients, no generic glassmorphic SaaS cards, no cluttered multi-field forms, no default `recharts`/`chart.js` radar charts that look like a corporate BI dashboard.
- **Losing User Progress:** Toggling FR/EN, switching Light/Dark, refreshing the browser, or navigating back between acts must never lose typed answers.
- **Janky or Inaccessible Motion:** Transitions must remain 60 fps on mobile, never block input, and degrade gracefully when `prefers-reduced-motion: reduce` is enabled.

---

## 3. Approaches Considered

Three architectural approaches were evaluated during brainstorming:

1. **Approach 1 — 100% Local-First & Editorial Next.js App Router *(Selected)***
   - Next.js App Router + TypeScript + Tailwind CSS + Framer Motion (`motion`) + custom animated SVG Wheel of Life.
   - `localStorage` auto-save + optional Web Crypto AES-256-GCM passphrase encryption + `.json` / `.lifeaudit.json` backup import/export + client-side Canvas PNG summary export + custom `@media print` editorial PDF.
   - **Trade-off:** Guarantees absolute privacy (zero user content ever hits a server) and zero backend cost on Vercel. Print-to-PDF layout relies on the browser print engine (styled carefully via dedicated print CSS, though minor pixel differences across browsers are acceptable).
2. **Approach 2 — Local-First + Next.js Node.js API Routes for Server-Side Exports**
   - Same UX, plus stateless Node.js API routes (`@react-pdf/renderer` / Satori) to render identical PNG/PDF binaries across iOS, Android, and Desktop.
   - **Trade-off:** Pixel-identical exports on mobile browsers, but requires maintaining duplicate export templates and transiently transmitting intimate personal reflections over the network.
3. **Approach 3 — URL-Routed i18n (`/fr`, `/en`) with `next-intl` + IndexedDB**
   - Separate locale URL trees for bilingual SEO and IndexedDB for heavy multi-year archives or photos.
   - **Trade-off:** Higher architectural complexity (locale middleware, async storage layer) unnecessary for text-and-score reflection data in v1.

**Decision:** **Approach 1**, reinforced with dedicated client-side security & privacy controls (optional Web Crypto encryption, Privacy Curtain, 1-click wipe, strict CSP/security headers, and Zod import validation).

---

## 4. Visual Design System & Motion Philosophy

### Dual Theme Tokens (Direction 3)

| Token | Light — *Papier & Encre* | Dark — *Clair-obscur & Bougie* | Usage |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#F6F1E7` (Warm Linen) | `#12100E` (Warm Espresso Night) | Primary page canvas |
| `--bg-surface` | `#EFE8DA` (Soft Parchment) | `#1B1815` (Smoked Umber) | Cards, panels, inputs |
| `--bg-elevated` | `#FBF8F2` (Fine Paper) | `#24201C` (Warm Charcoal) | Modals, elevated controls |
| `--ink-primary` | `#1D1916` (Charcoal Ink) | `#F0EAE0` (Warm Ivory) | Headlines, primary copy |
| `--ink-secondary` | `#5C544B` (Sepia Ink) | `#A99F92` (Warm Ash) | Subtitles, prompts, labels |
| `--ink-muted` | `#8A8075` (Pencil Graphite) | `#736A60` (Dim Stone) | Hairlines, metadata, footer |
| `--border-hairline` | `rgba(29, 25, 22, 0.12)` | `rgba(240, 234, 224, 0.12)` | 1px editorial dividers |
| `--accent-primary` | `#B85D43` (Terracotta) | `#D99B52` (Candlelight Amber) | Primary CTA, current wheel fill, focus rings |
| `--accent-secondary` | `#4E6B5A` (Sage Leaf) | `#7AA18A` (Muted Moss) | Target wheel overlay, positive deltas, completion |
| `--accent-warm` | `#C78A3B` (Ochre) | `#D47A5E` (Ember Clay) | Priority badges, candlelight radial halo |
| `--danger` | `#A63D33` (Crimson Ink) | `#E06C65` (Warm Coral Red) | Data wipe, validation errors |

### Typography (`[Call: Self-hosted via next/font/google — zero external runtime calls]`)
- **Display & Editorial Headings / Quotes:** `Cormorant Garamond` (weights 400, 500, 600, italic) — expressive, literary, timeless.
- **Body & Interactive UI:** `Plus Jakarta Sans` (weights 400, 500, 600) — clean humanist readability on mobile and desktop.
- **Scores, Years & Deltas:** `JetBrains Mono` (weights 400, 500) with `tabular-nums` — crisp numerical precision for `4/10 → 8/10`.

### Tactile Details (Anti-AI-Slop Rules)
- Ultra-subtle inline SVG fractal noise paper grain overlay (`opacity: 0.03` in Light, `0.04` in Dark, `pointer-events: none`).
- In Dark mode (*Clair-obscur & Bougie*), a soft, slow-breathing radial candlelight halo (`radial-gradient` in warm amber at `6–9%` opacity) anchored behind the active Wheel of Life or focal card.
- Editorial layout: generous whitespace, 1px hairline rules, Roman/numeric act markers (`ACT I`, `01 / 08`), no heavy drop shadows, no pill-spam, no cartoon emojis in UI chrome (custom thin-stroke `1.5px` SVG icons / Lucide icons only).

### Motion Choreography
- **Easing curve:** Custom editorial ease `[0.22, 1, 0.36, 1]` across page/act transitions (never bouncy cartoon springs).
- **Act transitions:** Full-stage veil fade + gentle `16px` vertical drift (`380ms`), with staggered serif title & prompt reveal (`60ms` stagger).
- **Live SVG Wheel of Life:**
  - Handcrafted custom SVG with concentric rings (2, 4, 6, 8, 10), radial spokes, domain labels positioned cleanly around the circumference, smooth interpolated polygon/petal morphing on score change, active wedge highlight, and dual-layer overlay in Acts 3 & 5 (solid terracotta/amber polygon for `auditYear` + translucent dashed sage polygon for `auditYear + 1` target + optional dotted archive polygon if a prior year was imported).
- **Accessibility:** Global `MotionConfig reducedMotion="user"` so users with `prefers-reduced-motion` get instant cross-fades.

---

## 5. User Journey & Functional Specification

### Global Chrome
- **Top Bar (minimal, translucent backdrop, sticky):**
  - Left: `Life_Audit` serif wordmark + current year badge (`2026 → 2027`).
  - Center (Acts 1–6): Subtle act stepper (clickable to jump to any already-visited act).
  - Right (calm, zero technical jargon):
    - **Theme toggle**: smooth sun/flame icon switching *Papier & Encre* ↔ *Clair-obscur & Bougie*.
    - **Language toggle**: crisp `FR | EN` pill switching all text live.
    - **Backup / Data button** (subtle bookmark/download icon): opens a calm modal to Export `.json`, Import `.json` (or prior-year archive), or Reset this device's data.
- **Footer (persistent across all screens, discreet `11px` muted editorial type):**
  - `Copyright to Russel Atebede — Tous droits réservés` (FR) / `Copyright to Russel Atebede — All rights reserved` (EN).
  - Discreet trust line: `Privé · Reste sur votre appareil` / `Private · Stays on your device`.

### Act 0 — Le Seuil / The Threshold
- Full-height editorial welcome stage.
- Headline: *"Avant de rêver [N+1], regarde [N] en face."* / *"Before dreaming of [N+1], look honestly at [N]."*
- **Audit Year Selector:** Elegant year stepper/dropdown (`auditYear` → `auditYear + 1`).
- **Optional First Name input:** Personalizes headings and the Final Report (can be left blank).
- **Resume / Start CTA:**
  - If an active draft exists in `localStorage` (unlocked): primary CTA **"Reprendre mon audit [Year]"** + secondary **"Nouvel audit"**.
  - If an encrypted vault exists in `localStorage`: prompts for passphrase to unlock (with option to reset/start fresh if forgotten).
  - Otherwise: primary CTA **"Commencer le rituel"** / **"Begin the ritual"**.
- **Secondary Actions:**
  - **"Importer une sauvegarde"** (`.json` or encrypted `.lifeaudit.json`): lets users either resume an audit from another device OR attach a previous year's audit (e.g. `2025`) as a historical reference overlay on the Wheel.
  - **"Activer le chiffrement local (optionnel)"**: lets privacy-conscious users set a local passphrase before starting.

### Act 1 — La Roue du Présent / Wheel of the Present
- **Default 8 Domains** (each with localized FR/EN name, short descriptor, and 3 targeted reflection prompts inspired by the reference methodology):
  1. `health` — Santé & Vitalité / Health & Vitality
  2. `career` — Carrière & Travail / Career & Work
  3. `finances` — Finances & Sécurité / Finances & Security
  4. `love` — Amour & Couple / Love & Romance
  5. `family_friends` — Famille & Amis / Family & Friends
  6. `fun` — Loisirs & Plaisir / Fun & Recreation
  7. `growth` — Développement personnel & Sens / Personal Growth & Meaning
  8. `environment` — Environnement & Cadre de vie / Environment & Living Space
- **Domain Customization:** Subtle "Personnaliser mes domaines" / "Customize domains" trigger before or during Act 1 allowing users to rename any domain, toggle off irrelevant domains (min 4 active), or add custom domains (max 10 active).
- **Interactive Experience (one domain at a time):**
  - Desktop: Asymmetric 2-column stage — Left (`55%`): domain header (`01 / 08`), rotating/listed reflection prompts, tactile 1–10 score selector (draggable range slider + clickable numbered ticks 1–10) with qualitative mood cue, and spacious reflection textarea ("Qu'est-ce qui explique cette note aujourd'hui ?"). Right (`45%`): live-breathing SVG Wheel of Life highlighting the active wedge and updating in real time.
  - Mobile: Compact live SVG Wheel at top (expandable) + full-width focused card below with Prev/Next navigation.
- **Act 1 Synthesis Checkpoint:** Once all active domains are scored, a brief full-screen reveal of the completed Present Wheel showing overall average, strongest pillar, and area calling for attention, before moving to Act 2.

### Act 2 — L'Audit d'Énergie / Energy & Patterns Audit
- Focused 2-step editorial screen:
  1. **Énergie (Drains vs. Sources):**
     - *"Ce qui m'a nourri en [N]"* / *"What gave me energy in [N]"* — interactive list where users add short items (press Enter or `+`, up to 10 items).
     - *"Ce qui m'a drainé en [N]"* / *"What drained my energy in [N]"* — interactive list (up to 10 items).
  2. **Le Triptyque & Mot de l'année:**
     - **Garder / Keep** (ce que je garde de [N])
     - **Arrêter / Stop** (ce que j'arrête / laisse derrière moi)
     - **Commencer / Start** (ce que j'introduis en [N+1])
     - **Un mot pour résumer [N]** / **One word for [N]** (short optional input, e.g., *Transition*, *Reconstruction*, *Élan*).

### Act 3 — La Projection / Target Vision (Year N+1)
- Step through each active domain (compact cards or focused step-by-step matching Act 1):
  - Shows current score (`N`) vs. selectable target score (`N+1`, default `Math.min(10, currentScore + 2)` when untouched, user can set any value 1–10 including maintaining the same score).
  - **Dual-Layer Live SVG Wheel** displays Present (terracotta/amber solid) overlaid with Target (sage translucent + dashed stroke), making the growth gap unmistakable.
  - Required-feeling (non-blocking) concrete prompt: **"À quoi ressemble concrètement un [Target]/10 fin [N+1] ?"** / **"What does a [Target]/10 concretely look like at the end of [N+1]?"** (encouraging measurable/tangible definitions, e.g. *"10 000 € d'épargne"*, *"3 séances de sport par semaine"*).

### Act 4 — Tes Saisons / Priorities for Year N+1
- Framing quote: *"Comme il y a des saisons dans l'année, il y a des saisons dans ta vie. Choisis 3 à 4 priorités maximum pour [N+1]."*
- **Priority Picker Grid:** Displays all active domains with their `Current → Target` score and `+delta` badge. User selects **1 to 4 domains** (selecting a 5th shows a calm inline notice explaining the 4-priority cap; unselected domains are explicitly labeled *"En maintien"* / *"Maintain"* — never abandoned).
- **Actionable Intention per Selected Priority:** For each chosen priority (tabbed or stacked accordion cards):
  - **Intention phare / Core intention** (1 clear sentence).
  - **Premier micro-pas (semaine 1) / First micro-step** (small concrete action to build momentum immediately).
  - **Plan Si… alors… (WOOP) / If–Then obstacle plan:** Two structured inputs: *"Si [obstacle probable]…"* → *"Alors je [réaction prévue]"*.
- **Mantra / Fil rouge de [N+1]:** Short guiding phrase for the year ahead (e.g., *"Faire avec le cœur"*, *"Moins, mais mieux"*).

### Act 5 — Le Bilan Final / Final Editorial Report
- Presented as a calm, magazine-quality editorial dossier (`max-w-4xl` centered):
  1. **Dossier Cover Block:** `LIFE AUDIT [N] → CAP [N+1]`, optional user name, Word of [N], Mantra of [N+1], generation date.
  2. **The Dual Wheel & Domain Matrix:** High-contrast Dual SVG Wheel (Present vs. Target, plus optional N-1 archive overlay if imported) paired with a clean tabular breakdown of all domains (`Score N`, `Cible N+1`, `Delta`, `Critère concret`).
  3. **Tes Saisons Prioritaires (1–4):** Rich structured cards for each priority displaying Target Criteria, Core Intention, First Micro-Step, and If–Then Plan.
  4. **Énergie & Triptyque:** Side-by-side Energizers vs. Drainers + Keep / Stop / Start strip.
  5. **Pont vers ton Vision Board [N+1] / Vision Board Bridge:**
     - Explicit guidance panel designed to help the user build their own Vision Board outside the app:
       - Lists the 3–4 priority themes + visual imagery cues derived from their concrete target definitions.
       - Lists their Mantra + key words from Keep/Start.
       - One-click **"Copier le brief Vision Board"** button (copies clean formatted Markdown/text summary to clipboard so they can paste it into Canva, Notion, or an AI prompt of their choice).
  6. **Export & Privacy Action Bar** (hidden in print):
     - **Télécharger en PDF (Imprimer)** — invokes `window.print()` styled with a dedicated editorial `@media print` sheet (forces crisp *Papier & Encre* palette for ink-friendly readability, clean page breaks, includes the mandatory Russel Atebede footer).
     - **Télécharger la carte bilan (PNG)** — pure client-side high-DPI (`2x`) HTML5 Canvas renderer drawing a framed editorial poster (`1600×2000px` or `1600×1200px` matching active theme Light or Dark!) containing: Title, Dual Wheel of Life, 3–4 Priorities, Mantra, and `Copyright to Russel Atebede`.
     - **Sauvegarder mon archive (`.json` / chiffré `.lifeaudit.json`)** — downloadable backup file to restore later or compare next year.
     - **Effacer mes données de cet appareil** — wipes `localStorage` and resets state after explicit confirmation.

---

## 6. Data Model, Security & Technical Architecture

### Project Directory & Repository Structure
- `[Call: Initialize Next.js project directly at the workspace root c:\Users\Asus\Desktop\Projects\agents-ai\life_audit_and_visionboard with GitHub repo darkcode932/Life_Audit, since the workspace folder is currently empty and cleanly maps 1:1 to a Vercel deployment root.]`
- Key source layout:
  - `src/app/layout.tsx` — Root layout, `next/font/google` self-hosted fonts, anti-FOUC theme script, `ThemeProvider`, `LocaleProvider`, `AuditProvider`.
  - `src/app/page.tsx` — Single cohesive animated stage hosting Acts 0–5 with URL hash/step sync (`#seuil`, `#roue`, `#energie`, `#projection`, `#saisons`, `#bilan`) so browser Back/Forward works cleanly without reloading.
  - `src/types/audit.ts` — Strongly typed data model (`LifeAuditData`, `DomainEntry`, `EnergyAudit`, `PriorityPlan`, `EncryptedEnvelope`).
  - `src/lib/i18n/` — `types.ts`, `fr.ts`, `en.ts`, `useLocale.tsx` (100% typed key parity verified at compile time).
  - `src/lib/crypto.ts` — Native Web Crypto API (`PBKDF2` 210,000 iterations SHA-256 + `AES-GCM` 256-bit + random 12-byte IV & 16-byte salt) for optional passphrase encryption of both `localStorage` and `.lifeaudit.json` backups.
  - `src/lib/storage.ts` — Safe `localStorage` persistence wrapper (`life_audit:v1:state`, `life_audit:v1:prefs`), auto-save debouncing, full device wipe, and import/export helpers.
  - `src/lib/validation.ts` — Zod schemas validating all imported `.json` / decrypted payloads (strict max sizes: file ≤ 512 KB, strings capped, scores clamped 1–10, priorities capped at 4, unknown keys stripped).
  - `src/lib/export-png.ts` — Pure Canvas 2D high-DPI poster generator (no external screenshot DOM hacks that break on custom fonts/filters).
  - `src/lib/export-brief.ts` — Plain-text/Markdown Vision Board brief formatter for clipboard copy.
  - `src/components/wheel/WheelOfLife.tsx` — Handcrafted animated SVG Wheel of Life (single, dual, and optional historical 3-layer mode).
  - `src/components/acts/` — `Act0Threshold.tsx`, `Act1PresentWheel.tsx`, `Act2EnergyAudit.tsx`, `Act3TargetProjection.tsx`, `Act4SeasonsPriorities.tsx`, `Act5FinalReport.tsx`.
  - `src/components/chrome/` — `TopBar.tsx`, `Footer.tsx`, `PrivacyCurtain.tsx`, `VaultModal.tsx`, `DomainCustomizerModal.tsx`.
  - `src/styles/print.css` — Dedicated editorial print stylesheet for crisp PDF output.

### Core TypeScript Schema (`LifeAuditData`)
```ts
export interface LifeAuditData {
  schemaVersion: 1;
  auditYear: number;          // e.g. 2026 (projects auditYear + 1)
  currency: string;           // ISO 4217 code (default "XOF"; XOF, XAF, EUR, USD pinned first + all world currencies)
  userName: string;           // optional, max 60 chars
  updatedAt: string;          // ISO timestamp
  wordOfPastYear: string;     // optional, max 60 chars
  mantraNextYear: string;     // optional, max 160 chars
  domains: DomainEntry[];     // 4..10 active items
  energy: {
    energizers: string[];     // 0..10 items, max 160 chars each
    drainers: string[];       // 0..10 items, max 160 chars each
    keep: string;             // max 500 chars
    stop: string;             // max 500 chars
    start: string;            // max 500 chars
  };
  priorities: PriorityPlan[]; // 0..4 items referencing active domain ids
  visionBoard?: VisionBoardState; // optional Act 6 interactive board (aligned with vision-board skill)
  previousYearOverlay?: {     // optional imported prior-year scores for comparison
    year: number;
    scoresByDomainId: Record<string, number>;
  };
}

export type GaugeVariant =
  | "piggy"
  | "plant"
  | "film"
  | "team"
  | "plane"
  | "stamps"
  | "jar";

export interface VisionGoalStep {
  id: string;
  label: string;
  done: boolean;
}

export interface VisionGoalCard {
  id: string;
  domainId?: string;
  categoryLabel: string;
  title: string;
  gauge: GaugeVariant;
  currentValue: number;
  targetValue: number;
  unit: string;
  incrementSteps: number[]; // 1..3 quick "+" buttons
  photos: string[];         // 0..3 client-compressed data URLs
  steps: VisionGoalStep[];
}

export interface VisionBoardState {
  envelopeOpened: boolean;
  lede: string;
  dailyNotes: string[];
  goals: VisionGoalCard[];
}
```

### Security & Privacy Checklist
1. **HTTP Security Headers (`next.config.ts`):**
   - `Content-Security-Policy`: `default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none';` *(inline script strictly limited to tiny static anti-FOUC theme initializer; zero external domains allowed)*.
   - `X-Content-Type-Options: nosniff`
   - `X-Frame-Options: DENY`
   - `Referrer-Policy: no-referrer`
   - `Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()`
   - `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`
2. **Browser Data Protection:**
   - Default mode: auto-saved locally in `localStorage` (clear badge explaining data stays on device).
   - Optional **Local Vault Encryption**: user can set a passphrase at any time; `localStorage` immediately switches from plaintext JSON to `{ encrypted: true, version: 1, salt, iv, ciphertext }` encrypted via AES-256-GCM. Passphrase is held only in memory (React state) during the session and cleared on tab close or manual lock.
   - **Privacy Curtain (`Alt+P` / header button):** Blurs screen instantly without losing state.
   - **1-Click Wipe:** Removes all `life_audit:*` keys from `localStorage`, resets React state, and clears in-memory passphrase.
3. **Import Hardening:**
   - File size rejected above 512 KB before `JSON.parse`.
   - Parsed object validated through strict Zod schema (`strip()` unknown fields, reject `__proto__`/`constructor` keys, clamp numbers, bound string lengths).
   - Zero `dangerouslySetInnerHTML`; all user text rendered safely via React text nodes.

---

## 7. Figma Design Deliverable (Pre-Implementation Gate)

Before writing UI components, a Figma Design file **`Life_Audit — Design System & Screens`** will be created directly inside `Russel Atebede's team` containing:
1. **Frame 1 — Design System:** Color swatches for *Papier & Encre* (Light) & *Clair-obscur & Bougie* (Dark), typography scale (`Cormorant Garamond`, `Plus Jakarta Sans`, `JetBrains Mono`), slider/button states, footer signature.
2. **Desktop Views (`1440×900`):**
   - Act 0 (Threshold) — Light & Dark
   - Act 1 (Wheel of the Present split stage) — Light & Dark
   - Act 3 (Dual Target Projection) — Light
   - Act 4 (Seasons / Priorities & WOOP) — Dark
   - Act 5 (Final Editorial Report + Vision Board Bridge) — Light & Dark
3. **Mobile Views (`390×844`):**
   - Act 0 (Threshold) — Dark
   - Act 1 (Wheel of the Present mobile stack) — Light
   - Act 5 (Final Report summary) — Light

The user reviews and approves the Figma views before UI coding starts.

---

## 8. What's Left to the Builder

- Exact editorial micro-copy wording in FR and EN (within the calm, warm, non-cliché tone and keeping the mandatory footer text verbatim).
- Exact Tailwind spacing tokens, responsive breakpoint transitions, and print CSS page-break fine-tuning.
- Choice of test runner (`Vitest` + `@testing-library/react` for unit/component tests of crypto, validation, storage, i18n parity, wheel geometry, and export formatting).
- Git commit granularity and Vercel deployment configuration details.
