"use client";

import { useEffect, useState } from "react";
import {
  Settings,
  Database,
  MonitorCog,
  RefreshCw,
  Languages,
  Trash2,
  Check,
  TriangleAlert,
} from "lucide-react";
import { pingServer } from "@/lib/api";
import {
  DEFAULT_MODEL_CONFIG,
  getModelConfig,
  setModelConfig,
} from "@/lib/modelConfig";
import { isSafari } from "@/lib/browser";
import { Lang, useLang } from "@/lib/i18n";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  storageEnabled: boolean;
  onStorageChange: (enabled: boolean) => void;
  onDeleteAll: () => void;
};

type PingState =
  | { status: "idle" }
  | { status: "checking" }
  | { status: "online"; latencyMs: number | null }
  | { status: "offline" };

export default function SettingsModal({
  isOpen,
  onClose,
  storageEnabled,
  onStorageChange,
  onDeleteAll,
}: Props) {
  const { lang, setLang, t } = useLang();
  const [ping, setPing] = useState<PingState>({ status: "idle" });
  const [deleteStep, setDeleteStep] = useState<"idle" | "confirm" | "done">(
    "idle",
  );
  const [modelUrl, setModelUrl] = useState("");
  const [modelName, setModelName] = useState("");

  useEffect(() => {
    if (isOpen) {
      setPing({ status: "idle" });
      setDeleteStep("idle");
      const config = getModelConfig();
      setModelUrl(config.url);
      setModelName(config.model);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const checkConnection = async () => {
    setPing({ status: "checking" });
    const result = await pingServer();
    setPing(
      result.ok
        ? { status: "online", latencyMs: result.latencyMs }
        : { status: "offline" },
    );
  };

  return (
    <div
      className="fixed inset-0 z-60 flex items-center justify-center px-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.settings.label}
    >
      <div
        onClick={onClose}
        aria-hidden="true"
        className="absolute inset-0 bg-black/50 fade-in"
      />

      <div className="modal-card relative w-full max-w-sm rounded-3xl p-6 flex flex-col gap-5">
        <div
          className="flex items-center gap-2 text-[11px] uppercase tracking-wider"
          style={{ color: "var(--accent)" }}
        >
          <Settings size={13} />
          {t.settings.label}
        </div>

        {/* Storage */}
        <div className="flex flex-col gap-2.5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex gap-2.5">
              <Database
                size={16}
                className="shrink-0 mt-0.5"
                style={{ color: "var(--text-secondary)" }}
              />
              <div className="flex flex-col gap-0.5">
                <span className="text-sm">{t.settings.storageTitle}</span>
                <span
                  className="text-xs leading-relaxed"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {t.settings.storageDesc}
                </span>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={storageEnabled}
              aria-label={t.settings.storageTitle}
              onClick={() => onStorageChange(!storageEnabled)}
              className={`switch shrink-0 mt-0.5 ${storageEnabled ? "switch-on" : ""}`}
            >
              <span className="switch-thumb" />
            </button>
          </div>
          {!storageEnabled && (
            <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
              {t.settings.storageOff}
            </p>
          )}
        </div>

        <div
          className="h-px"
          style={{ background: "var(--border)" }}
          aria-hidden="true"
        />

        {/* Instructions language */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex gap-2.5">
            <Languages
              size={16}
              className="shrink-0 mt-0.5"
              style={{ color: "var(--text-secondary)" }}
            />
            <div className="flex flex-col gap-0.5">
              <span className="text-sm">{t.settings.languageTitle}</span>
              <span
                className="text-xs leading-relaxed"
                style={{ color: "var(--text-secondary)" }}
              >
                {t.settings.languageDesc}
              </span>
            </div>
          </div>
          <div
            className="flex shrink-0 rounded-full p-0.5"
            style={{
              background: "var(--background-hover)",
              border: "0.5px solid var(--border-subtle)",
            }}
            role="radiogroup"
            aria-label={t.settings.languageTitle}
          >
            {(["it", "en"] as Lang[]).map((option) => (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={lang === option}
                onClick={() => setLang(option)}
                className="text-[11px] uppercase px-2.5 py-1 rounded-full cursor-pointer transition-colors"
                style={
                  lang === option
                    ? {
                        color: "var(--accent)",
                        background: "var(--accent-subtle)",
                      }
                    : { color: "var(--text-muted)" }
                }
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        <div
          className="h-px"
          style={{ background: "var(--border)" }}
          aria-hidden="true"
        />

        {/* Local model connection */}
        <div className="flex flex-col gap-3">
          <div className="flex gap-2.5">
            <MonitorCog
              size={16}
              className="shrink-0 mt-0.5"
              style={{ color: "var(--text-secondary)" }}
            />
            <div className="flex flex-col gap-0.5">
              <span className="text-sm">{t.settings.modelTitle}</span>
              <span
                className="text-xs leading-relaxed"
                style={{ color: "var(--text-secondary)" }}
              >
                {t.settings.modelDesc}
              </span>
            </div>
          </div>

          {isSafari() && (
            <div
              className="flex gap-2.5 px-3.5 py-3 rounded-xl"
              style={{
                background: "#c96e6e14",
                border: "0.5px solid #c96e6e44",
              }}
            >
              <TriangleAlert
                size={15}
                className="shrink-0 mt-0.5"
                style={{ color: "var(--danger)" }}
              />
              <p
                className="text-xs leading-relaxed"
                style={{ color: "var(--text-primary)" }}
              >
                {t.settings.safariWarning}
              </p>
            </div>
          )}

          <div className="flex flex-col gap-2 pl-[26px]">
            <label
              className="flex flex-col gap-1 text-[11px]"
              style={{ color: "var(--text-muted)" }}
            >
              {t.settings.serverUrl}
              <input
                type="text"
                className="settings-input"
                value={modelUrl}
                placeholder={DEFAULT_MODEL_CONFIG.url}
                spellCheck={false}
                onChange={(e) => {
                  setModelUrl(e.target.value);
                  setModelConfig({ url: e.target.value });
                  setPing({ status: "idle" });
                }}
              />
            </label>
            <label
              className="flex flex-col gap-1 text-[11px]"
              style={{ color: "var(--text-muted)" }}
            >
              {t.settings.modelName}
              <input
                type="text"
                className="settings-input"
                value={modelName}
                placeholder={DEFAULT_MODEL_CONFIG.model}
                spellCheck={false}
                onChange={(e) => {
                  setModelName(e.target.value);
                  setModelConfig({ model: e.target.value });
                }}
              />
            </label>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={checkConnection}
              disabled={ping.status === "checking"}
              className="chip flex items-center gap-2 text-xs px-4 py-2 rounded-full cursor-pointer disabled:opacity-60"
            >
              <RefreshCw
                size={12}
                className={ping.status === "checking" ? "animate-spin" : ""}
              />
              {t.settings.checkConnection}
            </button>

            {ping.status === "online" && (
              <span
                className="flex items-center gap-1.5 text-xs"
                style={{ color: "#7ec9a0" }}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ background: "#7ec9a0" }}
                />
                {t.settings.connected}
                {ping.latencyMs !== null && ` · ${ping.latencyMs} ms`}
              </span>
            )}
            {ping.status === "offline" && (
              <span
                className="flex items-center gap-1.5 text-xs"
                style={{ color: "var(--danger)" }}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ background: "var(--danger)" }}
                />
                {t.settings.unreachable}
              </span>
            )}
          </div>

          {ping.status === "offline" && (
            <p
              className="text-[11px] leading-relaxed"
              style={{ color: "var(--text-muted)" }}
            >
              {t.settings.unreachableHint(getModelConfig().url)}
            </p>
          )}
        </div>

        <div
          className="h-px"
          style={{ background: "var(--border)" }}
          aria-hidden="true"
        />

        {/* Danger zone */}
        <div className="flex flex-col gap-3">
          <div className="flex gap-2.5">
            <Trash2
              size={16}
              className="shrink-0 mt-0.5"
              style={{ color: "var(--danger)" }}
            />
            <div className="flex flex-col gap-0.5">
              <span className="text-sm">{t.settings.dangerTitle}</span>
              <span
                className="text-xs leading-relaxed"
                style={{ color: "var(--text-secondary)" }}
              >
                {t.settings.dangerDesc}
              </span>
            </div>
          </div>

          {deleteStep === "done" ? (
            <span
              className="flex items-center gap-1.5 text-xs px-1"
              style={{ color: "#7ec9a0" }}
            >
              <Check size={13} />
              {t.settings.dangerDone}
            </span>
          ) : (
            <button
              type="button"
              onClick={() => {
                if (deleteStep === "idle") {
                  setDeleteStep("confirm");
                  return;
                }
                onDeleteAll();
                setDeleteStep("done");
              }}
              className="danger-btn self-start flex items-center gap-2 text-xs px-4 py-2 rounded-full cursor-pointer"
            >
              <Trash2 size={12} />
              {deleteStep === "confirm"
                ? t.settings.dangerConfirm
                : t.settings.dangerButton}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
