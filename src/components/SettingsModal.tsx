"use client";

import { useEffect, useState } from "react";
import { Settings, Database, MonitorCog, RefreshCw } from "lucide-react";
import { API_URL, pingServer } from "@/lib/api";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  storageEnabled: boolean;
  onStorageChange: (enabled: boolean) => void;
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
}: Props) {
  const [ping, setPing] = useState<PingState>({ status: "idle" });

  useEffect(() => {
    if (isOpen) setPing({ status: "idle" });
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
      aria-label="Impostazioni"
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
          Impostazioni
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
                <span className="text-sm">Memoria locale</span>
                <span
                  className="text-xs leading-relaxed"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Salva flashcard, sfide e statistiche in questo browser.
                  Nessun dato lascia il tuo dispositivo.
                </span>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={storageEnabled}
              aria-label="Memoria locale"
              onClick={() => onStorageChange(!storageEnabled)}
              className={`switch shrink-0 mt-0.5 ${storageEnabled ? "switch-on" : ""}`}
            >
              <span className="switch-thumb" />
            </button>
          </div>
          {!storageEnabled && (
            <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
              Disattivata: i progressi durano solo finché la pagina è aperta.
            </p>
          )}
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
              <span className="text-sm">Modello locale</span>
              <span
                className="text-xs leading-relaxed"
                style={{ color: "var(--text-secondary)" }}
              >
                Dici si collega al modello linguistico in esecuzione sul tuo
                computer:{" "}
                <code style={{ color: "var(--accent)" }}>{API_URL}</code>
              </span>
            </div>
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
              Verifica connessione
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
                Connesso{ping.latencyMs !== null && ` · ${ping.latencyMs} ms`}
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
                Non raggiungibile
              </span>
            )}
          </div>

          {ping.status === "offline" && (
            <p
              className="text-[11px] leading-relaxed"
              style={{ color: "var(--text-muted)" }}
            >
              Controlla che il modello sia avviato sul tuo computer e che
              risponda su {API_URL}.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
