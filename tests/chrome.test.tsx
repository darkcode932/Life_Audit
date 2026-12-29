import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThemeProvider } from "@/lib/theme/useTheme";
import { LocaleProvider } from "@/lib/i18n/useLocale";
import { AuditProvider } from "@/lib/state/useAuditStore";
import { TopBar } from "@/components/chrome/TopBar";
import { Footer } from "@/components/chrome/Footer";
import { BackupModal } from "@/components/chrome/BackupModal";

function renderWithProviders(ui: React.ReactElement) {
  return render(
    <ThemeProvider>
      <LocaleProvider>
        <AuditProvider>{ui}</AuditProvider>
      </LocaleProvider>
    </ThemeProvider>
  );
}

describe("Global chrome & calm UX", () => {
  beforeEach(() => {
    localStorage.clear();
  });
  it("renders discreet Russel Atebede signature in FR and switches live to EN via TopBar", async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <>
        <TopBar onOpenBackup={() => {}} />
        <Footer />
      </>
    );

    expect(screen.getByText("Copyright to Russel Atebede — Tous droits réservés")).toBeInTheDocument();
    // Ensure zero intimidating security jargon appears in TopBar
    expect(screen.queryByText(/AES-256/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Discret/i)).not.toBeInTheDocument();

    const langBtn = screen.getByRole("button", { name: "FR / EN" });
    await user.click(langBtn);
    expect(screen.getByText("Copyright to Russel Atebede — All rights reserved")).toBeInTheDocument();
  });

  it("requires explicit two-step confirmation before wiping device data in BackupModal", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    renderWithProviders(<BackupModal open={true} onClose={onClose} />);

    const eraseBtn = screen.getByRole("button", { name: /Effacer cet appareil/i });
    await user.click(eraseBtn);
    expect(screen.getByRole("button", { name: /Oui, tout effacer/i })).toBeInTheDocument();
  });
});
