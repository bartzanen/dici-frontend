export type Challenge = {
  id: string;
  title: string;
  description: string;
  difficulty: "Facile" | "Media" | "Difficile";
};

export const CHALLENGES: Challenge[] = [
  {
    id: "colazione",
    title: "La colazione ideale",
    description:
      "Descrivi la tua colazione ideale in almeno tre frasi. Cosa mangi, dove sei, con chi?",
    difficulty: "Facile",
  },
  {
    id: "passato-weekend",
    title: "Il weekend scorso",
    description:
      "Racconta cosa hai fatto lo scorso weekend usando il passato prossimo almeno tre volte.",
    difficulty: "Media",
  },
  {
    id: "trattoria",
    title: "Al ristorante",
    description:
      "Immagina di essere in una trattoria a Roma. Ordina un antipasto, un primo e qualcosa da bere.",
    difficulty: "Facile",
  },
  {
    id: "citta-preferita",
    title: "La tua città",
    description:
      "Descrivi la tua città a un amico italiano che vuole visitarla. Cosa deve assolutamente vedere?",
    difficulty: "Media",
  },
  {
    id: "futuro-sogni",
    title: "Progetti futuri",
    description:
      "Parla dei tuoi progetti per il futuro usando il futuro semplice: dove vivrai, cosa farai?",
    difficulty: "Media",
  },
  {
    id: "direzioni",
    title: "Chiedere indicazioni",
    description:
      "Sei perso a Firenze e devi arrivare al Duomo. Chiedi indicazioni a un passante.",
    difficulty: "Facile",
  },
  {
    id: "film-libro",
    title: "Consiglia qualcosa",
    description:
      "Consiglia un film o un libro che ti è piaciuto e spiega perché, senza usare la parola “bello”.",
    difficulty: "Media",
  },
  {
    id: "congiuntivo",
    title: "Penso che...",
    description:
      "Esprimi tre opinioni personali iniziando con “penso che”, “credo che” o “mi sembra che”. Attento al congiuntivo!",
    difficulty: "Difficile",
  },
  {
    id: "mercato",
    title: "Al mercato",
    description:
      "Fai la spesa al mercato: chiedi i prezzi, contratta un po' e compra frutta e verdura per la settimana.",
    difficulty: "Facile",
  },
  {
    id: "infanzia",
    title: "Da bambino...",
    description:
      "Racconta un ricordo d'infanzia usando l'imperfetto: com'era la tua vita, cosa facevi di solito?",
    difficulty: "Media",
  },
  {
    id: "ipotesi",
    title: "Se vincessi la lotteria...",
    description:
      "Cosa faresti se vincessi un milione di euro? Usa il periodo ipotetico almeno due volte.",
    difficulty: "Difficile",
  },
  {
    id: "telefonata",
    title: "La prenotazione",
    description:
      "Telefona a un albergo per prenotare una camera: date, tipo di camera, colazione inclusa?",
    difficulty: "Facile",
  },
  {
    id: "meteo-stagioni",
    title: "La stagione preferita",
    description:
      "Qual è la tua stagione preferita e perché? Descrivi il tempo, i colori e cosa ti piace fare.",
    difficulty: "Facile",
  },
  {
    id: "lavoro-colloquio",
    title: "Il colloquio",
    description:
      "Sei a un colloquio di lavoro in Italia. Presentati: chi sei, cosa sai fare, perché vuoi il lavoro.",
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

export function isChallengeCompletedToday(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === todayKey();
  } catch {
    return false;
  }
}

export function markChallengeCompleted(): void {
  try {
    localStorage.setItem(STORAGE_KEY, todayKey());
  } catch {
    // storage unavailable (private mode) — completion just won't persist
  }
}
