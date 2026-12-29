"use client";

import React from "react";
import { useLocale } from "@/lib/i18n/useLocale";

export function Footer() {
  const { dict } = useLocale();

  return (
    <footer
      className="print-footer mt-auto border-t"
      style={{ borderColor: "var(--border-hairline)" }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-1.5 text-[11px] leading-relaxed">
        <span style={{ color: "var(--ink-muted)", opacity: 0.8 }}>
          {dict.footer.privacyNote}
        </span>
        <span
          className="tracking-[0.025em]"
          style={{ color: "var(--ink-muted)", opacity: 0.82 }}
        >
          {dict.footer.copyright}
        </span>
      </div>
    </footer>
  );
}
