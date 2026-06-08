"use client";

import { useState, useRef, useEffect } from "react";
import { Mic, ChevronDown, PanelLeft } from "lucide-react";

import AvatarFace from "@/components/AvatarFace";
import TypingIndicator from "@/components/TypingIndicator";
import ConversationPanel from "@/components/ConversationPanel";

import {
  sendMessage,
  createConversation,
  getConversation,
  deleteConversation,
} from "@/lib/api";

type Message = {
  role: "user" | "ai";
  text: string;
};

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const [conversationId, setConversationId] = useState<number | null>(null);
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  const isActive = messages.length > 0;

  const chatContainerRef = useRef<HTMLDivElement>(null);
  const userScrolling = useRef(false);

  const scrollToBottom = () => {
    const el = chatContainerRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    let currentConversationId = conversationId;
    if (!currentConversationId) {
      const conversation = await createConversation(input.slice(0, 40));
      setConversationId(conversation.id);
      currentConversationId = conversation.id;
    }

    setMessages((prev) => [...prev, { role: "user", text: input }]);
    setInput("");
    userScrolling.current = false;
    setIsLoading(true);

    setMessages((prev) => [...prev, { role: "ai", text: "" }]);

    const history = messages.map((msg) => ({
      role: msg.role === "ai" ? "assistant" : "user",
      content: msg.text,
    }));

    await sendMessage(input, currentConversationId, history, (token) => {
      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          role: "ai",
          text: updated[updated.length - 1].text + token,
        };
        return updated;
      });
    });

    setIsLoading(false);
  };

  const handleSelectConversation = async (id: number) => {
    const conversation = await getConversation(id);
    setConversationId(id);
    setMessages(
      conversation.messages.map((m) => ({
        role: m.role === "assistant" ? "ai" : "user",
        text: m.content,
      })),
    );
    setIsPanelOpen(false);
  };

  const handleNewConversation = () => {
    setMessages([]);
    setConversationId(null);
    setIsPanelOpen(false);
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

  useEffect(() => {
    if (!userScrolling.current) scrollToBottom();
  }, [messages]);

  return (
    <main
      className={`flex flex-col flex-1 items-center min-h-screen ${isActive ? "justify-start pt-20" : "justify-center pb-10"}`}
    >
      <AvatarFace />

      <div className="relative flex flex-col items-center w-full max-w-xl gap-4">
        <div
          className="flex items-center w-full"
          style={{
            background: "var(--background-surface)",
            border: "0.5px solid var(--border)",
            borderRadius: "9999px",
            padding: "12px 20px",
          }}
        >
          <input
            type="text"
            placeholder="Di' qualcosa..."
            className="flex-1 bg-transparent outline-none text-sm"
            style={{ color: "var(--text-primary)" }}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
          />
          <button style={{ color: "var(--text-muted)" }}>
            <Mic size={16} />
          </button>
        </div>

        {isActive && (
          <div className="relative w-full">
            <div
              ref={chatContainerRef}
              onScroll={handleScroll}
              className="flex flex-col w-full gap-3 overflow-y-auto max-h-130 scrollbar-hide"
            >
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`text-base px-4 py-2 rounded-2xl max-w-xs ${msg.role === "user" ? "self-end" : "self-start"}`}
                  style={{
                    background:
                      msg.role === "user"
                        ? "var(--accent-subtle)"
                        : "var(--background-surface)",
                    border: `0.5px solid ${msg.role === "user" ? "var(--accent-border)" : "var(--border)"}`,
                    color: "var(--text-primary)",
                  }}
                >
                  {msg.text}
                </div>
              ))}
              {isLoading && <TypingIndicator />}
            </div>

            {showScrollBtn && (
              <div className="absolute bottom-2 left-1/2 -translate-x-1/2">
                <button
                  onClick={() => {
                    userScrolling.current = false;
                    scrollToBottom();
                    setShowScrollBtn(false);
                  }}
                  className="w-7 h-7 rounded-full flex items-center justify-center"
                  style={{
                    background: "var(--background-surface)",
                    border: "0.5px solid var(--border-subtle)",
                    color: "var(--text-muted)",
                  }}
                >
                  <ChevronDown size={14} />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
      <button
        onClick={() => setIsPanelOpen((prev) => !prev)}
        className="fixed left-4 top-3 w-9 h-9 rounded-full flex items-center justify-center z-50"
        style={{
          background: "var(--background-surface)",
          border: "0.5px solid var(--border-subtle)",
          color: "var(--text-muted)",
        }}
      >
        <PanelLeft size={16} />
      </button>

      <ConversationPanel
        isOpen={isPanelOpen}
        onSelect={handleSelectConversation}
        onNew={handleNewConversation}
        onDelete={handleDeleteConversation}
        currentId={conversationId}
      />
    </main>
  );
}
