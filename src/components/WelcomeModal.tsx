"use client";

import { Database, MonitorCog } from "lucide-react";
import { API_URL } from "@/lib/api";

type Props = {
  isOpen: boolean;
  onChoose: (storageGranted: boolean) => void;
};

export default function WelcomeModal({ isOpen, onChoose }: Props) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-70 flex items-center justify-center px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Benvenuto su Dici"
    >
      <div aria-hidden="true" className="absolute inset-0 bg-black/60 fade-in" />

      <div className="modal-card relative w-full max-w-md rounded-3xl p-7 flex flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <h2 className="text-2xl font-medium tracking-tight">
            Ciao, benvenuto su Dici! 👋
          </h2>
          <p
            className="text-sm leading-relaxed"
            style={{ color: "var(--text-secondary)" }}
          >
            Dici è il tuo tutor personale d&apos;italiano: chiacchiera, ti
            corregge e ti propone sfide e flashcard per imparare ogni giorno.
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
              Il modello gira sul tuo computer.
            </span>{" "}
            Per chattare devi avviare il modello linguistico in locale su{" "}
            <code style={{ color: "var(--accent)" }}>{API_URL}</code>. Puoi
            verificare la connessione in qualsiasi momento dalle Impostazioni.
          </p>
        </div>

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
              Vuoi salvare i tuoi progressi su questo dispositivo?
            </span>{" "}
            Flashcard, sfide e statistiche possono essere salvate solo qui, nel
            tuo browser (localStorage/IndexedDB). Nessun dato viene inviato
            altrove, e puoi cambiare idea quando vuoi dalle Impostazioni.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => onChoose(false)}
            className="chip flex-1 text-sm py-2.5 rounded-full cursor-pointer"
          >
            No, grazie
          </button>
          <button
            type="button"
            onClick={() => onChoose(true)}
            className="send-btn flex-1 text-sm font-medium py-2.5 rounded-full cursor-pointer"
          >
            Sì, salva i progressi
          </button>
        </div>
      </div>
    </div>
  );
}
