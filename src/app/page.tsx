"use client";

import { useState, useRef, useEffect } from "react";
import {
  Mic,
  ChevronDown,
  PanelLeft,
  ArrowUp,
  Square,
  TriangleAlert,
} from "lucide-react";

import AvatarFace from "@/components/AvatarFace";
import TypingIndicator from "@/components/TypingIndicator";
import ConversationPanel from "@/components/ConversationPanel";
import DailyChallengeModal from "@/components/DailyChallengeModal";
import FlashcardsModal from "@/components/FlashcardsModal";
import ProgressModal from "@/components/ProgressModal";
import SettingsModal from "@/components/SettingsModal";
import WelcomeModal from "@/components/WelcomeModal";
import Navbar from "@/components/Navbar";

import { sendMessage, generateTitle } from "@/lib/api";
import {
  createConversation,
  getConversation,
  deleteConversation,
  saveMessages,
  renameConversation,
  wipeConversations,
  deleteAllConversations,
  type StoredMessage,
} from "@/lib/db";
import {
  getTodayChallenge,
  isChallengeCompletedToday,
  markChallengeCompleted,
} from "@/lib/challenges";
import {
  getDueCount,
  resetFlashcardsCache,
  addCardIfNew,
} from "@/lib/flashcards";
import { incrementMessagesSent } from "@/lib/stats";
import {
  getStorageConsent,
  setStorageConsent,
  clearAppData,
} from "@/lib/storage";
import { LanguageProvider, useLang } from "@/lib/i18n";
import { isSafari } from "@/lib/browser";
import {
  conversationPrompt,
  challengePrompt,
  parseTags,
  stripTags,
} from "@/lib/prompts";

type Message = {
  role: "user" | "ai";
  text: string;
  error?: boolean;
};

const SUGGESTIONS = [
  "Come si dice “hello”?",
  "Correggi questa frase",
  "Parliamo del weekend",
];

