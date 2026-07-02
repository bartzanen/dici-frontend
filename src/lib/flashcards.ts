/**
 * Flashcard store, currently backed by localStorage.
 *
 * Designed to be swapped for the backend later:
 * - `addCard` is the entry point for saving words the user got wrong in
 *   conversations (source: "conversation").
 * - All reads/writes go through this module, so replacing the storage with
 *   API calls only touches this file.
 */

import { storageGet, storageSet } from "./storage";

export type CardSource = "seed" | "conversation";

export type Flashcard = {
  id: string;
  /** Italian side */
  front: string;
  /** Translation side */
  back: string;
  example?: string;
  source: CardSource;
  addedAt: string;
  /** Leitner box 1 (new/struggling) → 5 (mastered) */
  box: number;
  dueAt: string;
  correctCount: number;
  wrongCount: number;
};

/** Days until the next review, per Leitner box. */
const BOX_INTERVALS_DAYS: Record<number, number> = {
  1: 0,
  2: 1,
  3: 3,
  4: 7,
  5: 14,
};

const STORAGE_KEY = "dici-flashcards";

const SEED_WORDS: [string, string, string?][] = [
  ["la colazione", "breakfast", "Faccio colazione alle otto."],
  ["il binario", "train platform", "Il treno parte dal binario tre."],
  ["prenotare", "to book / reserve", "Vorrei prenotare un tavolo per due."],
  ["lo scontrino", "receipt", "Mi serve lo scontrino, per favore."],
  ["magari", "maybe / if only", "Magari potessi venire anch'io!"],
  ["il portafoglio", "wallet", "Ho perso il portafoglio sul tram."],
  ["chiacchierare", "to chat", "Mi piace chiacchierare con i vicini."],
  ["la fragola", "strawberry", "Un gelato alla fragola, grazie."],
  ["scomodo", "uncomfortable", "Questa sedia è davvero scomoda."],
  ["il traghetto", "ferry", "Prendiamo il traghetto per Capri."],
  ["addirittura", "even / no less", "Ha addirittura vinto il primo premio!"],
  ["lo sciopero", "strike", "Oggi c'è lo sciopero dei treni."],
  ["assaggiare", "to taste / try food", "Vuoi assaggiare la mia pasta?"],
  ["la nebbia", "fog", "Stamattina c'era tanta nebbia."],
  ["il cerotto", "band-aid", "Hai un cerotto? Mi sono tagliato."],
  ["invece", "instead / whereas", "Io prendo il caffè, lui invece il tè."],
];

function seedCards(): Flashcard[] {
  const now = new Date().toISOString();
  return SEED_WORDS.map(([front, back, example], i) => ({
    id: `seed-${i}`,
    front,
    back,
    example,
    source: "seed",
    addedAt: now,
    box: 1,
    dueAt: now,
    correctCount: 0,
    wrongCount: 0,
  }));
}

/**
 * In-memory fallback so a review session still works within the page
 * lifetime when the user has declined persistent storage.
 */
let memoryCards: Flashcard[] | null = null;

/** Forget the in-memory deck — used after a full data wipe so seeds reload fresh. */
export function resetFlashcardsCache(): void {
  memoryCards = null;
}

function loadCards(): Flashcard[] {
  try {
    const raw = storageGet(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as Flashcard[];
  } catch {
    // corrupt storage — fall through to seeding
  }
  if (memoryCards) return memoryCards;
  const cards = seedCards();
  saveCards(cards);
  return cards;
}

function saveCards(cards: Flashcard[]): void {
  memoryCards = cards;
  storageSet(STORAGE_KEY, JSON.stringify(cards));
}

export function getAllCards(): Flashcard[] {
  return loadCards();
}

export function getDueCards(limit = 10): Flashcard[] {
  const now = new Date().toISOString();
  return loadCards()
    .filter((c) => c.dueAt <= now)
    .sort((a, b) => a.box - b.box || a.dueAt.localeCompare(b.dueAt))
    .slice(0, limit);
}

export function getDueCount(): number {
  const now = new Date().toISOString();
  return loadCards().filter((c) => c.dueAt <= now).length;
}

/** Record a review: known moves the card up a box, unknown resets it to box 1. */
export function reviewCard(id: string, known: boolean): void {
  const cards = loadCards();
  const card = cards.find((c) => c.id === id);
  if (!card) return;

  card.box = known ? Math.min(card.box + 1, 5) : 1;
  if (known) card.correctCount += 1;
  else card.wrongCount += 1;

  const due = new Date();
  due.setDate(due.getDate() + BOX_INTERVALS_DAYS[card.box]);
  card.dueAt = due.toISOString();

  saveCards(cards);
}

/** Add a card only if no card with the same front exists. Returns true if added. */
export function addCardIfNew(input: {
  front: string;
  back: string;
  example?: string;
  source: CardSource;
}): boolean {
  const front = input.front.trim();
  if (!front) return false;
  const cards = loadCards();
  if (cards.some((c) => c.front.trim().toLowerCase() === front.toLowerCase()))
    return false;
  addCard({ ...input, front });
  return true;
}

/**
 * Add a new card. Called from the chat flow when the tutor flags a word
 * (source: "conversation") and available for future manual adds.
 */
export function addCard(input: {
  front: string;
  back: string;
  example?: string;
  source: CardSource;
}): Flashcard {
  const cards = loadCards();
  const now = new Date().toISOString();
  const card: Flashcard = {
    id: `card-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    ...input,
    addedAt: now,
    box: 1,
    dueAt: now,
    correctCount: 0,
    wrongCount: 0,
  };
  cards.push(card);
  saveCards(cards);
  return card;
}
