/**
 * Lightweight usage stats, localStorage-backed for now.
 * Like the flashcard store, this module is the single point to swap for
 * backend-provided stats later.
 */

import { getAllCards } from "./flashcards";

const MESSAGES_KEY = "dici-stats-messages";

export function incrementMessagesSent(): void {
  try {
    const n = parseInt(localStorage.getItem(MESSAGES_KEY) ?? "0", 10) || 0;
    localStorage.setItem(MESSAGES_KEY, String(n + 1));
  } catch {
    // storage unavailable — counting just pauses
  }
}

export function getMessagesSent(): number {
  try {
    return parseInt(localStorage.getItem(MESSAGES_KEY) ?? "0", 10) || 0;
  } catch {
    return 0;
  }
}

export type VocabStats = {
  total: number;
  /** box 4-5: long review intervals */
  mastered: number;
  /** reviewed at least once, not yet mastered */
  learning: number;
  /** never reviewed */
  fresh: number;
  /** correct answers / total reviews, 0-1, or null if no reviews yet */
  accuracy: number | null;
};

export function getVocabStats(): VocabStats {
  const cards = getAllCards();
  let mastered = 0;
  let learning = 0;
  let fresh = 0;
  let correct = 0;
  let reviews = 0;

  for (const card of cards) {
    const seen = card.correctCount + card.wrongCount;
    if (card.box >= 4) mastered += 1;
    else if (seen > 0) learning += 1;
    else fresh += 1;
    correct += card.correctCount;
    reviews += seen;
  }

  return {
    total: cards.length,
    mastered,
    learning,
    fresh,
    accuracy: reviews > 0 ? correct / reviews : null,
  };
}
