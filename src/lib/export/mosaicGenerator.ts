export type MosaicFormat = "pc" | "mobile";
export type MosaicTheme = "night" | "paper" | "pure";

export interface MosaicPhotoInput {
  id: string;
  width: number;
  height: number;
  focalY?: number; // 0..1, defaults to 0.45 so faces/headers stay well framed
}

export interface MosaicCell {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: "photo" | "centerpiece";
  photoIndex?: number;
}

export interface MosaicOptions {
  format: MosaicFormat;
  theme: MosaicTheme;
  year: number;
  title: string;
  mantra: string;
  keywords: string;
}

export const MOSAIC_DIMENSIONS: Record<MosaicFormat, { width: number; height: number; gap: number }> = {
  pc: { width: 3840, height: 2160, gap: 10 },
  mobile: { width: 1440, height: 2560, gap: 8 },
};

export const MOSAIC_PREVIEW_DIMENSIONS: Record<MosaicFormat, { width: number; height: number; gap: number }> = {
  pc: { width: 1280, height: 720, gap: 4 },
  mobile: { width: 540, height: 960, gap: 3 },
};

function clampRatio(w: number, h: number): number {
  if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) return 0.72;
  return Math.min(2.2, Math.max(0.42, w / h));
}

function splitIntoRows<T>(items: T[], rowCount: number): T[][] {
  const safeRows = Math.max(1, Math.min(rowCount, items.length));
  const base = Math.floor(items.length / safeRows);
  const rem = items.length % safeRows;
  const rows: T[][] = [];
  let cursor = 0;
  for (let r = 0; r < safeRows; r++) {
    // Spread extra items slightly toward outer rows for symmetry
    const extra = r < rem ? 1 : 0;
    const count = base + extra;
    rows.push(items.slice(cursor, cursor + count));
    cursor += count;
  }
  return rows;
}

/**
 * Pure deterministic layout engine:
 * - Zero overlap between photos and the editorial centerpiece
 * - Proportional cell widths matched to each photo's native aspect ratio
 * - Supports 1..24+ photos cleanly on both 16:9 PC and 9:16 Mobile canvases
 */
