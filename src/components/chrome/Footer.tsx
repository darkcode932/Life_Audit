"use client";

import React from "react";
import { useLocale } from "@/lib/i18n/useLocale";

export function Footer() {
  const { dict } = useLocale();

  return (
    <footer
      className="print-footer mt-auto border-t pb-20 md:pb-0"
      style={{ borderColor: "var(--border-hairline)" }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-1.5 text-xs leading-relaxed">
        <span style={{ color: "var(--ink-muted)" }}>{dict.footer.privacyNote}</span>
        <span className="tracking-[0.02em]" style={{ color: "var(--ink-muted)" }}>
          {dict.footer.copyright}
        </span>
      </div>
    </footer>
  );
}
