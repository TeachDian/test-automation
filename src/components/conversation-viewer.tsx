"use client";

import { useEffect, useMemo, useState } from "react";
import {
  collection,
  onSnapshot,
  orderBy,
  query,
  Timestamp,
} from "firebase/firestore";
import { db, hasFirebaseConfig } from "@/lib/firebase";

type Entry = {
  id: string;
  sessionId: string;
  userMessage: string;
  aiResponse: string;
  model: string | null;
  createdAt: Date | null;
};

type SessionGroup = {
  sessionId: string;
  rows: Entry[];
  lastMs: number;
};

function toDate(value: unknown): Date | null {
  if (value instanceof Timestamp) return value.toDate();
  return null;
}

function formatDate(value: Date | null): string {
  if (!value) return "No timestamp";
  return value.toLocaleString();
}

export function ConversationViewer() {
  const [rows, setRows] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!hasFirebaseConfig || !db) {
      setError("Firebase is not configured. Add values in .env.local.");
      setLoading(false);
      return;
    }

    const q = query(collection(db, "conversation"), orderBy("createdAt", "asc"));

    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const mapped = snapshot.docs.map((doc) => {
          const data = doc.data();

          return {
            id: doc.id,
            sessionId:
              typeof data.sessionId === "string" && data.sessionId.trim()
                ? data.sessionId
                : "unknown-session",
            userMessage:
              typeof data.userMessage === "string"
                ? data.userMessage
                : "No user message",
            aiResponse:
              typeof data.aiResponse === "string"
                ? data.aiResponse
                : "No AI response",
            model: typeof data.model === "string" ? data.model : null,
            createdAt: toDate(data.createdAt),
          } satisfies Entry;
        });

        setRows(mapped);
        setError(null);
        setLoading(false);
      },
      (err) => {
        console.error("Conversation read failed:", err);
        setError("Could not read conversation data from Firebase.");
        setLoading(false);
      }
    );

    return () => unsub();
  }, []);

  const sessions = useMemo<SessionGroup[]>(() => {
    const map = new Map<string, SessionGroup>();

    for (const row of rows) {
      const key = row.sessionId;
      const ms = row.createdAt?.getTime() ?? 0;
      const existing = map.get(key);

      if (existing) {
        existing.rows.push(row);
        if (ms > existing.lastMs) existing.lastMs = ms;
      } else {
        map.set(key, {
          sessionId: key,
          rows: [row],
          lastMs: ms,
        });
      }
    }

    return [...map.values()].sort((a, b) => b.lastMs - a.lastMs);
  }, [rows]);

  return (
    <div className="grid">
      <aside className="card panel">
        <h3 style={{ marginTop: 0 }}>Saved Data</h3>
        <p className="small">Total entries: {rows.length}</p>
        <p className="small">Total sessions: {sessions.length}</p>
        <p className="small">Collection: <span className="mono">conversation</span></p>
      </aside>

      <section className="card panel">
        {loading && <p className="small">Loading data...</p>}
        {error && <p className="small" style={{ color: "#b42318" }}>{error}</p>}
        {!loading && !error && sessions.length === 0 && (
          <p className="small">No data yet. Send a message first on the chat page.</p>
        )}

        <div className="sessions">
          {sessions.map((session) => (
            <article key={session.sessionId} className="session">
              <header className="session-head">
                <div className="small" style={{ textTransform: "uppercase", letterSpacing: "0.12em" }}>
                  Session
                </div>
                <div className="mono small" style={{ wordBreak: "break-all" }}>{session.sessionId}</div>
              </header>

              {session.rows.map((entry) => (
                <div key={entry.id} style={{ marginBottom: "0.75rem" }}>
                  <div className="row user">
                    <div className="bubble user">
                      <div className="bubble-label">User</div>
                      <div>{entry.userMessage}</div>
                    </div>
                  </div>
                  <div className="row ai" style={{ marginTop: "0.45rem" }}>
                    <div className="bubble ai">
                      <div className="bubble-label">Gemini</div>
                      <div>{entry.aiResponse}</div>
                    </div>
                  </div>
                  <div className="timestamp">
                    {formatDate(entry.createdAt)}{entry.model ? ` | ${entry.model}` : ""}
                  </div>
                </div>
              ))}
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
