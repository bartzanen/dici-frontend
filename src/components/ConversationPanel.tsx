"use client";

import { useEffect, useState } from "react";
import { getConversations } from "@/lib/api";
import { Trash2 } from "lucide-react";

type Conversation = {
  id: number;
  title: string;
  created_at: string;
};

type Props = {
  isOpen: boolean;
  onSelect: (id: number) => void;
  onNew: () => void;
  onDelete: (id: number) => void;
  currentId: number | null;
};

export default function ConversationPanel({
  isOpen,
  onSelect,
  onNew,
  onDelete,
  currentId,
}: Props) {
  const [conversations, setConversations] = useState<Conversation[]>([]);

  const fetchConversations = () => {
    getConversations().then(setConversations);
  };

  useEffect(() => {
    if (isOpen) fetchConversations();
  }, [isOpen]);

  return (
    <div
      className="fixed top-0 left-0 h-full z-40 flex flex-col pt-20 pb-6 px-4 gap-2 overflow-y-auto scrollbar-hide"
      style={{
        width: "260px",
        background: "var(--background-surface)",
        borderRight: "0.5px solid var(--border)",
        transform: isOpen ? "translateX(0)" : "translateX(-100%)",
        transition: "transform 0.3s ease",
      }}
    >
      <p className="text-xs px-2 pb-2" style={{ color: "var(--text-muted)" }}>
        Recent conversations
      </p>

      <button
        onClick={onNew}
        className="flex items-center gap-2 text-sm px-3 py-2 rounded-lg w-full"
        style={{
          color: "var(--accent)",
          border: "0.5px solid var(--accent-border)",
          background: "var(--accent-subtle)",
        }}
      >
        + New conversation
      </button>
      {conversations.map((c) => (
        <div key={c.id} className="flex items-center gap-2 group">
          <button
            onClick={() => onSelect(c.id)}
            className="flex-1 text-left text-sm px-3 py-2 rounded-lg truncate"
            style={{
              color:
                currentId === c.id
                  ? "var(--text-primary)"
                  : "var(--text-secondary)",
              background:
                currentId === c.id
                  ? "var(--background-elevated)"
                  : "transparent",
              border:
                currentId === c.id
                  ? "0.5px solid var(--border-subtle)"
                  : "0.5px solid transparent",
            }}
          >
            {c.title}
          </button>
          <button
            onClick={async () => {
              await onDelete(c.id);
              fetchConversations();
            }}
            className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded"
            style={{ color: "var(--text-muted)" }}
          >
            <Trash2 size={13} />
          </button>
        </div>
      ))}
    </div>
  );
}
