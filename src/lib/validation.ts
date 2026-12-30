import { z } from "zod";
import type { LifeAuditData, ValidationResult } from "@/types/audit";
import { MAX_ACTIVE_DOMAINS, MAX_AUDIT_YEAR, MAX_PRIORITIES, MIN_ACTIVE_DOMAINS, MIN_AUDIT_YEAR } from "./defaults";

export const MAX_IMPORT_BYTES = 5 * 1024 * 1024; // 5 MB (supports backups with embedded goal photos)

const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

const DomainEntrySchema = z
  .object({
    id: z.string().min(1).max(64),
    isCustom: z.boolean(),
    customLabel: z.string().max(60).optional(),
    active: z.boolean(),
    currentScore: z.number().int().min(1).max(10).nullable(),
    targetScore: z.number().int().min(1).max(10).nullable(),
    presentNote: z.string().max(1500),
    targetCriteria: z.string().max(1500),
  })
  .strict();

const EnergyAuditSchema = z
  .object({
    energizers: z.array(z.string().max(160)).max(10),
    drainers: z.array(z.string().max(160)).max(10),
    keep: z.string().max(500),
    stop: z.string().max(500),
    start: z.string().max(500),
  })
  .strict();

const PriorityPlanSchema = z
  .object({
    domainId: z.string().min(1).max(64),
    intention: z.string().max(240),
    firstMicroStep: z.string().max(240),
    obstacleIf: z.string().max(240),
    planThen: z.string().max(240),
  })
  .strict();

const VisionGoalStepSchema = z
  .object({
    id: z.string().min(1).max(64),
    label: z.string().min(1).max(120),
    done: z.boolean(),
  })
  .strict();

const VisionGoalCardSchema = z
  .object({
    id: z.string().min(1).max(64),
    domainId: z.string().max(64).optional(),
    categoryLabel: z.string().max(40),
    title: z.string().min(1).max(100),
    gauge: z.enum(["piggy", "plant", "film", "team", "plane", "stamps", "jar"]),
    currentValue: z.number().min(0).max(1_000_000_000_000),
    targetValue: z.number().positive().max(1_000_000_000_000),
    unit: z.string().max(24),
    incrementSteps: z.array(z.number().positive()).min(1).max(3),
    photos: z
      .array(
        z
          .string()
          .max(350_000)
          .refine(
            (u) => /^data:image\/(jpeg|jpg|png|webp|gif);base64,/i.test(u),
            "Only raster image data URLs (JPEG, PNG, WebP, GIF) allowed"
          )
      )
      .max(3),
    steps: z.array(VisionGoalStepSchema).max(8),
  })
  .strict()
  .refine((g) => g.gauge !== "team" || g.targetValue <= 8, {
    message: "team gauge supports targetValue <= 8",
  });

const VisionBoardStateSchema = z
  .object({
    envelopeOpened: z.boolean(),
    lede: z.string().max(240),
    dailyNotes: z.array(z.string().max(120)).max(30),
    goals: z.array(VisionGoalCardSchema).max(8),
  })
  .strict();

const PreviousYearOverlaySchema = z
  .object({
    year: z.number().int().min(MIN_AUDIT_YEAR - 5).max(MAX_AUDIT_YEAR),
    scoresByDomainId: z.record(z.string().max(64), z.number().int().min(1).max(10)),
  })
  .strict();

export const LifeAuditDataSchema = z
  .object({
    schemaVersion: z.literal(1),
    auditYear: z.number().int().min(MIN_AUDIT_YEAR).max(MAX_AUDIT_YEAR),
    currency: z
      .string()
      .regex(/^[A-Z]{3}$/)
      .default("XOF"),
    userName: z.string().max(60),
    updatedAt: z.string().max(64),
    wordOfPastYear: z.string().max(60),
    mantraNextYear: z.string().max(160),
    domains: z.array(DomainEntrySchema).min(MIN_ACTIVE_DOMAINS).max(16),
    energy: EnergyAuditSchema,
    priorities: z.array(PriorityPlanSchema).max(MAX_PRIORITIES),
    visionBoard: VisionBoardStateSchema.optional(),
    previousYearOverlay: PreviousYearOverlaySchema.optional(),
  })
  .strict()
  .superRefine((data, ctx) => {
    const seenDomainIds = new Set<string>();
    for (const d of data.domains) {
      if (seenDomainIds.has(d.id)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Duplicate domain id: ${d.id}`,
        });
      }
      seenDomainIds.add(d.id);
    }
    const activeDomains = data.domains.filter((d) => d.active);
    if (activeDomains.length < MIN_ACTIVE_DOMAINS || activeDomains.length > MAX_ACTIVE_DOMAINS) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Active domains must be between ${MIN_ACTIVE_DOMAINS} and ${MAX_ACTIVE_DOMAINS}.`,
      });
    }
    const activeIds = new Set(activeDomains.map((d) => d.id));
    const seenPriorityIds = new Set<string>();
    for (const p of data.priorities) {
      if (!activeIds.has(p.domainId)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Priority references inactive or unknown domain: ${p.domainId}`,
        });
      }
      if (seenPriorityIds.has(p.domainId)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Duplicate priority domain: ${p.domainId}`,
        });
      }
      seenPriorityIds.add(p.domainId);
    }
  });

export const EncryptedEnvelopeSchema = z
  .object({
    encrypted: z.literal(true),
    version: z.literal(1),
    iv: z.string().min(8).max(64),
    ciphertext: z.string().min(8),
  })
  .strict();

function containsForbiddenKey(rawText: string): boolean {
  return /"(?:__proto__|constructor|prototype)"\s*:/.test(rawText);
}

export function parseAndValidateImportText(
  rawText: string,
  options?: { skipSizeLimit?: boolean }
): ValidationResult<LifeAuditData> {
  if (!options?.skipSizeLimit) {
    const bytes = new TextEncoder().encode(rawText).byteLength;
    if (bytes > MAX_IMPORT_BYTES) {
      return { ok: false, code: "FILE_TOO_LARGE", message: "Import file exceeds 5 MB limit." };
    }
  }

  if (containsForbiddenKey(rawText)) {
    return { ok: false, code: "UNSAFE_PAYLOAD", message: "Import contains forbidden object keys." };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText, (key, value) => {
      if (FORBIDDEN_KEYS.has(key)) {
        throw new Error("UNSAFE_KEY");
      }
      return value;
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UNSAFE_KEY") {
      return { ok: false, code: "UNSAFE_PAYLOAD", message: "Import contains forbidden object keys." };
    }
    return { ok: false, code: "INVALID_JSON", message: "Import is not valid JSON." };
  }

  const result = LifeAuditDataSchema.safeParse(parsed);
  if (!result.success) {
    return {
      ok: false,
      code: "SCHEMA_INVALID",
      message: result.error.issues.map((i) => i.message).join("; "),
    };
  }

  return { ok: true, data: result.data };
}
