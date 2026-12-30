import type { LifeAuditData, Locale, ThemeMode } from "@/types/audit";
import { dictionaries, getDomainDisplayLabel, getDomainShortLabel } from "./i18n";

const POSTER_PALETTES: Record<
  ThemeMode,
  {
    bg: string;
    surface: string;
    ink: string;
    sec: string;
    muted: string;
    border: string;
    accent: string;
    sage: string;
  }
> = {
  light: {
    bg: "#F6F1E7",
    surface: "#EFE8DA",
    ink: "#1D1916",
    sec: "#5C544B",
    muted: "#8A8075",
    border: "rgba(29, 25, 22, 0.14)",
    accent: "#B85D43",
    sage: "#4E6B5A",
  },
  dark: {
    bg: "#12100E",
    surface: "#1B1815",
    ink: "#F0EAE0",
    sec: "#A99F92",
    muted: "#736A60",
    border: "rgba(240, 234, 224, 0.14)",
    accent: "#D99B52",
    sage: "#7AA18A",
  },
};

export function wrapCanvasText(text: string, maxCharsPerLine: number, maxLines: number): string[] {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean || maxCharsPerLine <= 2 || maxLines <= 0) return [];
  const words = clean.split(" ");
  const lines: string[] = [];
  let current = "";

  const pushWord = (word: string) => {
    if (word.length > maxCharsPerLine) {
      if (current) {
        lines.push(current);
        current = "";
      }
      let remaining = word;
      while (remaining.length > maxCharsPerLine && lines.length < maxLines) {
        lines.push(remaining.slice(0, maxCharsPerLine));
        remaining = remaining.slice(maxCharsPerLine);
      }
      current = remaining;
      return;
    }
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxCharsPerLine) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  };

  for (const w of words) {
    if (lines.length >= maxLines) break;
    pushWord(w);
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }

  const joined = lines.join(" ");
  if (joined.length < clean.length && lines.length > 0) {
    const lastIdx = lines.length - 1;
    const base = lines[lastIdx].slice(0, Math.max(1, maxCharsPerLine - 1)).trimEnd();
    lines[lastIdx] = `${base}…`;
  }
  return lines.slice(0, maxLines);
}

