"use client";

import { useEffect, useState } from "react";
import {
  TrendingUp,
  Flame,
  MessageCircle,
  Target,
  Layers,
  Percent,
} from "lucide-react";
import {
  getChallengeStreak,
  getTotalChallengesCompleted,
} from "@/lib/challenges";
import { getMessagesSent, getVocabStats, VocabStats } from "@/lib/stats";

type Props = {
  isOpen: boolean;
  onClose: () => void;
};

type Stats = {
  streak: number;
  challenges: number;
  messages: number;
  vocab: VocabStats;
};

export default function ProgressModal({ isOpen, onClose }: Props) {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setStats({
      streak: getChallengeStreak(),
      challenges: getTotalChallengesCompleted(),
      messages: getMessagesSent(),
      vocab: getVocabStats(),
    });
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !stats) return null;

  const { streak, challenges, messages, vocab } = stats;
  const masteredPct = vocab.total > 0 ? (vocab.mastered / vocab.total) * 100 : 0;
  const learningPct = vocab.total > 0 ? (vocab.learning / vocab.total) * 100 : 0;

  const tiles = [
    {
      icon: <MessageCircle size={14} />,
      value: String(messages),
      label: messages === 1 ? "messaggio inviato" : "messaggi inviati",
    },
    {
      icon: <Target size={14} />,
      value: String(challenges),
      label: challenges === 1 ? "sfida completata" : "sfide completate",
    },
    {
      icon: <Layers size={14} />,
      value: String(vocab.mastered),
      label: vocab.mastered === 1 ? "parola imparata" : "parole imparate",
    },
    {
      icon: <Percent size={14} />,
      value:
        vocab.accuracy === null ? "—" : `${Math.round(vocab.accuracy * 100)}%`,
      label: "precisione ripassi",
    },
  ];

  return (
    <div
      className="fixed inset-0 z-60 flex items-center justify-center px-4"
      role="dialog"
      aria-modal="true"
      aria-label="I tuoi progressi"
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
          <TrendingUp size={13} />
          I tuoi progressi
        </div>

        <div
          className="flex items-center gap-4 px-4 py-3.5 rounded-2xl"
          style={{
            background: streak > 0 ? "var(--accent-subtle)" : "var(--background-surface)",
            border: `0.5px solid ${streak > 0 ? "var(--accent-border)" : "var(--border-subtle)"}`,
          }}
        >
          <Flame
            size={22}
            style={{
              color: streak > 0 ? "var(--accent)" : "var(--text-muted)",
            }}
          />
          <div className="flex flex-col">
            <span className="text-lg font-medium leading-tight">
              {streak > 0
                ? `${streak} ${streak === 1 ? "giorno" : "giorni"} di fila`
                : "Nessuna serie attiva"}
            </span>
            <span
              className="text-xs"
              style={{ color: "var(--text-secondary)" }}
            >
              {streak > 0
                ? "Completa la sfida di oggi per continuare!"
                : "Completa la sfida del giorno per iniziarne una."}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {tiles.map((tile) => (
            <div
              key={tile.label}
              className="flex flex-col gap-1 px-4 py-3 rounded-2xl"
              style={{
                background: "var(--background-surface)",
                border: "0.5px solid var(--border-subtle)",
              }}
            >
              <span
                className="flex items-center gap-1.5"
                style={{ color: "var(--text-muted)" }}
              >
                {tile.icon}
                <span className="text-lg font-medium" style={{ color: "var(--text-primary)" }}>
                  {tile.value}
                </span>
              </span>
              <span
                className="text-[11px] leading-snug"
                style={{ color: "var(--text-secondary)" }}
              >
                {tile.label}
              </span>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-[11px]">
            <span style={{ color: "var(--text-secondary)" }}>Vocabolario</span>
            <span style={{ color: "var(--text-muted)" }}>
              {vocab.mastered} su {vocab.total} imparate
            </span>
          </div>
          <div
            className="flex h-1.5 rounded-full overflow-hidden"
            style={{ background: "var(--border)" }}
            aria-hidden="true"
          >
            <div
              className="h-full transition-all duration-500"
              style={{ width: `${masteredPct}%`, background: "var(--accent)" }}
            />
            <div
              className="h-full transition-all duration-500"
              style={{ width: `${learningPct}%`, background: "var(--accent-border)" }}
            />
          </div>
          <div
            className="flex items-center gap-4 text-[11px]"
            style={{ color: "var(--text-muted)" }}
          >
            <span className="flex items-center gap-1.5">
              <span
                className="w-2 h-2 rounded-full"
                style={{ background: "var(--accent)" }}
              />
              Imparate
            </span>
            <span className="flex items-center gap-1.5">
              <span
                className="w-2 h-2 rounded-full"
                style={{ background: "var(--accent-border)" }}
              />
              In corso
            </span>
            <span className="flex items-center gap-1.5">
              <span
                className="w-2 h-2 rounded-full"
                style={{ background: "var(--border)" }}
              />
              Nuove
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
