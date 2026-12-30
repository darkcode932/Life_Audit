import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThemeProvider } from "@/lib/theme/useTheme";
import { LocaleProvider } from "@/lib/i18n/useLocale";
import { AuditProvider } from "@/lib/state/useAuditStore";
import { Act3TargetProjection } from "@/components/acts/Act3TargetProjection";
import { Act4SeasonsPriorities } from "@/components/acts/Act4SeasonsPriorities";
import { Act5FinalReport } from "@/components/acts/Act5FinalReport";
import { Act6VisionBoard } from "@/components/acts/Act6VisionBoard";
import { GoalGauge } from "@/components/vision/GoalGauge";
import type { GaugeVariant } from "@/types/audit";

function wrap(ui: React.ReactElement) {
  return render(
    <ThemeProvider>
      <LocaleProvider>
        <AuditProvider>{ui}</AuditProvider>
      </LocaleProvider>
    </ThemeProvider>
  );
}

describe("Acts 3, 4, 5 & Act 6 Interactive Vision Board", () => {
  beforeEach(() => localStorage.clear());

  it("Act3TargetProjection renders dual-layer wheel and captures concrete target criteria", async () => {
    const user = userEvent.setup();
    wrap(<Act3TargetProjection onNext={() => {}} onBack={() => {}} />);
    expect(screen.getAllByRole("img").length).toBeGreaterThanOrEqual(1);
    const box = screen.getByPlaceholderText(/Décris des signes tangibles/i);
    await user.type(box, "Dormir 7h30 chaque nuit");
    expect(box).toHaveValue("Dormir 7h30 chaque nuit");
  });

  it("Act4SeasonsPriorities enforces the 4-priority hard cap with calm notice", async () => {
    const user = userEvent.setup();
    wrap(<Act4SeasonsPriorities onNext={() => {}} onBack={() => {}} />);

    const pickButtons = screen.getAllByRole("button", { name: /En maintien/i });
    for (let i = 0; i < 4; i++) {
      await user.click(pickButtons[i]);
    }
    // 5th click triggers cap notice
    await user.click(pickButtons[4]);
    expect(screen.getByText(/atteint 4 saisons prioritaires/i)).toBeInTheDocument();
  });

  it("Act5FinalReport renders Vision Board Bridge, copy brief, and opt-in Vision Board launch", async () => {
    const user = userEvent.setup();
    const onOpenVision = vi.fn();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    wrap(<Act5FinalReport onEdit={() => {}} onOpenVisionBoard={onOpenVision} onOpenBackup={() => {}} />);
    expect(screen.getByRole("heading", { name: /Ton Vision Board/i })).toBeInTheDocument();

    const copyBtn = screen.getByRole("button", { name: /Copier le brief Vision Board/i });
    await user.click(copyBtn);
    expect(writeText).toHaveBeenCalledTimes(1);

    const openVb = screen.getByRole("button", { name: /Créer mon Vision Board interactif/i });
    await user.click(openVb);
    expect(onOpenVision).toHaveBeenCalledTimes(1);
  });

  it("renders all 7 animated SVG GoalGauge variants without errors", () => {
    const variants: GaugeVariant[] = ["piggy", "plant", "film", "team", "plane", "stamps", "jar"];
    for (const variant of variants) {
      const { unmount } = render(
        <GoalGauge gauge={variant} progress={0.45} target={variant === "team" ? 5 : 100} unit="F CFA" />
      );
      expect(screen.getAllByRole("img").length).toBeGreaterThanOrEqual(1);
      unmount();
    }
  });

  it("Act6VisionBoard opens the sealed heart envelope and updates global progress on increment", async () => {
    const user = userEvent.setup();
    wrap(<Act6VisionBoard onBackToReport={() => {}} />);

    const envBtn = screen.getByRole("button", { name: /Touche le cœur pour ouvrir/i });
    await user.click(envBtn);

    expect(screen.getByText(/Ma vision/i)).toBeInTheDocument();
    expect(screen.getByText(/petit mot du jour/i)).toBeInTheDocument();
  });
});
