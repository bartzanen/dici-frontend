"use client";

import { useEffect } from "react";
import { Target, Check } from "lucide-react";
import { Challenge } from "@/lib/challenges";

type Props = {
  isOpen: boolean;
  challenge: Challenge;
  completed: boolean;
  onClose: () => void;
  onAccept: () => void;
};

const DIFFICULTY_COLORS: Record<Challenge["difficulty"], string> = {
  Facile: "#7ec9a0",
  Media: "#c9a96e",
  Difficile: "#c96e6e",
};

export default function DailyChallengeModal({
  isOpen,
  challenge,
  completed,
  onClose,
  onAccept,
}: Props) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const today = new Date().toLocaleDateString("it-IT", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <div
      className="fixed inset-0 z-60 flex items-center justify-center px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Sfida del giorno"
    >
      <div
        onClick={onClose}
        aria-hidden="true"
        className="absolute inset-0 bg-black/50 fade-in"
      />

      <div className="modal-card relative w-full max-w-sm rounded-3xl p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div
            className="flex items-center gap-2 text-[11px] uppercase tracking-wider"
            style={{ color: "var(--accent)" }}
          >
            <Target size={13} />
            Sfida del giorno
          </div>
          <span
            className="text-[11px] capitalize"
            style={{ color: "var(--text-muted)" }}
          >
            {today}
          </span>
        </div>

        <div className="flex flex-col gap-2">
          <h2 className="text-xl font-medium tracking-tight">
            {challenge.title}
          </h2>
          <span
            className="self-start text-[11px] px-2.5 py-0.5 rounded-full"
            style={{
              color: DIFFICULTY_COLORS[challenge.difficulty],
              border: `0.5px solid ${DIFFICULTY_COLORS[challenge.difficulty]}44`,
              background: `${DIFFICULTY_COLORS[challenge.difficulty]}14`,
            }}
          >
            {challenge.difficulty}
          </span>
        </div>

        <p
          className="text-sm leading-relaxed"
          style={{ color: "var(--text-secondary)" }}
        >
          {challenge.description}
        </p>

        {completed ? (
          <div
            className="flex items-center justify-center gap-2 text-sm py-2.5 rounded-full"
            style={{
              color: "#7ec9a0",
              border: "0.5px solid #7ec9a044",
              background: "#7ec9a014",
            }}
          >
            <Check size={15} />
            Completata — torna domani!
          </div>
        ) : (
          <button
            type="button"
            onClick={onAccept}
            className="send-btn text-sm font-medium py-2.5 rounded-full cursor-pointer"
          >
            Accetta la sfida
          </button>
        )}
      </div>
    </div>
  );
}
