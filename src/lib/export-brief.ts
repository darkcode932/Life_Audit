import type { LifeAuditData, Locale } from "@/types/audit";
import { dictionaries, getDomainDisplayLabel } from "./i18n";

export function formatVisionBoardBrief(audit: LifeAuditData, locale: Locale): string {
  const dict = dictionaries[locale];
  const nextYear = audit.auditYear + 1;
  const activeDomains = audit.domains.filter((d) => d.active);
  const namePart = audit.userName.trim() ? ` — ${audit.userName.trim()}` : "";

  const lines: string[] = [];
  lines.push(`# Life_Audit ${audit.auditYear} → ${nextYear}${namePart}`);
  lines.push("");

  if (audit.wordOfPastYear.trim()) {
    lines.push(`- **${dict.act5.wordPrefix} ${audit.auditYear} :** ${audit.wordOfPastYear.trim()}`);
  }
  if (audit.mantraNextYear.trim()) {
    lines.push(`- **Mantra ${nextYear} :** ${audit.mantraNextYear.trim()}`);
  }
  lines.push(`- **${dict.act1.currencyLabel} :** ${audit.currency}`);
  lines.push("");

  lines.push(`## ${dict.act5.prioritiesTitle} (${nextYear})`);
  if (audit.priorities.length === 0) {
    lines.push(dict.act5.noPriorities);
  } else {
    audit.priorities.forEach((p, idx) => {
      const dom = activeDomains.find((d) => d.id === p.domainId);
      if (!dom) return;
      const label = getDomainDisplayLabel(dom, dict);
      const curLabel = dom.currentScore !== null ? `${dom.currentScore}/10` : "—";
      const tgtLabel = dom.targetScore !== null ? `${dom.targetScore}/10` : "—";
      const deltaStr =
        dom.currentScore !== null && dom.targetScore !== null
          ? `, ${dom.targetScore - dom.currentScore >= 0 ? "+" : ""}${dom.targetScore - dom.currentScore}`
          : "";
      lines.push(`### ${idx + 1}. ${label} (${curLabel} → ${tgtLabel}${deltaStr})`);
      if (dom.targetCriteria.trim()) {
        lines.push(`- **${dict.act5.criteriaCol} :** ${dom.targetCriteria.trim()}`);
      }
      if (p.intention.trim()) {
        lines.push(`- **${dict.act4.intentionLabel} :** ${p.intention.trim()}`);
      }
      if (p.firstMicroStep.trim()) {
        lines.push(`- **${dict.act4.microStepLabel} :** ${p.firstMicroStep.trim()}`);
      }
      if (p.obstacleIf.trim() || p.planThen.trim()) {
        lines.push(
          `- **${dict.act4.obstacleIfLabel}** ${p.obstacleIf.trim() || "—"} → **${dict.act4.planThenLabel}** ${p.planThen.trim() || "—"}`
        );
      }
      lines.push("");
    });
  }

  lines.push(`## ${dict.act5.wheelTitle}`);
  for (const dom of activeDomains) {
    const label = getDomainDisplayLabel(dom, dict);
    const cur = dom.currentScore !== null ? `${dom.currentScore}/10` : "—";
    const tgt = dom.targetScore !== null ? `${dom.targetScore}/10` : "—";
    const criteria = dom.targetCriteria.trim() ? ` — ${dom.targetCriteria.trim()}` : "";
    lines.push(`- ${label} : ${cur} → ${tgt}${criteria}`);
  }
  lines.push("");

  const hasEnergy =
    audit.energy.keep.trim() ||
    audit.energy.stop.trim() ||
    audit.energy.start.trim() ||
    audit.energy.energizers.length > 0 ||
    audit.energy.drainers.length > 0;
  if (hasEnergy) {
    lines.push(`## ${dict.act5.energyTitle}`);
    if (audit.energy.energizers.length > 0) {
      lines.push(`- **${dict.act2.energizersTitle} :** ${audit.energy.energizers.join(", ")}`);
    }
    if (audit.energy.drainers.length > 0) {
      lines.push(`- **${dict.act2.drainersTitle} :** ${audit.energy.drainers.join(", ")}`);
    }
    if (audit.energy.keep.trim()) lines.push(`- **${dict.act2.keepLabel} :** ${audit.energy.keep.trim()}`);
    if (audit.energy.stop.trim()) lines.push(`- **${dict.act2.stopLabel} :** ${audit.energy.stop.trim()}`);
    if (audit.energy.start.trim()) lines.push(`- **${dict.act2.startLabel} :** ${audit.energy.start.trim()}`);
    lines.push("");
  }

  lines.push("---");
  lines.push(dict.footer.copyright);
  return lines.join("\n");
}
