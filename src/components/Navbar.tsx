"use client";

import { Target, Check, Layers, TrendingUp, Settings, AudioLines } from "lucide-react";
import { useLang } from "@/lib/i18n";

type Props = {
  onChallengeClick: () => void;
  challengeCompleted: boolean;
  onFlashcardsClick: () => void;
  flashcardsDue: number;
  onProgressClick: () => void;
  onSettingsClick: () => void;
};

export default function Navbar({
  onChallengeClick,
  challengeCompleted,
  onFlashcardsClick,
  flashcardsDue,
  onProgressClick,
  onSettingsClick,
}: Props) {
  const { t } = useLang();
  return (
    <div className="fixed top-4 left-0 right-0 flex justify-center z-50 pointer-events-none">
      <nav
        className="flex items-center gap-1 px-2 py-1.5 rounded-full pointer-events-auto"
        style={{
          background: "var(--background-surface)",
          border: "0.5px solid var(--border-subtle)",
          boxShadow: "0 4px 24px rgba(0, 0, 0, 0.3)",
        }}
      >
        <span
          className="text-sm font-medium px-4 select-none"
          style={{ color: "var(--accent)" }}
        >
          Dici
        </span>

        <button
          type="button"
          onClick={onChallengeClick}
          className="nav-link relative flex items-center gap-1.5 text-xs px-4 py-2 rounded-full cursor-pointer"
          style={{ color: "var(--accent)" }}
        >
          {challengeCompleted ? <Check size={12} /> : <Target size={12} />}
          {t.nav.challenge}
          {!challengeCompleted && (
            <span
              aria-hidden="true"
              className="absolute top-1.5 right-2 w-1.5 h-1.5 rounded-full"
              style={{ background: "var(--accent)" }}
            />
          )}
        </button>

        <button
          type="button"
          onClick={onFlashcardsClick}
          className="nav-link flex items-center gap-1.5 text-xs px-4 py-2 rounded-full cursor-pointer"
        >
          <Layers size={12} />
          {t.nav.flashcards}
          {flashcardsDue > 0 && (
            <span
              className="text-[10px] leading-none px-1.5 py-0.5 rounded-full"
              style={{
                color: "var(--accent)",
                background: "var(--accent-subtle)",
                border: "0.5px solid var(--accent-border)",
              }}
            >
              {flashcardsDue}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={onProgressClick}
          className="nav-link flex items-center gap-1.5 text-xs px-4 py-2 rounded-full cursor-pointer"
        >
          <TrendingUp size={12} />
          {t.nav.progress}
        </button>

        {/* Voice conversations (STT/TTS) — future feature, not clickable yet */}
        <button
          type="button"
          disabled
          title={`${t.nav.voice} — ${t.nav.voiceSoon.toLowerCase()}`}
          className="nav-link flex items-center gap-1.5 text-xs px-4 py-2 rounded-full"
        >
          <AudioLines size={12} />
          {t.nav.voice}
          <span
            className="text-[10px] leading-none px-1.5 py-0.5 rounded-full"
            style={{
              color: "var(--text-muted)",
              border: "0.5px solid var(--border-subtle)",
            }}
          >
            {t.nav.voiceSoon}
          </span>
        </button>

        <button
          type="button"
          onClick={onSettingsClick}
          aria-label={t.nav.settings}
          className="nav-link flex items-center text-xs px-3 py-2 rounded-full cursor-pointer"
        >
          <Settings size={13} />
        </button>
      </nav>
    </div>
  );
}
