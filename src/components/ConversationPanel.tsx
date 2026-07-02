"use client";

import { useEffect, useState } from "react";
import { getConversations } from "@/lib/db";
import { Trash2, Plus, MessageSquare } from "lucide-react";
import { useLang } from "@/lib/i18n";

type Conversation = {
  id: number;
  title: string;
  created_at: string;
};

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (id: number) => void;
  onNew: () => void;
  onDelete: (id: number) => void;
  onDeleteAll: () => Promise<void> | void;
  currentId: number | null;
};



export default function ConversationPanel({
  isOpen,
  onClose,
  onSelect,
  onNew,
  onDelete,
  onDeleteAll,
  currentId,
}: Props) {
  const { t } = useLang();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);

  const formatDate = (iso: string) => {
    const date = new Date(iso);
    if (isNaN(date.getTime())) return "";
    const days = Math.floor((Date.now() - date.getTime()) / 86_400_000);
    if (days <= 0) return t.panel.today;
    if (days === 1) return t.panel.yesterday;
    if (days < 7) return t.panel.daysAgo(days);
    return date.toLocaleDateString(t.locale, { day: "numeric", month: "short" });
  };

  const fetchConversations = () => {
    getConversations()
      .then(setConversations)
      .catch(() => setConversations([]));
  };

  useEffect(() => {
    if (isOpen) fetchConversations();
    else setConfirmDeleteAll(false);
  }, [isOpen]);

  return (
    <>
      <div
        onClick={onClose}
        aria-hidden="true"
        className="fixed inset-0 z-30 bg-black/40"
        style={{
          opacity: isOpen ? 1 : 0,
          pointerEvents: isOpen ? "auto" : "none",
          transition: "opacity 0.3s ease",
        }}
      />

      <aside
        aria-label={t.panel.label}
        className="fixed top-0 left-0 h-full z-40 flex flex-col pt-16 pb-6 px-3 gap-1.5 overflow-y-auto scrollbar-hide"
        style={{
          width: "280px",
          background: "var(--background-surface)",
          borderRight: "0.5px solid var(--border)",
          boxShadow: isOpen ? "8px 0 32px rgba(0, 0, 0, 0.4)" : "none",
          transform: isOpen ? "translateX(0)" : "translateX(-100%)",
          transition: "transform 0.3s ease, box-shadow 0.3s ease",
        }}
      >
        <button
          type="button"
          onClick={onNew}
          className="panel-new flex items-center gap-2 text-sm px-3 py-2.5 rounded-xl w-full cursor-pointer mb-2"
        >
          <Plus size={15} />
          {t.panel.newConversation}
        </button>

        <div className="flex items-center justify-between px-2 pb-1">
          <p
            className="text-[11px] uppercase tracking-wider"
            style={{ color: "var(--text-muted)" }}
          >
            {t.panel.recent}
          </p>
          {conversations.length > 0 && (
            <button
              type="button"
              onClick={async () => {
                if (!confirmDeleteAll) {
                  setConfirmDeleteAll(true);
                  return;
                }
                await onDeleteAll();
                setConfirmDeleteAll(false);
                fetchConversations();
              }}
              className="panel-delete flex items-center gap-1 text-[11px] px-1.5 py-0.5 rounded-md cursor-pointer"
              style={confirmDeleteAll ? { color: "var(--danger)" } : undefined}
            >
              <Trash2 size={11} />
              {confirmDeleteAll ? t.panel.deleteAllConfirm : t.panel.deleteAll}
            </button>
          )}
        </div>

        {conversations.length === 0 && (
          <div
            className="flex flex-col items-center gap-2 px-4 py-10 text-center"
            style={{ color: "var(--text-muted)" }}
          >
            <MessageSquare size={20} strokeWidth={1.5} />
            <p className="text-xs leading-relaxed">
              {t.panel.emptyLine1}
              <br />
              {t.panel.emptyLine2}
            </p>
          </div>
        )}

        {conversations.map((c) => (
          <div key={c.id} className="relative group">
            <button
              type="button"
              onClick={() => onSelect(c.id)}
              className={`panel-item flex flex-col items-start w-full text-left px-3 py-2 pr-9 rounded-xl cursor-pointer ${
                currentId === c.id ? "panel-item-active" : ""
              }`}
            >
              <span className="text-sm truncate w-full">
                {c.title || t.panel.untitled}
              </span>
              <span
                className="text-[11px]"
                style={{ color: "var(--text-muted)" }}
              >
                {formatDate(c.created_at)}
              </span>
            </button>
            <button
              type="button"
              aria-label={t.panel.deleteLabel(c.title)}
              onClick={async () => {
                await onDelete(c.id);
                fetchConversations();
              }}
              className="panel-delete absolute right-1.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg cursor-pointer opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity"
            >
              <Trash2 size={13} />
            </button>
          </div>
        ))}
      </aside>
    </>
  );
}
