export type Locale = "fr" | "en";
export type ThemeMode = "light" | "dark";
export type ActId = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type DefaultDomainId =
  | "health"
  | "career"
  | "finances"
  | "love"
  | "family_friends"
  | "fun"
  | "growth"
  | "environment";

export interface DomainEntry {
  id: string;
  isCustom: boolean;
  customLabel?: string;
  active: boolean;
  currentScore: number | null; // integer 1..10 or null when unrated
  targetScore: number | null; // integer 1..10 or null when unrated
  presentNote: string;
  targetCriteria: string;
}

export interface EnergyAudit {
  energizers: string[]; // 0..10 items
  drainers: string[]; // 0..10 items
  keep: string;
  stop: string;
  start: string;
}

export interface PriorityPlan {
  domainId: string;
  intention: string;
  firstMicroStep: string;
  obstacleIf: string;
  planThen: string;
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
  photos: string[]; // 0..3 client-compressed data URLs
  steps: VisionGoalStep[];
}

export interface VisionBoardState {
  envelopeOpened: boolean;
  lede: string;
  dailyNotes: string[];
  goals: VisionGoalCard[];
}

export interface PreviousYearOverlay {
  year: number;
  scoresByDomainId: Record<string, number>;
}

export interface LifeAuditData {
  schemaVersion: 1;
  auditYear: number;
  currency: string; // ISO 4217 code (e.g. XOF, XAF, EUR, USD, ...)
  userName: string;
  updatedAt: string;
  wordOfPastYear: string;
  mantraNextYear: string;
  domains: DomainEntry[];
  energy: EnergyAudit;
  priorities: PriorityPlan[];
  visionBoard?: VisionBoardState;
  previousYearOverlay?: PreviousYearOverlay;
}

export interface EncryptedEnvelope {
  encrypted: true;
  version: 1;
  iv: string; // base64 12-byte IV
  ciphertext: string; // base64 AES-256-GCM ciphertext
}

export type ValidationErrorCode =
  | "FILE_TOO_LARGE"
  | "INVALID_JSON"
  | "UNSAFE_PAYLOAD"
  | "SCHEMA_INVALID";

export type ValidationResult<T> =
  | { ok: true; data: T }
  | { ok: false; code: ValidationErrorCode; message: string };
