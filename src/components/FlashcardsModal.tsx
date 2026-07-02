"use client";

import { useCallback, useEffect, useState } from "react";
import { Layers, Check, X, RotateCcw, MessageCircle } from "lucide-react";
import {
  Flashcard,
  getAllCards,
  getDueCards,
  reviewCard,
} from "@/lib/flashcards";
import { useLang } from "@/lib/i18n";

type Props = {
  isOpen: boolean;
  onClose: () => void;
};

type Phase = "review" | "done" | "empty";

export default function FlashcardsModal({ isOpen, onClose }: Props) {
  const { t } = useLang();
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [knownCount, setKnownCount] = useState(0);
  const [phase, setPhase] = useState<Phase>("empty");

  const startSession = useCallback((deck: Flashcard[]) => {
    setCards(deck);
    setIndex(0);
    setFlipped(false);
    setKnownCount(0);
    setPhase(deck.length > 0 ? "review" : "empty");
  }, []);

  useEffect(() => {
    if (isOpen) startSession(getDueCards(10));
  }, [isOpen, startSession]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const card = cards[index];

  const handleAnswer = (known: boolean) => {
    reviewCard(card.id, known);
    if (known) setKnownCount((n) => n + 1);
    if (index + 1 >= cards.length) {
      setPhase("done");
    } else {
      setFlipped(false);
      setIndex((i) => i + 1);
    }
  };

  const practiceAnyway = () => {
    const all = [...getAllCards()].sort(() => Math.random() - 0.5);
    startSession(all.slice(0, 10));
  };

  return (
    <div
      className="fixed inset-0 z-60 flex items-center justify-center px-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.flashcards.label}
    >
      <div
        onClick={onClose}
        aria-hidden="true"
        className="absolute inset-0 bg-black/50 fade-in"
      />

      <div className="modal-card relative w-full max-w-sm rounded-3xl p-6 flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <div
            className="flex items-center gap-2 text-[11px] uppercase tracking-wider"
            style={{ color: "var(--accent)" }}
          >
            <Layers size={13} />
            {t.flashcards.label}
          </div>
          {phase === "review" && (
            <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>
              {index + 1} / {cards.length}
            </span>
          )}
        </div>

        {phase === "review" && (
          <div
            className="h-1 rounded-full overflow-hidden"
            style={{ background: "var(--border)" }}
            aria-hidden="true"
          >
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                background: "var(--accent)",
                width: `${(index / cards.length) * 100}%`,
              }}
            />
          </div>
        )}

        {phase === "empty" && (
          <div
            className="flex flex-col items-center gap-3 py-8 text-center"
            style={{ color: "var(--text-secondary)" }}
          >
            <Check size={22} style={{ color: "#7ec9a0" }} />
            <p className="text-sm leading-relaxed">
              {t.flashcards.emptyLine1}
              <br />
              {t.flashcards.emptyLine2}
            </p>
            <button
              type="button"
              onClick={practiceAnyway}
              className="chip flex items-center gap-2 text-xs px-4 py-2 rounded-full cursor-pointer"
            >
              <RotateCcw size={12} />
              {t.flashcards.practiceAnyway}
            </button>
          </div>
        )}

        {phase === "review" && card && (
          <>
            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              className="flip-card w-full h-52 cursor-pointer"
              aria-label={
                flipped ? t.flashcards.showWord : t.flashcards.showTranslation
              }
            >
              <div className={`flip-inner ${flipped ? "flip-flipped" : ""}`}>
                <div className="flip-face flex flex-col items-center justify-center gap-3 px-6">
                  <span className="text-2xl font-medium tracking-tight">
                    {card.front}
                  </span>
                  <span
                    className="text-[11px] uppercase tracking-wider"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {t.flashcards.flipHint}
                  </span>
                </div>
                <div className="flip-face flip-back flex flex-col items-center justify-center gap-3 px-6">
                  <span
                    className="text-xl font-medium"
                    style={{ color: "var(--accent)" }}
                  >
                    {card.back}
                  </span>
                  {card.example && (
                    <span
                      className="text-sm italic leading-relaxed text-center"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      “{card.example}”
                    </span>
                  )}
                </div>
              </div>
            </button>

            <div
              className={`flex gap-3 transition-opacity duration-200 ${flipped ? "opacity-100" : "opacity-0 pointer-events-none"}`}
            >
              <button
                type="button"
                onClick={() => handleAnswer(false)}
                className="answer-btn answer-no flex-1 flex items-center justify-center gap-2 text-sm py-2.5 rounded-full cursor-pointer"
              >
                <X size={15} />
                {t.flashcards.answerNo}
              </button>
              <button
                type="button"
                onClick={() => handleAnswer(true)}
                className="answer-btn answer-yes flex-1 flex items-center justify-center gap-2 text-sm py-2.5 rounded-full cursor-pointer"
              >
                <Check size={15} />
                {t.flashcards.answerYes}
              </button>
            </div>
          </>
        )}

        {phase === "done" && (
          <div className="flex flex-col items-center gap-4 py-6 text-center">
            <span className="text-3xl">
              {knownCount === cards.length ? "🏆" : "✨"}
            </span>
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
              {t.flashcards.doneSummary(cards.length)}
              <span style={{ color: "var(--text-primary)" }}>
                {t.flashcards.doneKnown(knownCount)}
              </span>
              {knownCount < cards.length && t.flashcards.doneRest}
            </p>
            <button
              type="button"
              onClick={onClose}
              className="send-btn text-sm font-medium px-8 py-2.5 rounded-full cursor-pointer"
            >
              {t.flashcards.close}
            </button>
          </div>
        )}

        <p
          className="flex items-center justify-center gap-1.5 text-[11px]"
          style={{ color: "var(--text-muted)" }}
        >
          <MessageCircle size={11} />
          {t.flashcards.futureHint}
        </p>
      </div>
    </div>
  );
}