export function computeMosaicLayout(
  photos: MosaicPhotoInput[],
  width: number,
  height: number,
  gap: number,
  format: MosaicFormat,
  includeCenterpiece: boolean
): MosaicCell[] {
  const cells: MosaicCell[] = [];
  const count = photos.length;

  if (count === 0) {
    if (includeCenterpiece) {
      cells.push({
        x: gap,
        y: gap,
        w: width - gap * 2,
        h: height - gap * 2,
        kind: "centerpiece",
      });
    }
    return cells;
  }

  const indexed = photos.map((p, idx) => ({
    idx,
    ratio: clampRatio(p.width, p.height),
  }));

  if (format === "mobile") {
    // Mobile 9:16: Dedicated full-width horizontal banner between top and bottom photo bands
    const bannerH = includeCenterpiece ? Math.round(height * 0.11) : 0;
    const desiredRows =
      count <= 3 ? 1 : count <= 6 ? 2 : count <= 10 ? 3 : count <= 16 ? 4 : 5;
    const photoRows = splitIntoRows(indexed, desiredRows);
    const bannerAfterRow = includeCenterpiece
      ? Math.max(1, Math.min(photoRows.length - 1, Math.floor(photoRows.length / 2)))
      : -1;

    const rowMeta = photoRows.map((row) => {
      const rSum = row.reduce((acc, it) => acc + it.ratio, 0);
      return { items: row, rSum, weight: 1 / Math.max(0.5, rSum) };
    });
    const invSum = rowMeta.reduce((acc, rm) => acc + rm.weight, 0);

    const totalBands = photoRows.length + (includeCenterpiece ? 1 : 0);
    const availPhotoH = height - bannerH - gap * (totalBands + 1);

    const rowHeights: number[] = [];
    let assignedH = 0;
    for (let i = 0; i < rowMeta.length; i++) {
      if (i === rowMeta.length - 1) {
        rowHeights.push(Math.max(1, availPhotoH - assignedH));
      } else {
        const rh = Math.max(1, Math.round(availPhotoH * (rowMeta[i].weight / invSum)));
        rowHeights.push(rh);
        assignedH += rh;
      }
    }

    let curY = gap;
    if (includeCenterpiece && photoRows.length === 1) {
      // With 1..3 photos, put banner nicely above the single row
      cells.push({
        x: gap,
        y: curY,
        w: width - gap * 2,
        h: bannerH,
        kind: "centerpiece",
      });
      curY += bannerH + gap;
    }

    for (let ri = 0; ri < rowMeta.length; ri++) {
      if (includeCenterpiece && photoRows.length > 1 && ri === bannerAfterRow) {
        cells.push({
          x: gap,
          y: curY,
          w: width - gap * 2,
          h: bannerH,
          kind: "centerpiece",
        });
        curY += bannerH + gap;
      }

      const rm = rowMeta[ri];
      const rh = rowHeights[ri];
      const availW = width - gap * (rm.items.length + 1);
      let curX = gap;
      for (let ci = 0; ci < rm.items.length; ci++) {
        const it = rm.items[ci];
        const cw =
          ci === rm.items.length - 1
            ? Math.max(1, width - gap - curX)
            : Math.max(1, Math.round(availW * (it.ratio / rm.rSum)));
        cells.push({
          x: curX,
          y: curY,
          w: cw,
          h: rh,
          kind: "photo",
          photoIndex: it.idx,
        });
        curX += cw + gap;
      }
      curY += rh + gap;
    }

    return cells;
  }

  // PC 16:9: Dedicated landscape architectural centerpiece embedded right in the center row
  type SlotItem = { kind: "photo"; idx: number; ratio: number } | { kind: "centerpiece"; ratio: number };

  const desiredRows = count <= 4 ? 1 : count <= 10 ? 2 : 3;
  const centerRowIdx = desiredRows === 3 ? 1 : 0;

  let rows: SlotItem[][];
  if (includeCenterpiece) {
    // Give center row slightly fewer photos so the centerpiece tile breathes naturally
    const photoSlots: SlotItem[] = indexed.map((it) => ({ kind: "photo", idx: it.idx, ratio: it.ratio }));
    if (desiredRows === 3) {
      const centerPhotos = Math.max(2, Math.floor((count - 2) / 3) * 1);
      const safeCenter = Math.min(count - 2, centerPhotos % 2 === 0 ? centerPhotos : centerPhotos + 1);
      const remaining = count - safeCenter;
      const topCount = Math.ceil(remaining / 2);
      const topRow = photoSlots.slice(0, topCount);
      const midPhotos = photoSlots.slice(topCount, topCount + safeCenter);
      const midSplit = Math.floor(midPhotos.length / 2);
      const midRow: SlotItem[] = [
        ...midPhotos.slice(0, midSplit),
        { kind: "centerpiece", ratio: 1.52 },
        ...midPhotos.slice(midSplit),
      ];
      const botRow = photoSlots.slice(topCount + safeCenter);
      rows = [topRow, midRow, botRow].filter((r) => r.length > 0);
    } else if (desiredRows === 2) {
      const topCount = Math.max(2, Math.floor(count / 2));
      const topPhotos = photoSlots.slice(0, topCount);
      const split = Math.floor(topPhotos.length / 2);
      const row0: SlotItem[] = [
        ...topPhotos.slice(0, split),
        { kind: "centerpiece", ratio: 1.45 },
        ...topPhotos.slice(split),
      ];
      const row1 = photoSlots.slice(topCount);
      rows = [row0, row1].filter((r) => r.length > 0);
    } else {
      const split = Math.floor(photoSlots.length / 2);
      rows = [
        [
          ...photoSlots.slice(0, split),
          { kind: "centerpiece", ratio: 1.35 },
          ...photoSlots.slice(split),
        ],
      ];
    }
  } else {
    const split = splitIntoRows(
      indexed.map<SlotItem>((it) => ({ kind: "photo", idx: it.idx, ratio: it.ratio })),
      desiredRows
    );
    rows = split;
    void centerRowIdx;
  }

  const rowMeta = rows.map((row) => {
    const rSum = row.reduce((acc, it) => acc + it.ratio, 0);
    return { items: row, rSum, weight: 1 / Math.max(0.5, rSum) };
  });
  const invSum = rowMeta.reduce((acc, rm) => acc + rm.weight, 0);
  const availH = height - gap * (rows.length + 1);

  let curY = gap;
  for (let ri = 0; ri < rowMeta.length; ri++) {
    const rm = rowMeta[ri];
    const rh =
      ri === rowMeta.length - 1
        ? Math.max(1, height - gap - curY)
        : Math.max(1, Math.round(availH * (rm.weight / invSum)));
    const availW = width - gap * (rm.items.length + 1);
    let curX = gap;
    for (let ci = 0; ci < rm.items.length; ci++) {
      const it = rm.items[ci];
      const cw =
        ci === rm.items.length - 1
          ? Math.max(1, width - gap - curX)
          : Math.max(1, Math.round(availW * (it.ratio / rm.rSum)));
      cells.push(
        it.kind === "centerpiece"
          ? { x: curX, y: curY, w: cw, h: rh, kind: "centerpiece" }
          : { x: curX, y: curY, w: cw, h: rh, kind: "photo", photoIndex: it.idx }
      );
      curX += cw + gap;
    }
    curY += rh + gap;
  }

  return cells;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  dw: number,
  dh: number,
  focalY = 0.45
) {
  const sw = img.naturalWidth || img.width;
  const sh = img.naturalHeight || img.height;
  if (!sw || !sh) return;
  const targetRatio = dw / dh;
  const srcRatio = sw / sh;

  let sx = 0;
  let sy = 0;
  let cropW = sw;
  let cropH = sh;

  if (srcRatio > targetRatio) {
    cropW = Math.round(sh * targetRatio);
    sx = Math.round((sw - cropW) / 2);
  } else {
    cropH = Math.round(sw / targetRatio);
    const maxSy = Math.max(0, sh - cropH);
    sy = Math.round(maxSy * focalY);
  }

  ctx.drawImage(img, sx, sy, cropW, cropH, x, y, dw, dh);
}

