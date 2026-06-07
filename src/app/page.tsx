"use client";

import AvatarFace from "@/components/AvatarFace";
import { Mic } from "lucide-react";
import { useState } from "react";

type Message = {
  role: "user" | "ai";
  text: string;
};

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const isActive = messages.length > 0;

  const [input, setInput] = useState("");

  const handleSend = () => {
    if (!input.trim()) return;
    setMessages((prev) => [...prev, { role: "user", text: input }]);
    setInput("");
  };

  return (
    <main
      className={`flex flex-col flex-1 items-center min-h-screen ${isActive ? "justify-start pt-20" : "justify-center pb-10"}`}
    >
      <AvatarFace isActive={isActive} />

      <div className="flex flex-col items-center w-full max-w-md gap-4">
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
          <div className="flex flex-col w-full gap-3 overflow-y-auto max-h-110">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`text-sm px-4 py-2 rounded-2xl max-w-xs ${msg.role === "user" ? "self-end" : "self-start"}`}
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
          </div>
        )}
      </div>
    </main>
  );
}
