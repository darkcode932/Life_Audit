---
name: vision-board
description: >-
  Use when creating a personalized interactive annual Vision Board HTML page,
  guiding a user through goal-setting interviews with benevolent reality-checks,
  or adapting Life Audit results into tracked animated gauges, checkable steps,
  and an envelope-reveal Vision Board for any target year and world currency.
---

# Interactive Annual Vision Board (Antigravity Skill)

Guides a user — either directly from scratch or starting from a completed **Life Audit** — to build a self-contained, animated HTML **Vision Board** for any target year (`N+1`, e.g., 2027, 2028) and any world currency (prioritizing F CFA, EUR, USD).

The generated page opens with a cream wax-seal heart envelope addressed to the user, reveals a Polaroid photo strip, a wooden 0–100% progress ruler with a live "today" pace marker, a clickable daily sticky note, and interactive goal cards with **7 animated SVG gauges**, checkable steps, local photo uploads, undo toast, and a vertical 30-second social Reel mode.

## Core Principles

- **Conversational & warm:** Ask **one question per message** when interviewing. Mirror the user's own words before asking the next question. Avoid corporate jargon (no "SMART", "KPI", "OKR").
- **Benevolent challenge:** Every goal must be concrete, measurable, realistic, and aligned with the rest of the user's life before generating the board.
- **Year-agnostic & global:** Never hardcode `2027` or `€`. Always set `annee` (target year) and `devise` / `unit` according to the user's preference (prioritize **F CFA (XOF/XAF)**, **€ (EUR)**, **$ (USD)**, or any ISO 4217 world currency).
- **Bridge from Life Audit:** When the user already completed a `Life_Audit` (via the app's JSON export or chat summary), pre-seed the candidate goals from their **3 to 4 priority seasons**, concrete target criteria, first micro-steps, and mantra instead of re-asking answered questions.

## Interview & Coaching Flow

1. **Welcome & Context:** Ask for their first name and target year (default `N+1`). If a Life Audit result is already provided, skip straight to Step 3 with their priority seasons pre-mapped.
2. **Dreamed Year-End:** Ask them to imagine December 31 of the target year — what would make them genuinely proud?
3. **Select 3 to 6 Goals (max 8):** Distill their priorities into 3–6 focused goals. If they only listed work/finance goals, gently invite at least one goal for health, calm, or loved ones without imposing it.
4. **Sharpen Each Goal (one question at a time):**
   - **Measurable target:** What concrete number can we track? (currency amount, sessions, trips, projects, books, moments…)
   - **Starting point:** Where are they today? (`cur`, often `0`).
   - **3 to 5 concrete checkable steps:** Actionable milestones, dated when possible.
   - **Why / Obstacle:** When useful, turn their main expected obstacle into a concrete step.
5. **Benevolent Reality-Check:** Before locking a goal, check and name honestly in 1–2 sentences:
   - *Too vague* → translate into a visible number.
   - *Too heavy for their bandwidth* → show the monthly math and ask if they want to adjust.
   - *Too timid* → gently encourage raising the bar if they underestimated themselves.
   - *Conflicting goals* → highlight trade-offs (time or budget) and let them choose priority.
   - Respect whatever final decision the user makes.
6. **Word / Mantra of the Year:** Ask for one guiding word or short sentence for the subtitle (`lede`), and craft 6–10 personal daily sticky notes (`mots`) echoing their reasons and mantra.
7. **Optional Photos:** Offer once to include 1–3 photos per goal (they can also add photos later directly inside the HTML page).
8. **Recap & Approval:** Present a clean summary (tag, title, gauge, `cur → target unit`, steps) and confirm before generating.

## The 7 Animated SVG Gauges (`gauge`)

Vary gauges across goals so cards stay visually distinct:

| `gauge` | Visual Metaphor | Best Used For |
| :--- | :--- | :--- |
| `piggy` | Piggy bank filling with gold & animated dropping coin (supports `F CFA`, `€`, `$`, etc.) | Savings, revenue, investments, financial freedom |
| `plant` | Potted flower growing along a curved stem (cube-root curve for fast early wins) | Audience, business growth, clients, skills |
| `film` | 35mm film strip with 10 illuminating frames | Content creation, videos, articles, projects, books read |
| `team` | People appearing around a table (**`target <= 8` hard limit**) | Hiring, collaborators, loyal clients, close circle |
| `plane` | Airplane flying a curved route with lighting map pins (`1..8` stops) | Travel goals, relocation, diploma, big milestone journey |
| `stamps` | 12-stamp loyalty card (`1 stamp = target/12`) | Recurring habits: workouts, meditation, reading days |
| `jar` | Glass jar whose lid lifts as hearts drop inside | Quality moments: family dinners, dates, solo rest days |

## `config.json` Schema

```json
{
  "annee": 2027,
  "prenom": "Russel",
  "lede": "Mon mot pour 2027 : clarté. Chaque objectif a ses étapes et sa jauge vivante.",
  "signature": "Copyright to Russel Atebede",
  "mots": [
    "Un petit pas calme vaut mieux qu'un grand plan oublié.",
    "La régularité construit ta liberté."
  ],
  "objectifs": [
    {
      "tag": "Finances",
      "title": "Épargner 3 000 000 F CFA",
      "gauge": "piggy",
      "unit": "F CFA",
      "cur": 0,
      "target": 3000000,
      "inc": [50000, 100000, 250000],
      "ms": [
        "Ouvrir un compte d'épargne dédié",
        "Virement automatique de 250 000 F CFA chaque mois",
        "Atteindre 1 500 000 F CFA fin juin"
      ],
      "photos": []
    }
  ]
}
```

### Field Constraints
- `annee`: integer `2020..2040` (defaults to next year if Oct–Dec, current year otherwise).
- `prenom`: max 40 chars.
- `lede`: max 220 chars.
- `signature`: optional subtle footer line (max 90 chars).
- `mots`: up to 30 short encouraging notes (max 90 chars each), prepended to the built-in daily notes.
- `objectifs`: `1..8` items:
  - `tag`: max 30 chars; `title`: max 80 chars; `unit`: max 24 chars.
  - `gauge`: one of `piggy | plant | film | team | plane | stamps | jar`.
  - `cur >= 0`, `target > 0` (`target <= 8` when `gauge === "team"`).
  - `inc`: 1–3 positive quick-increment button values adapted to the currency/scale.
  - `ms`: up to 8 checkable steps (max 90 chars each).
  - `photos`: 0–3 local file paths, `https://`, or `data:image/` URLs.

## Generating & Validating the Vision Board

1. Save the validated configuration to `config.json`.
2. Run the bundled generator through Python:
   ```bash
   python scripts/create_vision_board.py config.json [output.html]
   ```
3. Verify stdout prints `OK : <N> objectifs...` and `FICHIER : <absolute_path>`. If it prints `ERREUR :`, fix `config.json` and re-run.
4. Provide a clickable link to the generated HTML file and briefly explain how to use it: open in any modern browser, tap the wax heart seal to unseal, use `+` buttons and step checkboxes to advance, click the pencil icon to edit/add photos, and tap the sticky note for a fresh daily message.

## Common Mistakes

- **Using `team` with `target > 8`**: The table renders at most 8 seats; switch to `plant` or `jar` instead.
- **Hardcoding `€` or `2027`**: Always honor the user's currency (`F CFA`, `€`, `$`, etc.) and target `annee`.
- **Leaving vague goals unchallenged**: Always help turn "do more sport" into a trackable number + 3–5 checkable steps before running the script.
- **Running the script by bare path**: Always invoke via `python scripts/create_vision_board.py` for cross-platform reliability.
