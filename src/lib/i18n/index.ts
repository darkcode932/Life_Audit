import type { DefaultDomainId, DomainEntry, Locale } from "@/types/audit";
import type { Dictionary } from "./types";
import { fr } from "./fr";
import { en } from "./en";

export const dictionaries: Record<Locale, Dictionary> = { fr, en };

export function isDefaultDomainId(id: string): id is DefaultDomainId {
  return id in fr.domains;
}

export function getDomainDisplayLabel(domain: DomainEntry, dict: Dictionary): string {
  if (domain.customLabel && domain.customLabel.trim()) {
    return domain.customLabel.trim();
  }
  if (isDefaultDomainId(domain.id)) {
    return dict.domains[domain.id].label;
  }
  return domain.id;
}

export function getDomainShortLabel(domain: DomainEntry, dict: Dictionary): string {
  if (domain.customLabel && domain.customLabel.trim()) {
    const clean = domain.customLabel.trim();
    return clean.length > 14 ? clean.slice(0, 13) + "…" : clean;
  }
  if (isDefaultDomainId(domain.id)) {
    return dict.domains[domain.id].shortLabel;
  }
  return domain.id.slice(0, 14);
}

export function getMoodLabel(score: number, dict: Dictionary): string {
  if (score <= 3) return dict.moods.struggling;
  if (score <= 6) return dict.moods.fragile;
  if (score <= 8) return dict.moods.aligned;
  return dict.moods.thriving;
}

export type { Dictionary } from "./types";