export function renderSummaryPosterToCanvas(
  canvas: HTMLCanvasElement,
  audit: LifeAuditData,
  locale: Locale,
  theme: ThemeMode
): void {
  const W = 1600;
  const H = 2000;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const P = POSTER_PALETTES[theme];
  const dict = dictionaries[locale];
  const nextYear = audit.auditYear + 1;
  const activeDomains = audit.domains.filter((d) => d.active);
  const count = Math.max(1, activeDomains.length);

  // Canvas background & editorial frame
  ctx.fillStyle = P.bg;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = P.border;
  ctx.lineWidth = 2;
  ctx.strokeRect(56, 56, W - 112, H - 112);

  // Header
  ctx.fillStyle = P.accent;
  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.textAlign = "center";
  ctx.fillText(`LIFE_AUDIT · ${audit.auditYear} → ${nextYear}`, W / 2, 134);

  ctx.fillStyle = P.ink;
  ctx.font = '500 76px "Cormorant Garamond", Georgia, serif';
  const heading = audit.userName.trim()
    ? `${dict.act5.titlePrefix} ${audit.auditYear} — ${audit.userName.trim()}`
    : `${dict.act5.titlePrefix} ${audit.auditYear} → ${nextYear}`;
  ctx.fillText(heading, W / 2, 224);

  if (audit.mantraNextYear.trim()) {
    ctx.fillStyle = P.sec;
    ctx.font = 'italic 34px "Cormorant Garamond", Georgia, serif';
    const mantraLines = wrapCanvasText(`« ${audit.mantraNextYear.trim()} »`, 56, 2);
    mantraLines.forEach((line, idx) => ctx.fillText(line, W / 2, 286 + idx * 42));
  }

  // Dual Wheel of Life
  const cx = W / 2;
  const cy = 690;
  const maxR = 290;

  ctx.strokeStyle = P.border;
  ctx.lineWidth = 1.5;
  for (let ring = 2; ring <= 10; ring += 2) {
    ctx.beginPath();
    ctx.arc(cx, cy, (ring / 10) * maxR, 0, Math.PI * 2);
    ctx.stroke();
  }

  activeDomains.forEach((dom, i) => {
    const angle = (Math.PI * 2 * i) / count - Math.PI / 2;
    const x2 = cx + maxR * Math.cos(angle);
    const y2 = cy + maxR * Math.sin(angle);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    const lx = cx + (maxR + 46) * Math.cos(angle);
    const ly = cy + (maxR + 36) * Math.sin(angle);
    ctx.fillStyle = P.sec;
    ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText(getDomainShortLabel(dom, dict), lx, ly + 8);
  });

  const drawPoly = (scores: Array<number | null>, stroke: string, fill: string, alpha: number, dashed: boolean) => {
    if (!scores.some((s) => s !== null)) return;
    ctx.save();
    ctx.beginPath();
    scores.forEach((s, i) => {
      const clamped = s === null ? 0.6 : Math.min(10, Math.max(1, Number.isFinite(s) ? s : 1));
      const angle = (Math.PI * 2 * i) / count - Math.PI / 2;
      const r = (clamped / 10) * maxR;
      const x = cx + r * Math.cos(angle);
      const y = cy + r * Math.sin(angle);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 3.5;
    if (dashed) ctx.setLineDash([12, 8]);
    ctx.stroke();
    ctx.restore();
  };

  drawPoly(
    activeDomains.map((d) => d.targetScore),
    P.sage,
    P.sage,
    0.16,
    true
  );
  drawPoly(
    activeDomains.map((d) => d.currentScore),
    P.accent,
    P.accent,
    0.26,
    false
  );

  // Legend
  ctx.font = '500 20px "JetBrains Mono", monospace';
  ctx.textAlign = "center";
  ctx.fillStyle = P.accent;
  ctx.fillText(`■ ${dict.act3.legendPresent} ${audit.auditYear}`, cx - 150, cy + maxR + 88);
  ctx.fillStyle = P.sage;
  ctx.fillText(`┄ ${dict.act3.legendTarget} ${nextYear}`, cx + 150, cy + maxR + 88);

  // Priority Seasons Grid
  const topY = 1130;
  ctx.textAlign = "left";
  ctx.fillStyle = P.ink;
  ctx.font = '500 40px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(`${dict.act5.prioritiesTitle} (${nextYear})`, 110, topY);

  const cards = audit.priorities
    .map((p) => ({ plan: p, dom: activeDomains.find((d) => d.id === p.domainId) }))
    .filter((item): item is { plan: (typeof audit.priorities)[number]; dom: (typeof activeDomains)[number] } =>
      Boolean(item.dom)
    )
    .slice(0, 4);

  if (cards.length > 0) {
    const colW = 665;
    const cardH = 260;
    cards.forEach(({ plan, dom }, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 110 + col * (colW + 50);
      const y = topY + 34 + row * (cardH + 34);

      ctx.fillStyle = P.surface;
      ctx.fillRect(x, y, colW, cardH);
      ctx.strokeStyle = P.border;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x, y, colW, cardH);

      const curStr = dom.currentScore !== null ? `${dom.currentScore}/10` : "—";
      const tgtStr = dom.targetScore !== null ? `${dom.targetScore}/10` : "—";
      const deltaPart =
        dom.currentScore !== null && dom.targetScore !== null
          ? ` (${dom.targetScore - dom.currentScore >= 0 ? "+" : ""}${dom.targetScore - dom.currentScore})`
          : "";
      ctx.fillStyle = P.accent;
      ctx.font = '500 20px "JetBrains Mono", monospace';
      ctx.fillText(`${curStr} → ${tgtStr}${deltaPart}`, x + 28, y + 44);

      ctx.fillStyle = P.ink;
      ctx.font = '600 34px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(getDomainDisplayLabel(dom, dict), x + 28, y + 90);

      const body = plan.intention.trim() || dom.targetCriteria.trim() || "—";
      ctx.fillStyle = P.sec;
      ctx.font = '400 21px "Plus Jakarta Sans", sans-serif';
      wrapCanvasText(body, 48, 2).forEach((l, li) => ctx.fillText(l, x + 28, y + 138 + li * 30));

      if (plan.firstMicroStep.trim()) {
        ctx.fillStyle = P.sage;
        ctx.font = '500 19px "Plus Jakarta Sans", sans-serif';
        wrapCanvasText(`• ${plan.firstMicroStep.trim()}`, 52, 2).forEach((l, li) =>
          ctx.fillText(l, x + 28, y + 206 + li * 26)
        );
      }
    });
  } else {
    ctx.fillStyle = P.sec;
    ctx.font = '400 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(dict.act5.noPriorities, 110, topY + 66);
  }

  // Discreet understated Russel Atebede footer signature
  ctx.fillStyle = P.muted;
  ctx.font = '400 18px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = "center";
  ctx.fillText(dict.footer.copyright, W / 2, H - 86);
}

export function downloadSummaryPng(audit: LifeAuditData, locale: Locale, theme: ThemeMode): void {
  const canvas = document.createElement("canvas");
  renderSummaryPosterToCanvas(canvas, audit, locale, theme);
  const url = canvas.toDataURL("image/png");
  const a = document.createElement("a");
  a.href = url;
  a.download = `life-audit-${audit.auditYear}-${audit.auditYear + 1}.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
}
