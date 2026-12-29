import { describe, expect, it } from "vitest";
import { computeMosaicLayout, type MosaicPhotoInput } from "@/lib/export/mosaicGenerator";

function makePhotos(n: number): MosaicPhotoInput[] {
  return Array.from({ length: n }, (_, i) => ({
    id: `p_${i}`,
    width: i % 5 === 0 ? 736 : 736,
    height: i % 5 === 0 ? 736 : 1104,
  }));
}

function rectsOverlap(
  a: { x: number; y: number; w: number; h: number },
  b: { x: number; y: number; w: number; h: number }
): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

describe("computeMosaicLayout", () => {
  it("places all photos with zero overlap and inside bounds for PC 16:9 across 1..24 photos", () => {
    for (const count of [1, 4, 8, 12, 16, 22, 24]) {
      const cells = computeMosaicLayout(makePhotos(count), 3840, 2160, 10, "pc", true);
      const photoCells = cells.filter((c) => c.kind === "photo");
      const centerCells = cells.filter((c) => c.kind === "centerpiece");

      expect(photoCells).toHaveLength(count);
      expect(centerCells).toHaveLength(1);

      const indices = new Set(photoCells.map((c) => c.photoIndex));
      expect(indices.size).toBe(count);

      for (let i = 0; i < cells.length; i++) {
        const c = cells[i];
        expect(c.x).toBeGreaterThanOrEqual(0);
        expect(c.y).toBeGreaterThanOrEqual(0);
        expect(c.w).toBeGreaterThan(0);
        expect(c.h).toBeGreaterThan(0);
        expect(c.x + c.w).toBeLessThanOrEqual(3840);
        expect(c.y + c.h).toBeLessThanOrEqual(2160);

        for (let j = i + 1; j < cells.length; j++) {
          expect(rectsOverlap(c, cells[j])).toBe(false);
        }
      }
    }
  });

  it("places all photos with zero overlap and dedicated horizontal centerpiece banner for Mobile 9:16", () => {
    for (const count of [1, 5, 10, 18, 22, 24]) {
      const cells = computeMosaicLayout(makePhotos(count), 1440, 2560, 8, "mobile", true);
      const photoCells = cells.filter((c) => c.kind === "photo");
      const centerCells = cells.filter((c) => c.kind === "centerpiece");

      expect(photoCells).toHaveLength(count);
      expect(centerCells).toHaveLength(1);
      expect(centerCells[0].w).toBe(1440 - 16);

      for (let i = 0; i < cells.length; i++) {
        const c = cells[i];
        expect(c.x + c.w).toBeLessThanOrEqual(1440);
        expect(c.y + c.h).toBeLessThanOrEqual(2560);
        for (let j = i + 1; j < cells.length; j++) {
          expect(rectsOverlap(c, cells[j])).toBe(false);
        }
      }
    }
  });

  it("omits the centerpiece cleanly when pure mosaic mode is selected", () => {
    const cells = computeMosaicLayout(makePhotos(12), 3840, 2160, 10, "pc", false);
    expect(cells.filter((c) => c.kind === "centerpiece")).toHaveLength(0);
    expect(cells.filter((c) => c.kind === "photo")).toHaveLength(12);
  });
});
