"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { addDoc, collection, Timestamp } from "firebase/firestore";
import { db, hasFirebaseConfig } from "@/lib/firebase";

type Role = "user" | "assistant";

type Message = {
  id: string;
  role: Role;
  content: string;
};

type ApiPayload = {
  reply?: string;
  model?: string;
  error?: string;
};

const SESSION_KEY = "test_automation_session_id";

function uid() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function getSessionId() {
  if (typeof window === "undefined") return "server-session";

  try {
    const old = localStorage.getItem(SESSION_KEY);
    if (old) return old;
    const created = uid();
    localStorage.setItem(SESSION_KEY, created);
    return created;
  } catch {
    return uid();
  }
}

const welcome: Message = {
  id: "welcome",
  role: "assistant",
  content: "Hi! Ask me anything, then I will save the conversation to Firebase.",
};

export function Chat() {
  const [messages, setMessages] = useState<Message[]>([welcome]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saveNote, setSaveNote] = useState("No data saved yet.");
  const [sessionId, setSessionId] = useState("loading-session");
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setSessionId(getSessionId());
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const history = useMemo(
    () =>
      messages
        .filter((m) => m.id !== "welcome")
        .map((m) => ({ role: m.role, content: m.content }))
        .slice(-8),
    [messages]
  );

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const text = input.trim();
    if (!text || loading) return;

    setError(null);

    const user: Message = { id: uid(), role: "user", content: text };
    setMessages((prev) => [...prev, user]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history }),
      });

      const payload = (await res.json()) as ApiPayload;
      if (!res.ok || !payload.reply) {
        throw new Error(payload.error || "No response from AI");
      }

      const ai: Message = { id: uid(), role: "assistant", content: payload.reply };
      setMessages((prev) => [...prev, ai]);

      if (!hasFirebaseConfig || !db) {
        setSaveNote("AI replied, but Firebase is not configured yet.");
      } else {
        try {
          const activeSession =
            sessionId === "loading-session" ? getSessionId() : sessionId;

          await addDoc(collection(db, "conversation"), {
            sessionId: activeSession,
            userMessage: text,
            aiResponse: payload.reply,
            model: payload.model ?? null,
            source: "gemini",
            createdAt: Timestamp.now(),
          });

          setSaveNote(`Saved to Firebase at ${new Date().toLocaleTimeString()}`);
        } catch (saveError) {
          console.error("Save failed:", saveError);
          setSaveNote("AI replied, but save to Firebase failed.");
        }
      }
    } catch (requestError) {
      const message =
        requestError instanceof Error ? requestError.message : "Request failed";
      setError(message);

      const fallback: Message = {
        id: uid(),
        role: "assistant",
        content: "I could not answer right now. Please try again.",
      };
      setMessages((prev) => [...prev, fallback]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid">
      <aside className="card panel">
        <h3 style={{ marginTop: 0 }}>Automation Flow</h3>
        <p className="small">1. Accept text input</p>
        <p className="small">2. Send to Gemini (server route)</p>
        <p className="small">3. Save user + AI response to Firestore</p>
        <hr style={{ border: 0, borderTop: "1px solid #eaecf0", margin: "0.9rem 0" }} />
        <p className="small">Collection: <span className="mono">conversation</span></p>
        <p className="small">Session ID:</p>
        <p className="mono small" style={{ wordBreak: "break-all" }}>{sessionId}</p>
        <p className="small">{saveNote}</p>
      </aside>

      <section className="card chat-window">
        <div className="chat-head">Chat Automation</div>

        <div className="chat-body">
          {messages.map((m) => (
            <div key={m.id} className={`row ${m.role === "user" ? "user" : "ai"}`}>
              <div className={`bubble ${m.role === "user" ? "user" : "ai"}`}>
                <div className="bubble-label">{m.role === "user" ? "User" : "Gemini"}</div>
                <div>{m.content}</div>
              </div>
            </div>
          ))}

          {loading && <p className="small">Generating response...</p>}
          {error && <p className="small" style={{ color: "#b42318" }}>{error}</p>}
          <div ref={endRef} />
        </div>

        <form className="chat-form" onSubmit={onSubmit}>
          <label htmlFor="message" className="small">Type your message</label>
          <textarea
            id="message"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask something..."
            disabled={loading}
          />
          <button type="submit" disabled={loading || !input.trim()}>
            {loading ? "Sending..." : "Send"}
          </button>
        </form>
      </section>
    </div>
  );
}
