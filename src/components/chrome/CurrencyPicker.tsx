"use client";

import React, { useMemo, useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import { useLocale } from "@/lib/i18n/useLocale";
import { getWorldCurrencies } from "@/lib/currencies";

interface CurrencyPickerProps {
  value: string;
  onChange: (code: string) => void;
  compact?: boolean;
}

export function CurrencyPicker({ value, onChange, compact = false }: CurrencyPickerProps) {
  const { locale, dict } = useLocale();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const currencies = useMemo(() => getWorldCurrencies(locale), [locale]);
  const selected = useMemo(
    () => currencies.find((c) => c.code === value) ?? currencies[0],
    [currencies, value]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return currencies;
    return currencies.filter(
      (c) =>
        c.code.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.symbol.toLowerCase().includes(q)
    );
  }, [currencies, query]);

  const priorityList = filtered.filter((c) => c.priority);
  const otherList = filtered.filter((c) => !c.priority);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`editorial-surface rounded-xl flex items-center justify-between gap-2 cursor-pointer transition-colors hover:border-[var(--accent-primary)] ${
          compact ? "px-3 py-1.5 text-xs" : "px-3.5 py-2 text-xs sm:text-sm w-full sm:w-auto"
        }`}
      >
        <span className="flex items-center gap-2 min-w-0">
          <span className="font-num font-semibold" style={{ color: "var(--accent-primary)" }}>
            {selected.symbol}
          </span>
          <span className="font-num text-[11px]" style={{ color: "var(--ink-muted)" }}>
            {selected.code}
          </span>
          {!compact && (
            <span className="truncate max-w-[180px]" style={{ color: "var(--ink-secondary)" }}>
              {selected.name}
            </span>
          )}
        </span>
        <ChevronDown className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--ink-muted)" }} />
      </button>

      {open && (
        <div
          className="editorial-card absolute right-0 sm:left-0 mt-2 w-72 sm:w-80 rounded-xl shadow-2xl z-40 overflow-hidden"
          style={{ borderColor: "var(--border-strong)" }}
        >
          <div className="p-2.5 border-b flex items-center gap-2" style={{ borderColor: "var(--border-hairline)" }}>
            <Search className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--ink-muted)" }} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={dict.act1.currencySearchPlaceholder}
              autoFocus
              className="w-full bg-transparent text-xs outline-none"
              style={{ color: "var(--ink-primary)" }}
            />
          </div>

          <div role="listbox" className="max-h-64 overflow-y-auto p-1.5 space-y-1">
            {priorityList.length > 0 && (
              <div>
                <div className="px-2.5 py-1 text-[10px] font-medium" style={{ color: "var(--ink-muted)" }}>
                  {dict.act1.currencyPriorityGroup}
                </div>
                {priorityList.map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    role="option"
                    aria-selected={c.code === value}
                    onClick={() => {
                      onChange(c.code);
                      setOpen(false);
                      setQuery("");
                    }}
                    className="w-full text-left px-2.5 py-2 rounded-lg text-xs flex items-center justify-between gap-2 cursor-pointer transition-colors hover:bg-[var(--bg-surface)]"
                    style={{
                      backgroundColor: c.code === value ? "var(--bg-surface)" : "transparent",
                    }}
                  >
                    <span className="truncate">
                      <span className="font-num font-semibold mr-1.5">{c.code}</span>
                      <span style={{ color: "var(--ink-secondary)" }}>{c.name}</span>
                    </span>
                    <span className="font-num font-semibold shrink-0" style={{ color: "var(--accent-primary)" }}>
                      {c.symbol}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {otherList.length > 0 && (
              <div className="pt-1 border-t" style={{ borderColor: "var(--border-hairline)" }}>
                <div className="px-2.5 py-1 text-[10px] font-medium" style={{ color: "var(--ink-muted)" }}>
                  {dict.act1.currencyAllGroup} ({otherList.length})
                </div>
                {otherList.map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    role="option"
                    aria-selected={c.code === value}
                    onClick={() => {
                      onChange(c.code);
                      setOpen(false);
                      setQuery("");
                    }}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs flex items-center justify-between gap-2 cursor-pointer transition-colors hover:bg-[var(--bg-surface)]"
                    style={{
                      backgroundColor: c.code === value ? "var(--bg-surface)" : "transparent",
                    }}
                  >
                    <span className="truncate">
                      <span className="font-num font-medium mr-1.5">{c.code}</span>
                      <span style={{ color: "var(--ink-secondary)" }}>{c.name}</span>
                    </span>
                    <span className="font-num text-[11px] shrink-0" style={{ color: "var(--ink-muted)" }}>
                      {c.symbol}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
