import React from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { buildPolygonPath, buildWedgePath, computeLabelPositions } from "@/components/wheel/geometry";
import { WheelOfLife } from "@/components/wheel/WheelOfLife";
import { createDefaultAudit } from "@/lib/defaults";
import { LocaleProvider } from "@/lib/i18n/useLocale";

describe("SVG Wheel of Life geometry & component", () => {
  it("produces finite, NaN-free SVG paths across 4, 8, and 10 domains and boundary scores", () => {
    for (const count of [4, 8, 10]) {
      for (const scores of [
        Array(count).fill(1),
        Array(count).fill(10),
        Array.from({ length: count }, (_, i) => ((i * 3) % 10) + 1),
      ]) {
        const poly = buildPolygonPath(scores, 220, 220, 150);
        expect(poly).toContain("M");
        expect(poly).toContain("Z");
        expect(poly).not.toMatch(/NaN|Infinity/);

        const wedge = buildWedgePath(0, count, 220, 220, 150);
        expect(wedge).not.toMatch(/NaN|Infinity/);

        const labels = computeLabelPositions(count, 220, 220, 175);
        expect(labels).toHaveLength(count);
        expect(labels.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y))).toBe(true);
      }
    }
  });

  it("renders accessible dual-layer Wheel and triggers onSelectDomain when clicking a label", async () => {
    const user = userEvent.setup();
    const audit = createDefaultAudit(2026);
    const onSelect = vi.fn();
    render(
      <LocaleProvider>
        <WheelOfLife
          domains={audit.domains}
          activeDomainId="finances"
          showTarget={true}
          previousOverlay={{ year: 2025, scoresByDomainId: { finances: 3, health: 6 } }}
          onSelectDomain={onSelect}
        />
      </LocaleProvider>
    );

    const svg = screen.getByRole("img");
    expect(svg).toBeInTheDocument();
    const finLabel = screen.getByText("Finances");
    await user.click(finLabel);
    expect(onSelect).toHaveBeenCalledWith("finances");
  });
});