function drawCenterpiece(
  ctx: CanvasRenderingContext2D,
  cell: MosaicCell,
  options: MosaicOptions,
  compact: boolean
) {
  const { x, y, w, h } = cell;
  const isPaper = options.theme === "paper";

  // Surface gradient
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  if (isPaper) {
    grad.addColorStop(0, "#FBF7F0");
    grad.addColorStop(1, "#EFE6D8");
  } else {
    grad.addColorStop(0, "#171411");
    grad.addColorStop(1, "#0B0A09");
  }
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);

  // Soft ambient glow
  const glow = ctx.createRadialGradient(
    x + w * 0.5,
    y + h * 0.48,
    Math.min(w, h) * 0.05,
    x + w * 0.5,
    y + h * 0.48,
    Math.max(w, h) * 0.52
  );
  if (isPaper) {
    glow.addColorStop(0, "rgba(181, 93, 60, 0.11)");
    glow.addColorStop(1, "rgba(247, 243, 236, 0)");
  } else {
    glow.addColorStop(0, "rgba(217, 155, 82, 0.16)");
    glow.addColorStop(1, "rgba(14, 13, 12, 0)");
  }
  ctx.fillStyle = glow;
  ctx.fillRect(x, y, w, h);

  // Scale typography relative to cell dimensions so preview and 4K export look identical
  const scale = compact ? h / 268 : Math.min(w / 1060, h / 706);

  const accent = isPaper ? "#B55D3C" : "#E0A65E";
  const ink = isPaper ? "#1E1A17" : "#F7F2EA";
  const muted = isPaper ? "#6E6258" : "#B6AB9C";

  // Double hairline frame
  const padOuter = Math.max(4, Math.round((compact ? 10 : 18) * scale));
  const padInner = Math.max(7, Math.round((compact ? 18 : 30) * scale));

  ctx.save();
  ctx.strokeStyle = isPaper ? "rgba(181, 93, 60, 0.65)" : "rgba(217, 155, 82, 0.72)";
  ctx.lineWidth = Math.max(1, (compact ? 1.8 : 2.2) * scale);
  drawRoundedRectPath(ctx, x + padOuter, y + padOuter, w - padOuter * 2, h - padOuter * 2, 12 * scale);
  ctx.stroke();

  ctx.strokeStyle = isPaper ? "rgba(30, 26, 23, 0.14)" : "rgba(245, 240, 232, 0.18)";
  ctx.lineWidth = Math.max(0.75, 1 * scale);
  drawRoundedRectPath(ctx, x + padInner, y + padInner, w - padInner * 2, h - padInner * 2, 8 * scale);
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const yearLabel = String(options.year).split("").join(" ");
  const titleText = options.title.trim() || "vision board";
  const mantraText = options.mantra.trim();
  const keywordsText = options.keywords.trim().toUpperCase();

  // Year pill
  const pillW = Math.round((compact ? 150 : 196) * scale);
  const pillH = Math.round((compact ? 36 : 50) * scale);
  const pillX = x + (w - pillW) / 2;
  const pillY = compact ? y + Math.round(28 * scale) : y + Math.round(h * 0.15);

  ctx.fillStyle = isPaper ? "rgba(181, 93, 60, 0.10)" : "rgba(217, 155, 82, 0.15)";
  drawRoundedRectPath(ctx, pillX, pillY, pillW, pillH, pillH / 2);
  ctx.fill();
  ctx.strokeStyle = isPaper ? "rgba(181, 93, 60, 0.7)" : "rgba(217, 155, 82, 0.78)";
  ctx.lineWidth = Math.max(1, 1.5 * scale);
  ctx.stroke();

  ctx.fillStyle = accent;
  ctx.font = `700 ${Math.max(8, Math.round((compact ? 20 : 28) * scale))}px ui-monospace, SFMono-Regular, Menlo, monospace`;
  ctx.fillText(yearLabel, x + w / 2, pillY + pillH / 2 + 1 * scale);

  // Main editorial title
  const maxTextW = w - padInner * 3;
  ctx.fillStyle = ink;
  const titleSize = Math.max(16, Math.round((compact ? 74 : 108) * scale));
  ctx.font = `400 ${titleSize}px Georgia, "Palatino Linotype", "Times New Roman", serif`;
  const titleY = compact ? y + Math.round(114 * scale) : pillY + pillH + Math.round(92 * scale);
  ctx.fillText(titleText, x + w / 2, titleY, maxTextW);

  if (!compact) {
    const divW = Math.round(150 * scale);
    const divY = y + Math.round(h * 0.62);
    ctx.strokeStyle = isPaper ? "rgba(181, 93, 60, 0.45)" : "rgba(217, 155, 82, 0.55)";
    ctx.lineWidth = Math.max(1, 1.4 * scale);
    ctx.beginPath();
    ctx.moveTo(x + (w - divW) / 2, divY);
    ctx.lineTo(x + (w + divW) / 2, divY);
    ctx.stroke();
  }

  // Mantra
  if (mantraText) {
    ctx.fillStyle = accent;
    const mantraSize = Math.max(10, Math.round((compact ? 28 : 38) * scale));
    ctx.font = `italic 400 ${mantraSize}px Georgia, "Palatino Linotype", serif`;
    const mantraY = compact ? y + Math.round(180 * scale) : y + Math.round(h * 0.72);
    ctx.fillText(mantraText, x + w / 2, mantraY, maxTextW);
  }

  // Keywords subtitle
  if (keywordsText) {
    ctx.fillStyle = muted;
    const kwSize = Math.max(7, Math.round((compact ? 15 : 20) * scale));
    ctx.font = `500 ${kwSize}px system-ui, -apple-system, "Segoe UI", sans-serif`;
    const kwY = compact ? y + Math.round(222 * scale) : y + Math.round(h * 0.83);
    ctx.fillText(keywordsText, x + w / 2, kwY, maxTextW);
  }

  ctx.restore();
}

