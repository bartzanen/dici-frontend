/**
 * Conversation store, backed by IndexedDB.
 *
 * Respects the storage consent from `storage.ts`: without consent (or where
 * IndexedDB is unavailable) conversations live in an in-memory map, so chat
 * still works for the session but nothing survives a reload.
 */

import { storageAllowed } from "./storage";

export type StoredMessage = {
  role: "user" | "assistant";
  content: string;
};

export type Conversation = {
  id: number;
  title: string;
  created_at: string;
  messages: StoredMessage[];
};

export type ConversationSummary = Pick<
  Conversation,
  "id" | "title" | "created_at"
>;

const DB_NAME = "dici-db";
const STORE = "conversations";

/* ---- in-memory fallback (no consent / no IndexedDB) ---- */

const memory = new Map<number, Conversation>();
let memoryNextId = 1;

function inMemoryMode(): boolean {
  return !storageAllowed() || typeof indexedDB === "undefined";
}

/* ---- IndexedDB plumbing ---- */

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE)) {
          db.createObjectStore(STORE, { keyPath: "id", autoIncrement: true });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
  return dbPromise;
}

async function withStore<T>(
  mode: IDBTransactionMode,
  run: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const request = run(db.transaction(STORE, mode).objectStore(STORE));
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/* ---- public API (mirrors the old backend endpoints) ---- */

export async function createConversation(
  title: string,
): Promise<{ id: number; title: string }> {
  const conversation = {
    title,
    created_at: new Date().toISOString(),
    messages: [] as StoredMessage[],
  };

  if (inMemoryMode()) {
    const id = memoryNextId++;
    memory.set(id, { id, ...conversation });
    return { id, title };
  }

  const key = await withStore("readwrite", (store) =>
    store.add(conversation),
  );
  return { id: key as number, title };
}

export async function getConversations(): Promise<ConversationSummary[]> {
  const all = inMemoryMode()
    ? [...memory.values()]
    : await withStore<Conversation[]>("readonly", (store) => store.getAll());

  // prune empty conversations left behind by failed sends (pre-fix data)
  const husks = all.filter((c) => c.messages.length === 0);
  husks.forEach((c) => void deleteConversation(c.id));

  return all
    .filter((c) => c.messages.length > 0)
    .map(({ id, title, created_at }) => ({ id, title, created_at }))
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export async function getConversation(
  id: number,
): Promise<Conversation | undefined> {
  if (inMemoryMode()) return memory.get(id);
  return withStore<Conversation | undefined>("readonly", (store) =>
    store.get(id),
  );
}

/** Replace the message list of a conversation (called after each completed exchange). */
export async function saveMessages(
  id: number,
  messages: StoredMessage[],
): Promise<void> {
  const conversation = await getConversation(id);
  if (!conversation) return;
  const updated = { ...conversation, messages };

  if (inMemoryMode()) {
    memory.set(id, updated);
    return;
  }
  await withStore("readwrite", (store) => store.put(updated));
}

export async function deleteConversation(id: number): Promise<void> {
  if (inMemoryMode()) {
    memory.delete(id);
    return;
  }
  await withStore("readwrite", (store) => store.delete(id));
}

export async function renameConversation(
  id: number,
  title: string,
): Promise<void> {
  const conversation = await getConversation(id);
  if (!conversation) return;
  const updated = { ...conversation, title };

  if (inMemoryMode()) {
    memory.set(id, updated);
    return;
  }
  await withStore("readwrite", (store) => store.put(updated));
}

/** Delete every conversation but keep the database itself. */
export async function deleteAllConversations(): Promise<void> {
  memory.clear();
  memoryNextId = 1;
  if (inMemoryMode()) return;
  await withStore("readwrite", (store) => store.clear());
}

/** Wipe everything — used when the user revokes storage consent. */
export function wipeConversations(): void {
  memory.clear();
  memoryNextId = 1;
  if (typeof indexedDB === "undefined") return;
  const close = dbPromise;
  dbPromise = null;
  if (close) {
    close.then((db) => db.close()).catch(() => {});
  }
  try {
    indexedDB.deleteDatabase(DB_NAME);
  } catch {
    // deletion failing is non-fatal; data becomes unreachable anyway
  }
}
