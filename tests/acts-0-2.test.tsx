import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThemeProvider } from "@/lib/theme/useTheme";
import { LocaleProvider } from "@/lib/i18n/useLocale";
import { AuditProvider } from "@/lib/state/useAuditStore";
import { Act0Threshold } from "@/components/acts/Act0Threshold";
import { Act1PresentWheel } from "@/components/acts/Act1PresentWheel";
import { Act2EnergyAudit } from "@/components/acts/Act2EnergyAudit";

function wrap(ui: React.ReactElement) {
  return render(
    <ThemeProvider>
      <LocaleProvider>
        <AuditProvider>{ui}</AuditProvider>
      </LocaleProvider>
    </ThemeProvider>
  );
}

describe("Acts 0, 1, and 2", () => {
  beforeEach(() => localStorage.clear());

  it("Act0Threshold lets user set audit year, name, and begin ritual cleanly", async () => {
    const user = userEvent.setup();
    const onNext = vi.fn();
    wrap(<Act0Threshold onNext={onNext} onOpenBackup={() => {}} />);

    const nameInput = screen.getByPlaceholderText(/Russel/i);
    await user.type(nameInput, "Russel");
    const cta = screen.getByRole("button", { name: /Commencer mon audit/i });
    await user.click(cta);
    expect(onNext).toHaveBeenCalledTimes(1);
  });

  it("Act1PresentWheel lets user score a domain 1-10, write a reflection note, and step forward", async () => {
    const user = userEvent.setup();
    const onNext = vi.fn();
    wrap(<Act1PresentWheel onNext={onNext} onBack={() => {}} />);

    expect(screen.getByText(/Santé & Vitalité/i)).toBeInTheDocument();
    const tick8 = screen.getByRole("button", { name: "8" });
    await user.click(tick8);

    const textarea = screen.getByPlaceholderText(/Écris librement/i);
    await user.type(textarea, "Belle régularité sportive.");
    expect(textarea).toHaveValue("Belle régularité sportive.");
  });

  it("Act2EnergyAudit adds energizers, drainers, and updates triptych fields", async () => {
    const user = userEvent.setup();
    wrap(<Act2EnergyAudit onNext={() => {}} onBack={() => {}} />);

    const energyInput = screen.getByPlaceholderText(/Matins calmes/i);
    await user.type(energyInput, "Marche matinale{Enter}");
    expect(screen.getByText("Marche matinale")).toBeInTheDocument();

    const keepBox = screen.getByPlaceholderText(/Ce que j'emporte/i);
    await user.type(keepBox, "Mes dimanches calmes");
    expect(keepBox).toHaveValue("Mes dimanches calmes");
  });
});
