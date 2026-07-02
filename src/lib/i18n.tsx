"use client";

/**
 * UI language for instructions/chrome. Learning content (challenge kickoff
 * messages, suggestion chips, flashcard words) intentionally stays Italian.
 */

import { createContext, useContext, useEffect, useState } from "react";
import { storageGet, storageSet } from "./storage";

export type Lang = "it" | "en";

const LANG_KEY = "dici-lang";

const it = {
  locale: "it-IT",
  nav: {
    challenge: "Sfida del giorno",
    flashcards: "Flashcard",
    progress: "Progressi",
    voice: "Voce",
    voiceSoon: "Presto",
    settings: "Impostazioni",
  },
  home: {
    title: "Ciao, sono Dici",
    subtitle: "Il tuo tutor d'italiano. Scrivi qualcosa per iniziare.",
    placeholder: "Di' qualcosa...",
    messageLabel: "Messaggio",
    micLabel: "Input vocale — presto disponibile",
    sendLabel: "Invia messaggio",
    stopLabel: "Interrompi la risposta",
    scrollLabel: "Vai in fondo",
    historyOpen: "Apri cronologia conversazioni",
    historyClose: "Chiudi cronologia",
    challengeToast: "🎉 Sfida completata — a domani!",
    vocabToast: (n: number): string =>
      n === 1
        ? "📚 Nuova parola aggiunta alle flashcard"
        : `📚 ${n} nuove parole aggiunte alle flashcard`,
    errorMessage: "Ops, qualcosa è andato storto. Riprova tra un attimo.",
  },
  challenge: {
    label: "Sfida del giorno",
    accept: "Accetta la sfida",
    completed: "Completata — torna domani!",
    difficulty: {
      Facile: "Facile",
      Media: "Media",
      Difficile: "Difficile",
    } as Record<string, string>,
  },
  flashcards: {
    label: "Flashcard",
    flipHint: "Tocca per girare",
    showWord: "Mostra la parola",
    showTranslation: "Mostra la traduzione",
    answerNo: "Ancora no",
    answerYes: "La sapevo",
    emptyLine1: "Tutto ripassato per ora!",
    emptyLine2: "Le prossime carte arriveranno tra poco.",
    practiceAnyway: "Ripassa lo stesso",
    doneSummary: (total: number): string =>
      `Hai ripassato ${total} ${total === 1 ? "carta" : "carte"}: `,
    doneKnown: (known: number): string =>
      `${known} ${known === 1 ? "corretta" : "corrette"}`,
    doneRest: " — le altre torneranno più spesso.",
    close: "Chiudi",
    futureHint: "Presto: le parole sbagliate in chat finiranno qui",
  },
  progress: {
    label: "I tuoi progressi",
    streak: (n: number): string => `${n} ${n === 1 ? "giorno" : "giorni"} di fila`,
    noStreak: "Nessuna serie attiva",
    streakHint: "Completa la sfida di oggi per continuare!",
    noStreakHint: "Completa la sfida del giorno per iniziarne una.",
    messages: (n: number): string =>
      n === 1 ? "messaggio inviato" : "messaggi inviati",
    challenges: (n: number): string =>
      n === 1 ? "sfida completata" : "sfide completate",
    mastered: (n: number): string => (n === 1 ? "parola imparata" : "parole imparate"),
    accuracy: "precisione ripassi",
    vocab: "Vocabolario",
    vocabCount: (mastered: number, total: number): string =>
      `${mastered} su ${total} imparate`,
    legendMastered: "Imparate",
    legendLearning: "In corso",
    legendFresh: "Nuove",
  },
  settings: {
    label: "Impostazioni",
    storageTitle: "Memoria locale",
    storageDesc:
      "Salva flashcard, sfide e statistiche in questo browser. Nessun dato lascia il tuo dispositivo.",
    storageOff:
      "Disattivata: i progressi durano solo finché la pagina è aperta.",
    languageTitle: "Lingua delle istruzioni",
    languageDesc: "La lingua dell'interfaccia e delle spiegazioni.",
    modelTitle: "Modello locale",
    modelDesc:
      "Dici si collega al modello linguistico in esecuzione sul tuo computer.",
    serverUrl: "Indirizzo del server",
    modelName: "Nome del modello",
    safariWarning:
      "Stai usando Safari: qui Dici non può collegarsi al modello sul tuo computer. Apri Dici con Chrome, Edge o Firefox.",
    checkConnection: "Verifica connessione",
    connected: "Connesso",
    unreachable: "Non raggiungibile",
    unreachableHint: (url: string): string =>
      `Controlla che il modello sia avviato sul tuo computer e che risponda su ${url}.`,
    dangerTitle: "Elimina tutti i dati",
    dangerDesc:
      "Cancella per sempre conversazioni, flashcard, sfide e statistiche da questo dispositivo.",
    dangerButton: "Elimina tutto",
    dangerConfirm: "Clicca di nuovo per confermare",
    dangerDone: "Dati eliminati",
  },
  welcome: {
    title: "Ciao, benvenuto su Dici! 👋",
    intro:
      "Dici è il tuo tutor personale d'italiano: chiacchiera, ti corregge e ti propone sfide e flashcard per imparare ogni giorno.",
    modelTitle: "Il modello gira sul tuo computer.",
    modelDesc: " Per chattare devi avviare il modello linguistico in locale su ",
    modelDescEnd:
      ". Puoi verificare la connessione in qualsiasi momento dalle Impostazioni.",
    storageTitle: "Vuoi salvare i tuoi progressi su questo dispositivo?",
    storageDesc:
      " Flashcard, sfide e statistiche possono essere salvate solo qui, nel tuo browser (localStorage/IndexedDB). Nessun dato viene inviato altrove, e puoi cambiare idea quando vuoi dalle Impostazioni.",
    safariWarning:
      "Stai usando Safari: qui Dici non può collegarsi al modello sul tuo computer. Apri Dici con Chrome, Edge o Firefox.",
    decline: "No, grazie",
    accept: "Sì, salva i progressi",
    switchTo: "English",
  },
  panel: {
    label: "Cronologia conversazioni",
    newConversation: "Nuova conversazione",
    recent: "Recenti",
    emptyLine1: "Nessuna conversazione.",
    emptyLine2: "Inizia a chattare!",
    untitled: "Senza titolo",
    deleteLabel: (title: string): string => `Elimina "${title}"`,
    today: "Oggi",
    yesterday: "Ieri",
    daysAgo: (n: number): string => `${n} giorni fa`,
    deleteAll: "Elimina tutte",
    deleteAllConfirm: "Sicuro?",
  },
};

