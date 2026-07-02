import { storageGet, storageSet } from "./storage";

export type Challenge = {
  id: string;
  title: string;
  description: string;
  /** English versions shown when the UI language is set to English. */
  titleEn: string;
  descriptionEn: string;
  difficulty: "Facile" | "Media" | "Difficile";
};

export const CHALLENGES: Challenge[] = [
  {
    id: "colazione",
    title: "La colazione ideale",
    description:
      "Descrivi la tua colazione ideale in almeno tre frasi. Cosa mangi, dove sei, con chi?",
    titleEn: 'The ideal breakfast',
    descriptionEn:
      'Describe your ideal breakfast in at least three sentences. What do you eat, where are you, who are you with?',
    difficulty: "Facile",
  },
  {
    id: "passato-weekend",
    title: "Il weekend scorso",
    description:
      "Racconta cosa hai fatto lo scorso weekend usando il passato prossimo almeno tre volte.",
    titleEn: 'Last weekend',
    descriptionEn:
      'Tell what you did last weekend, using the passato prossimo at least three times.',
    difficulty: "Media",
  },
  {
    id: "trattoria",
    title: "Al ristorante",
    description:
      "Immagina di essere in una trattoria a Roma. Ordina un antipasto, un primo e qualcosa da bere.",
    titleEn: 'At the restaurant',
    descriptionEn:
      "Imagine you're in a trattoria in Rome. Order a starter, a first course and something to drink.",
    difficulty: "Facile",
  },
  {
    id: "citta-preferita",
    title: "La tua città",
    description:
      "Descrivi la tua città a un amico italiano che vuole visitarla. Cosa deve assolutamente vedere?",
    titleEn: 'Your city',
    descriptionEn:
      'Describe your city to an Italian friend who wants to visit. What do they absolutely have to see?',
    difficulty: "Media",
  },
  {
    id: "futuro-sogni",
    title: "Progetti futuri",
    description:
      "Parla dei tuoi progetti per il futuro usando il futuro semplice: dove vivrai, cosa farai?",
    titleEn: 'Future plans',
    descriptionEn:
      'Talk about your plans for the future using the futuro semplice: where will you live, what will you do?',
    difficulty: "Media",
  },
  {
    id: "direzioni",
    title: "Chiedere indicazioni",
    description:
      "Sei perso a Firenze e devi arrivare al Duomo. Chiedi indicazioni a un passante.",
    titleEn: 'Asking for directions',
    descriptionEn:
      "You're lost in Florence and need to get to the Duomo. Ask a passerby for directions.",
    difficulty: "Facile",
  },
  {
    id: "film-libro",
    title: "Consiglia qualcosa",
    description:
      "Consiglia un film o un libro che ti è piaciuto e spiega perché, senza usare la parola “bello”.",
    titleEn: 'Recommend something',
    descriptionEn:
      "Recommend a film or book you enjoyed and explain why — without using the word “bello”.",
    difficulty: "Media",
  },
  {
    id: "congiuntivo",
    title: "Penso che...",
    description:
      "Esprimi tre opinioni personali iniziando con “penso che”, “credo che” o “mi sembra che”. Attento al congiuntivo!",
    titleEn: 'I think that...',
    descriptionEn:
      'Express three personal opinions starting with “penso che”, “credo che” or “mi sembra che”. Watch out for the subjunctive!',
    difficulty: "Difficile",
  },
  {
    id: "mercato",
    title: "Al mercato",
    description:
      "Fai la spesa al mercato: chiedi i prezzi, contratta un po' e compra frutta e verdura per la settimana.",
    titleEn: 'At the market',
    descriptionEn:
      'Do your shopping at the market: ask prices, haggle a little, and buy fruit and vegetables for the week.',
    difficulty: "Facile",
  },
  {
    id: "infanzia",
    title: "Da bambino...",
    description:
      "Racconta un ricordo d'infanzia usando l'imperfetto: com'era la tua vita, cosa facevi di solito?",
    titleEn: 'As a child...',
    descriptionEn:
      'Share a childhood memory using the imperfetto: what was your life like, what did you usually do?',
    difficulty: "Media",
  },
  {
    id: "ipotesi",
    title: "Se vincessi la lotteria...",
    description:
      "Cosa faresti se vincessi un milione di euro? Usa il periodo ipotetico almeno due volte.",
    titleEn: 'If you won the lottery...',
    descriptionEn:
      'What would you do if you won a million euros? Use the hypothetical construction at least twice.',
    difficulty: "Difficile",
  },
  {
    id: "telefonata",
    title: "La prenotazione",
    description:
      "Telefona a un albergo per prenotare una camera: date, tipo di camera, colazione inclusa?",
    titleEn: 'The booking',
    descriptionEn:
      'Call a hotel to book a room: dates, room type, is breakfast included?',
    difficulty: "Facile",
  },
  {
    id: "meteo-stagioni",
    title: "La stagione preferita",
    description:
      "Qual è la tua stagione preferita e perché? Descrivi il tempo, i colori e cosa ti piace fare.",
    titleEn: 'Favorite season',
    descriptionEn:
      "What's your favorite season and why? Describe the weather, the colors and what you like to do.",
    difficulty: "Facile",
  },
  {
    id: "lavoro-colloquio",
    title: "Il colloquio",
    description:
      "Sei a un colloquio di lavoro in Italia. Presentati: chi sei, cosa sai fare, perché vuoi il lavoro.",
    titleEn: 'The interview',
    descriptionEn:
      "You're at a job interview in Italy. Introduce yourself: who you are, what you can do, why you want the job.",
    difficulty: "Difficile",
  },
];

export function getTodayChallenge(): Challenge {
  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 0);
  const dayOfYear = Math.floor(
    (now.getTime() - startOfYear.getTime()) / 86_400_000,
  );
  return CHALLENGES[dayOfYear % CHALLENGES.length];
}

/** Local date as YYYY-MM-DD, used as the completion key. */
export function todayKey(): string {
  return new Date().toLocaleDateString("sv-SE");
}

const STORAGE_KEY = "dici-challenge-completed";
const HISTORY_KEY = "dici-challenge-history";

function getHistory(): string[] {
  try {
    const raw = storageGet(HISTORY_KEY);
    const history: string[] = raw ? JSON.parse(raw) : [];
    // migrate the pre-history single-date key
    const legacy = storageGet(STORAGE_KEY);
    if (legacy && !history.includes(legacy)) history.push(legacy);
    return history.sort();
  } catch {
    return [];
  }
}

export function isChallengeCompletedToday(): boolean {
  return getHistory().includes(todayKey());
}

export function markChallengeCompleted(): void {
  const history = getHistory();
  if (!history.includes(todayKey())) history.push(todayKey());
  storageSet(HISTORY_KEY, JSON.stringify(history));
  storageSet(STORAGE_KEY, todayKey());
}

export function getTotalChallengesCompleted(): number {
  return getHistory().length;
}

/** Consecutive days of completed challenges, counting back from today (or yesterday if today is still open). */
export function getChallengeStreak(): number {
  const history = new Set(getHistory());
  const cursor = new Date();
  const key = () => cursor.toLocaleDateString("sv-SE");

  if (!history.has(key())) cursor.setDate(cursor.getDate() - 1); // today still open
  let streak = 0;
  while (history.has(key())) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}
