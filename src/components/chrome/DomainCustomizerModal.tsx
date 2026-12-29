"use client";

import React, { useState } from "react";
import { Plus, X } from "lucide-react";
import { useLocale } from "@/lib/i18n/useLocale";
import { getDomainDisplayLabel } from "@/lib/i18n";
import { useAuditStore } from "@/lib/state/useAuditStore";
import { MAX_ACTIVE_DOMAINS, MIN_ACTIVE_DOMAINS } from "@/lib/defaults";

interface DomainCustomizerModalProps {
  open: boolean;
  onClose: () => void;
}

export function DomainCustomizerModal({ open, onClose }: DomainCustomizerModalProps) {
  const { dict } = useLocale();
  const { audit, activeDomains, toggleDomainActive, renameDomain, addCustomDomain } = useAuditStore();
  const [newName, setNewName] = useState("");
  const [draftLabels, setDraftLabels] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState<string | null>(null);

  if (!open) return null;

  const handleToggle = (id: string) => {
    setNotice(null);
    const ok = toggleDomainActive(id);
    if (!ok) {
      setNotice(
        activeDomains.length <= MIN_ACTIVE_DOMAINS
          ? dict.customizerModal.minNotice
          : dict.customizerModal.maxNotice
      );
    }
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const ok = addCustomDomain(newName);
    if (!ok) {
      setNotice(dict.customizerModal.maxNotice);
    } else {
      setNewName("");
      setNotice(null);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="customizer-title"
      className="no-print fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(18, 16, 14, 0.56)", backdropFilter: "blur(6px)" }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="editorial-card w-full max-w-lg max-h-[85dvh] overflow-y-auto rounded-2xl p-6 space-y-5 shadow-2xl"
        style={{ borderColor: "var(--border-strong)" }}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="customizer-title" className="font-editorial text-3xl font-medium">
              {dict.customizerModal.title}
            </h2>
            <p className="text-xs mt-1" style={{ color: "var(--ink-secondary)" }}>
              {dict.customizerModal.lead} ({activeDomains.length} / {MAX_ACTIVE_DOMAINS})
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={dict.chrome.close}
            className="p-1.5 rounded-full cursor-pointer"
            style={{ color: "var(--ink-muted)" }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2">
          {audit.domains.map((dom) => (
            <div
              key={dom.id}
              className="editorial-surface rounded-xl px-3.5 py-2.5 flex items-center gap-3"
            >
              <input
                type="checkbox"
                checked={dom.active}
                onChange={() => handleToggle(dom.id)}
                className="w-4 h-4 accent-[var(--accent-primary)] cursor-pointer"
                aria-label={getDomainDisplayLabel(dom, dict)}
              />
              <input
                type="text"
                value={
                  draftLabels[dom.id] !== undefined
                    ? draftLabels[dom.id]
                    : dom.customLabel ?? getDomainDisplayLabel(dom, dict)
                }
                onChange={(e) =>
                  setDraftLabels((prev) => ({ ...prev, [dom.id]: e.target.value.slice(0, 60) }))
                }
                onBlur={() => {
                  if (draftLabels[dom.id] === undefined) return;
                  renameDomain(dom.id, draftLabels[dom.id]);
                  setDraftLabels((prev) => {
                    const copy = { ...prev };
                    delete copy[dom.id];
                    return copy;
                  });
                }}
                maxLength={60}
                className="flex-1 bg-transparent text-sm outline-none"
                style={{
                  color: dom.active ? "var(--ink-primary)" : "var(--ink-muted)",
                }}
              />
            </div>
          ))}
        </div>

        <form onSubmit={handleAdd} className="flex gap-2">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder={dict.customizerModal.addPlaceholder}
            maxLength={60}
            className="editorial-input flex-1 rounded-xl px-3.5 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={activeDomains.length >= MAX_ACTIVE_DOMAINS || !newName.trim()}
            className="px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
            style={{ backgroundColor: "var(--accent-primary)", color: "var(--accent-primary-fg)" }}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{dict.customizerModal.addBtn}</span>
          </button>
        </form>

        {notice && (
          <p className="text-xs" style={{ color: "var(--accent-primary)" }}>
            {notice}
          </p>
        )}

        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-semibold cursor-pointer"
            style={{ backgroundColor: "var(--ink-primary)", color: "var(--bg-canvas)" }}
          >
            {dict.chrome.close}
          </button>
        </div>
      </div>
    </div>
  );
}
