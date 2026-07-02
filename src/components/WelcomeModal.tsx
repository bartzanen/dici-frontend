"use client";

import { Database, MonitorCog, Languages, TriangleAlert } from "lucide-react";
import { getModelConfig } from "@/lib/modelConfig";
import { isSafari } from "@/lib/browser";
import { useLang } from "@/lib/i18n";

type Props = {
  isOpen: boolean;
  onChoose: (storageGranted: boolean) => void;
};

export default function WelcomeModal({ isOpen, onChoose }: Props) {
  const { lang, setLang, t } = useLang();

  if (!isOpen) return null;

  const { url } = getModelConfig();

  return (
    <div
      className="fixed inset-0 z-70 flex items-center justify-center px-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.welcome.title}
    >
      <div aria-hidden="true" className="absolute inset-0 bg-black/60 fade-in" />

      <div className="modal-card relative w-full max-w-md rounded-3xl p-7 flex flex-col gap-5">
        <button
          type="button"
          onClick={() => setLang(lang === "it" ? "en" : "it")}
          className="chip absolute top-5 right-5 flex items-center gap-1.5 text-[11px] px-3 py-1.5 rounded-full cursor-pointer"
        >
          <Languages size={12} />
          {t.welcome.switchTo}
        </button>

        <div className="flex flex-col gap-1.5 pr-24">
          <h2 className="text-2xl font-medium tracking-tight">
            {t.welcome.title}
          </h2>
          <p
            className="text-sm leading-relaxed"
            style={{ color: "var(--text-secondary)" }}
          >
            {t.welcome.intro}
          </p>
        </div>

        <div
          className="flex gap-3 px-4 py-3.5 rounded-2xl"
          style={{
            background: "var(--background-surface)",
            border: "0.5px solid var(--border-subtle)",
          }}
        >
          <MonitorCog
            size={18}
            className="shrink-0 mt-0.5"
            style={{ color: "var(--accent)" }}
          />
          <p
            className="text-xs leading-relaxed"
            style={{ color: "var(--text-secondary)" }}
          >
            <span style={{ color: "var(--text-primary)" }}>
              {t.welcome.modelTitle}
            </span>
            {t.welcome.modelDesc}
            <code style={{ color: "var(--accent)" }}>{url}</code>
            {t.welcome.modelDescEnd}
          </p>
        </div>

        {isSafari() && (
          <div
            className="flex gap-3 px-4 py-3.5 rounded-2xl"
            style={{
              background: "#c96e6e14",
              border: "0.5px solid #c96e6e44",
            }}
          >
            <TriangleAlert
              size={18}
              className="shrink-0 mt-0.5"
              style={{ color: "var(--danger)" }}
            />
            <p
              className="text-xs leading-relaxed"
              style={{ color: "var(--text-primary)" }}
            >
              {t.welcome.safariWarning}
            </p>
          </div>
        )}

        <div
          className="flex gap-3 px-4 py-3.5 rounded-2xl"
          style={{
            background: "var(--background-surface)",
            border: "0.5px solid var(--border-subtle)",
          }}
        >
          <Database
            size={18}
            className="shrink-0 mt-0.5"
            style={{ color: "var(--accent)" }}
          />
          <p
            className="text-xs leading-relaxed"
            style={{ color: "var(--text-secondary)" }}
          >
            <span style={{ color: "var(--text-primary)" }}>
              {t.welcome.storageTitle}
            </span>
            {t.welcome.storageDesc}
          </p>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => onChoose(false)}
            className="chip flex-1 text-sm py-2.5 rounded-full cursor-pointer"
          >
            {t.welcome.decline}
          </button>
          <button
            type="button"
            onClick={() => onChoose(true)}
            className="send-btn flex-1 text-sm font-medium py-2.5 rounded-full cursor-pointer"
          >
            {t.welcome.accept}
          </button>
        </div>
      </div>
    </div>
  );
}