function Home() {
  const { t, lang } = useLang();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const [conversationId, setConversationId] = useState<number | null>(null);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [isChallengeOpen, setIsChallengeOpen] = useState(false);
  const [isFlashcardsOpen, setIsFlashcardsOpen] = useState(false);
  const [flashcardsDue, setFlashcardsDue] = useState(0);
  const [isProgressOpen, setIsProgressOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isWelcomeOpen, setIsWelcomeOpen] = useState(false);
  const [storageEnabled, setStorageEnabled] = useState(false);
  const [challengeCompleted, setChallengeCompleted] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [safariWarning, setSafariWarning] = useState(false);

  const isActive = messages.length > 0;
  const challenge = getTodayChallenge();

  const chatContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const userScrolling = useRef(false);
  // whether the current conversation is a challenge run (drives the system prompt)
  const isChallengeConversation = useRef(false);
  const abortRef = useRef<AbortController | null>(null);
  const toastTimer = useRef<number | null>(null);

  const showToast = (message: string) => {
    setToastMessage(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMessage(null), 4000);
  };

  const scrollToBottom = () => {
    const el = chatContainerRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  };

  const handleSend = async (text?: string, fresh = false) => {
    const content = (text ?? input).trim();
    if (!content || isLoading) return;

    incrementMessagesSent();
    setMessages((prev) => [...prev, { role: "user", text: content }]);
    setInput("");
    userScrolling.current = false;
    setIsLoading(true);
    inputRef.current?.focus();

    const history: StoredMessage[] = fresh
      ? []
      : messages.map((msg) => ({
          role: msg.role === "ai" ? ("assistant" as const) : ("user" as const),
          content: msg.text,
        }));

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      setMessages((prev) => [...prev, { role: "ai", text: "" }]);

      const system = isChallengeConversation.current
        ? challengePrompt(challenge, lang)
        : conversationPrompt(lang);

      let aiText = "";
      try {
        await sendMessage(
          content,
          history,
          system,
          (token) => {
            aiText += token;
            // hide the machine-tag block while it streams in
            const visible = stripTags(aiText);
            setMessages((prev) => {
              const updated = [...prev];
              updated[updated.length - 1] = { role: "ai", text: visible };
              return updated;
            });
          },
          controller.signal,
        );
      } catch (err) {
        // user pressed stop: keep whatever arrived, everything else is an error
        if ((err as DOMException)?.name !== "AbortError") throw err;
      }

      const tags = parseTags(aiText);
      const clean = stripTags(aiText);

      // finalize the displayed reply without the tag block
      setMessages((prev) => {
        const updated = [...prev];
        const last = updated[updated.length - 1];
        if (last?.role === "ai" && !last.error) {
          if (clean) updated[updated.length - 1] = { role: "ai", text: clean };
          else updated.pop();
        }
        return updated;
      });

      // words the tutor flagged → flashcard deck
      if (tags.vocab.length > 0) {
        const added = tags.vocab.filter((v) =>
          addCardIfNew({ ...v, source: "conversation" }),
        ).length;
        if (added > 0) {
          setFlashcardsDue(getDueCount());
          showToast(t.home.vocabToast(added));
        }
      }

      // the model judged the challenge attempt as complete
      if (
        tags.challengeComplete &&
        isChallengeConversation.current &&
        !isChallengeCompletedToday()
      ) {
        setChallengeCompleted(true);
        markChallengeCompleted();
        showToast(t.home.challengeToast);
      }

      if (clean) {
        // persist only exchanges with content, so failures never leave
        // empty conversations behind
        let currentConversationId = fresh ? null : conversationId;
        const isNewConversation = !currentConversationId;
        if (!currentConversationId) {
          const conversation = await createConversation(content.slice(0, 40));
          setConversationId(conversation.id);
          currentConversationId = conversation.id;
        }

        await saveMessages(currentConversationId, [
          ...history,
          { role: "user", content },
          { role: "assistant", content: clean },
        ]);

        if (isNewConversation) {
          // best-effort: upgrade the fallback title in the background
          const cid = currentConversationId;
          void generateTitle(content, clean).then((title) => {
            if (title) void renameConversation(cid, title);
          });
        }
      }
    } catch {
      setMessages((prev) => {
        const updated = prev.filter(
          (m, i) => !(i === prev.length - 1 && m.role === "ai" && !m.text),
        );
        return [
          ...updated,
          {
            role: "ai",
            text: t.home.errorMessage,
            error: true,
          },
        ];
      });
    } finally {
      setIsLoading(false);
      abortRef.current = null;
    }
  };

  const handleAcceptChallenge = () => {
    setIsChallengeOpen(false);
    setMessages([]);
    setConversationId(null);
    isChallengeConversation.current = true;
    handleSend(`Iniziamo la sfida di oggi: "${challenge.title}"!`, true);
  };

  const handleSelectConversation = async (id: number) => {
    isChallengeConversation.current = false;
    const conversation = await getConversation(id);
    if (!conversation) return;
    setConversationId(id);
    setMessages(
      conversation.messages.map((m) => ({
        role: m.role === "assistant" ? "ai" : "user",
        text: m.content,
      })),
    );
    setIsPanelOpen(false);
    inputRef.current?.focus();
  };

  const handleNewConversation = () => {
    isChallengeConversation.current = false;
    setMessages([]);
    setConversationId(null);
    setIsPanelOpen(false);
    inputRef.current?.focus();
  };

  const handleScroll = () => {
    const el = chatContainerRef.current;
    if (!el) return;
    const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 30;
    userScrolling.current = !atBottom;
    setShowScrollBtn(!atBottom);
  };

  const handleDeleteConversation = async (id: number) => {
    await deleteConversation(id);
    if (conversationId === id) handleNewConversation();
  };

  const handleDeleteAllConversations = async () => {
    await deleteAllConversations();
    handleNewConversation();
  };

  const handleDeleteEverything = () => {
    wipeConversations();
    clearAppData();
    resetFlashcardsCache();
    handleNewConversation();
    setChallengeCompleted(false);
    setFlashcardsDue(getDueCount());
  };

  useEffect(() => {
    if (!userScrolling.current) scrollToBottom();
  }, [messages]);

  useEffect(() => {
    inputRef.current?.focus();
  }, [isActive]);

  useEffect(() => {
    setSafariWarning(isSafari());
    const consent = getStorageConsent();
    setStorageEnabled(consent === "granted");
    if (consent === null) setIsWelcomeOpen(true);
    setChallengeCompleted(isChallengeCompletedToday());
    setFlashcardsDue(getDueCount());
  }, []);

  const handleStorageChoice = (granted: boolean) => {
    setStorageConsent(granted);
    if (!granted) {
      wipeConversations();
      handleNewConversation();
    }
    setStorageEnabled(granted);
    setIsWelcomeOpen(false);
    // storage availability changes what's persisted — refresh derived state
    setChallengeCompleted(isChallengeCompletedToday());
    setFlashcardsDue(getDueCount());
  };

  const handleCloseFlashcards = () => {
    setIsFlashcardsOpen(false);
    setFlashcardsDue(getDueCount());
  };

  useEffect(() => {
    if (!isPanelOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsPanelOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isPanelOpen]);

  const lastMessage = messages[messages.length - 1];
  const isStreaming =
    isLoading && lastMessage?.role === "ai" && lastMessage.text.length > 0;
  const isThinking = isLoading && !isStreaming;

  const inputBar = (
    <div className="input-shell flex items-center gap-2 w-full">
      <input
        ref={inputRef}
        type="text"
        placeholder={t.home.placeholder}
        aria-label={t.home.messageLabel}
        className="flex-1 bg-transparent outline-none text-sm min-w-0"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && handleSend()}
      />
      {/* Voice conversation (STT/TTS) planned — disabled until implemented */}
      <button
        type="button"
        disabled
        aria-label={t.home.micLabel}
        title={t.home.micLabel}
        className="icon-btn w-8 h-8 rounded-full flex items-center justify-center shrink-0"
      >
        <Mic size={15} />
      </button>
      {isLoading ? (
        <button
          type="button"
          aria-label={t.home.stopLabel}
          title={t.home.stopLabel}
          onClick={() => abortRef.current?.abort()}
          className="send-btn w-8 h-8 rounded-full flex items-center justify-center shrink-0 cursor-pointer"
        >
          <Square size={11} fill="currentColor" />
        </button>
      ) : (
        <button
          type="button"
          aria-label={t.home.sendLabel}
          onClick={() => handleSend()}
          disabled={!input.trim()}
          className="send-btn w-8 h-8 rounded-full flex items-center justify-center shrink-0 cursor-pointer"
        >
          <ArrowUp size={15} />
        </button>
      )}
    </div>
  );

  return (
    <main className="flex flex-col items-center h-dvh overflow-hidden">
      <Navbar
        onChallengeClick={() => setIsChallengeOpen(true)}
        challengeCompleted={challengeCompleted}
        onFlashcardsClick={() => setIsFlashcardsOpen(true)}
        flashcardsDue={flashcardsDue}
        onProgressClick={() => setIsProgressOpen(true)}
        onSettingsClick={() => setIsSettingsOpen(true)}
      />

      {safariWarning && (
        <div
          role="alert"
          className="fixed top-[4.5rem] left-1/2 -translate-x-1/2 z-40 flex items-center gap-2.5 w-[calc(100%-2rem)] max-w-xl px-4 py-2.5 rounded-2xl fade-in"
          style={{
            background: "#2a1518",
            border: "0.5px solid #c96e6e44",
            boxShadow: "0 4px 24px rgba(0, 0, 0, 0.3)",
          }}
        >
          <TriangleAlert
            size={15}
            className="shrink-0"
            style={{ color: "var(--danger)" }}
          />
          <p
            className="text-xs leading-relaxed"
            style={{ color: "var(--text-primary)" }}
          >
            {t.settings.safariWarning}
          </p>
        </div>
      )}

      {toastMessage && (
        <div
          role="status"
          className="toast fixed top-20 left-1/2 -translate-x-1/2 z-60 flex items-center gap-2 text-sm px-5 py-2.5 rounded-full"
        >
          {toastMessage}
        </div>
      )}

      {!isActive ? (
        <div className="flex flex-col flex-1 items-center justify-center w-full max-w-xl px-4 pb-10">
          <div className="w-full h-72 shrink-0">
            <AvatarFace />
          </div>

          <div className="flex flex-col items-center gap-1 pb-8 text-center fade-in">
            <h1 className="text-2xl font-medium tracking-tight">
              {t.home.title}
            </h1>
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
              {t.home.subtitle}
            </p>
          </div>

          <div className="flex flex-col items-center w-full gap-4">
            {inputBar}
            <div className="flex flex-wrap justify-center gap-2 fade-in">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => handleSend(s)}
                  className="chip text-xs px-4 py-2 rounded-full cursor-pointer"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="w-full max-w-xl h-24 mt-14 shrink-0 fade-in">
            <AvatarFace />
          </div>

          <div
            ref={chatContainerRef}
            onScroll={handleScroll}
            className="chat-scroll flex-1 w-full overflow-y-auto scrollbar-hide"
            aria-live="polite"
          >
            <div className="flex flex-col max-w-xl mx-auto gap-4 px-4 pt-4 pb-6">
              {messages.map((msg, i) => {
                if (msg.role === "ai" && !msg.text) return null;
                return msg.role === "user" ? (
                  <div
                    key={i}
                    className="bubble bubble-user text-sm leading-relaxed whitespace-pre-wrap wrap-break-word px-4 py-2.5 rounded-2xl rounded-br-md max-w-[80%] self-end"
                  >
                    {msg.text}
                  </div>
                ) : (
                  <div
                    key={i}
                    className="bubble text-[15px] leading-relaxed whitespace-pre-wrap wrap-break-word self-start w-full px-1"
                    style={
                      msg.error ? { color: "var(--text-secondary)" } : undefined
                    }
                  >
                    {msg.text}
                  </div>
                );
              })}
              {isThinking && <TypingIndicator />}
            </div>
          </div>

          <div className="relative w-full max-w-xl px-4 pb-5 shrink-0">
            <div className="input-fade" aria-hidden="true" />

            {showScrollBtn && (
              <div className="absolute -top-11 left-1/2 -translate-x-1/2 z-10 fade-in">
                <button
                  type="button"
                  aria-label={t.home.scrollLabel}
                  onClick={() => {
                    userScrolling.current = false;
                    scrollToBottom();
                    setShowScrollBtn(false);
                  }}
                  className="icon-btn-surface w-8 h-8 rounded-full flex items-center justify-center cursor-pointer shadow-lg"
                >
                  <ChevronDown size={14} />
                </button>
              </div>
            )}

            {inputBar}
          </div>
        </>
      )}

      <button
        type="button"
        aria-label={isPanelOpen ? t.home.historyClose : t.home.historyOpen}
        onClick={() => setIsPanelOpen((prev) => !prev)}
        className="icon-btn-surface fixed left-4 top-4 w-9 h-9 rounded-full flex items-center justify-center z-50 cursor-pointer"
      >
        <PanelLeft size={16} />
      </button>

      <DailyChallengeModal
        isOpen={isChallengeOpen}
        challenge={challenge}
        completed={challengeCompleted}
        onClose={() => setIsChallengeOpen(false)}
        onAccept={handleAcceptChallenge}
      />

      <FlashcardsModal
        isOpen={isFlashcardsOpen}
        onClose={handleCloseFlashcards}
      />

      <ProgressModal
        isOpen={isProgressOpen}
        onClose={() => setIsProgressOpen(false)}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        storageEnabled={storageEnabled}
        onStorageChange={handleStorageChoice}
        onDeleteAll={handleDeleteEverything}
      />

      <WelcomeModal isOpen={isWelcomeOpen} onChoose={handleStorageChoice} />

      <ConversationPanel
        isOpen={isPanelOpen}
        onClose={() => setIsPanelOpen(false)}
        onSelect={handleSelectConversation}
        onNew={handleNewConversation}
        onDelete={handleDeleteConversation}
        onDeleteAll={handleDeleteAllConversations}
        currentId={conversationId}
      />
    </main>
  );
}

export default function Page() {
  return (
    <LanguageProvider>
      <Home />
    </LanguageProvider>
  );
}