type Strings = typeof it;

const en: Strings = {
  locale: "en-US",
  nav: {
    challenge: "Daily challenge",
    flashcards: "Flashcards",
    progress: "Progress",
    voice: "Voice",
    voiceSoon: "Soon",
    settings: "Settings",
  },
  home: {
    title: "Ciao, I'm Dici",
    subtitle: "Your Italian tutor. Write something to get started.",
    placeholder: "Say something in Italian...",
    messageLabel: "Message",
    micLabel: "Voice input — coming soon",
    sendLabel: "Send message",
    stopLabel: "Stop the reply",
    scrollLabel: "Scroll to bottom",
    historyOpen: "Open conversation history",
    historyClose: "Close history",
    challengeToast: "🎉 Challenge completed — see you tomorrow!",
    vocabToast: (n: number) =>
      n === 1
        ? "📚 New word added to your flashcards"
        : `📚 ${n} new words added to your flashcards`,
    errorMessage: "Oops, something went wrong. Try again in a moment.",
  },
  challenge: {
    label: "Daily challenge",
    accept: "Accept the challenge",
    completed: "Completed — come back tomorrow!",
    difficulty: {
      Facile: "Easy",
      Media: "Medium",
      Difficile: "Hard",
    },
  },
  flashcards: {
    label: "Flashcards",
    flipHint: "Tap to flip",
    showWord: "Show the word",
    showTranslation: "Show the translation",
    answerNo: "Not yet",
    answerYes: "I knew it",
    emptyLine1: "All caught up for now!",
    emptyLine2: "The next cards will be due soon.",
    practiceAnyway: "Practice anyway",
    doneSummary: (total: number) =>
      `You reviewed ${total} ${total === 1 ? "card" : "cards"}: `,
    doneKnown: (known: number) => `${known} correct`,
    doneRest: " — the others will come back more often.",
    close: "Close",
    futureHint: "Coming soon: words you get wrong in chat will land here",
  },
  progress: {
    label: "Your progress",
    streak: (n: number) => `${n} ${n === 1 ? "day" : "days"} in a row`,
    noStreak: "No active streak",
    streakHint: "Complete today's challenge to keep it going!",
    noStreakHint: "Complete the daily challenge to start one.",
    messages: (n: number) => (n === 1 ? "message sent" : "messages sent"),
    challenges: (n: number) =>
      n === 1 ? "challenge completed" : "challenges completed",
    mastered: (n: number) => (n === 1 ? "word mastered" : "words mastered"),
    accuracy: "review accuracy",
    vocab: "Vocabulary",
    vocabCount: (mastered: number, total: number) =>
      `${mastered} of ${total} mastered`,
    legendMastered: "Mastered",
    legendLearning: "Learning",
    legendFresh: "New",
  },
  settings: {
    label: "Settings",
    storageTitle: "Local storage",
    storageDesc:
      "Save flashcards, challenges and stats in this browser. No data leaves your device.",
    storageOff: "Disabled: progress only lasts while the page is open.",
    languageTitle: "Instructions language",
    languageDesc: "The language of the interface and explanations.",
    modelTitle: "Local model",
    modelDesc: "Dici connects to the language model running on your computer.",
    serverUrl: "Server URL",
    modelName: "Model name",
    safariWarning:
      "You're using Safari: Dici can't connect to the model on your computer here. Open Dici in Chrome, Edge or Firefox.",
    checkConnection: "Check connection",
    connected: "Connected",
    unreachable: "Unreachable",
    unreachableHint: (url: string) =>
      `Make sure the model is running on your computer and responding at ${url}.`,
    dangerTitle: "Delete all data",
    dangerDesc:
      "Permanently erase conversations, flashcards, challenges and stats from this device.",
    dangerButton: "Delete everything",
    dangerConfirm: "Click again to confirm",
    dangerDone: "Data deleted",
  },
  welcome: {
    title: "Hi, welcome to Dici! 👋",
    intro:
      "Dici is your personal Italian tutor: it chats with you, corrects you, and offers daily challenges and flashcards to help you learn.",
    modelTitle: "The model runs on your computer.",
    modelDesc: " To chat, you need to start the language model locally at ",
    modelDescEnd: ". You can check the connection anytime from Settings.",
    storageTitle: "Do you want to save your progress on this device?",
    storageDesc:
      " Flashcards, challenges and stats can be saved only here, in your browser (localStorage/IndexedDB). No data is sent anywhere else, and you can change your mind anytime from Settings.",
    safariWarning:
      "You're using Safari: Dici can't connect to the model on your computer here. Open Dici in Chrome, Edge or Firefox.",
    decline: "No, thanks",
    accept: "Yes, save my progress",
    switchTo: "Italiano",
  },
  panel: {
    label: "Conversation history",
    newConversation: "New conversation",
    recent: "Recent",
    emptyLine1: "No conversations yet.",
    emptyLine2: "Start chatting!",
    untitled: "Untitled",
    deleteLabel: (title: string) => `Delete "${title}"`,
    today: "Today",
    yesterday: "Yesterday",
    daysAgo: (n: number) => `${n} days ago`,
    deleteAll: "Delete all",
    deleteAllConfirm: "Sure?",
  },
};

const STRINGS: Record<Lang, Strings> = { it, en };

const LangContext = createContext<{
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: Strings;
}>({ lang: "it", setLang: () => {}, t: it });

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("it");

  useEffect(() => {
    const saved = storageGet(LANG_KEY);
    if (saved === "it" || saved === "en") setLangState(saved);
  }, []);

  const setLang = (next: Lang) => {
    setLangState(next);
    storageSet(LANG_KEY, next);
  };

  return (
    <LangContext.Provider value={{ lang, setLang, t: STRINGS[lang] }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLang() {
  return useContext(LangContext);
}