export function renderMosaicToCanvas(
  canvas: HTMLCanvasElement,
  images: HTMLImageElement[],
  options: MosaicOptions,
  targetSize?: { width: number; height: number; gap: number }
): void {
  const dims = targetSize ?? MOSAIC_DIMENSIONS[options.format];
  canvas.width = dims.width;
  canvas.height = dims.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  // Canvas gutter background
  ctx.fillStyle = options.theme === "paper" ? "#EAE1D3" : "#0C0B0A";
  ctx.fillRect(0, 0, dims.width, dims.height);

  const photoMeta: MosaicPhotoInput[] = images.map((im, idx) => ({
    id: String(idx),
    width: im.naturalWidth || im.width || 736,
    height: im.naturalHeight || im.height || 1000,
  }));

  const includeCenterpiece = options.theme !== "pure";
  const cells = computeMosaicLayout(
    photoMeta,
    dims.width,
    dims.height,
    dims.gap,
    options.format,
    includeCenterpiece
  );

  for (const cell of cells) {
    if (cell.kind === "centerpiece") {
      drawCenterpiece(ctx, cell, options, options.format === "mobile");
    } else if (cell.photoIndex !== undefined && images[cell.photoIndex]) {
      drawCoverImage(ctx, images[cell.photoIndex], cell.x, cell.y, cell.w, cell.h, 0.45);
    }
  }
}

export function exportMosaicWallpaperPng(
  images: HTMLImageElement[],
  options: MosaicOptions
): string | null {
  const canvas = document.createElement("canvas");
  renderMosaicToCanvas(canvas, images, options, MOSAIC_DIMENSIONS[options.format]);
  const url = canvas.toDataURL("image/png");
  const a = document.createElement("a");
  a.href = url;
  const suffix = options.format === "pc" ? "PC-16x9-4K" : "Mobile-9x16-QHD";
  a.download = `Vision-Board-${options.year}-${suffix}.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  return url;
}
