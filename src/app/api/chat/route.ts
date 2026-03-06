import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

type Turn = {
  role: "user" | "assistant";
  content: string;
};

type Body = {
  message?: unknown;
  history?: unknown;
};

const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

const SYSTEM_PROMPT = `
You are a helpful assistant for a personal portfolio chatbot.
Answer clearly and shortly.
If you are unsure, say you are unsure.
`.trim();

function sanitizeHistory(value: unknown): Turn[] {
  if (!Array.isArray(value)) return [];

  return value
    .filter((item): item is Turn => {
      if (!item || typeof item !== "object") return false;
      const r = item as { role?: unknown; content?: unknown };
      return (
        (r.role === "user" || r.role === "assistant") &&
        typeof r.content === "string"
      );
    })
    .map((item) => ({
      role: item.role,
      content: item.content.trim().slice(0, 1000),
    }))
    .filter((item) => item.content.length > 0)
    .slice(-8);
}

function buildPrompt(message: string, history: Turn[]): string {
  const chatHistory = history
    .map((turn) => `${turn.role === "user" ? "User" : "Assistant"}: ${turn.content}`)
    .join("\n");

  return `
${SYSTEM_PROMPT}

Conversation so far:
${chatHistory || "No previous conversation."}

Latest message:
${message}
`.trim();
}

export async function POST(req: Request) {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Missing Gemini API key. Set GEMINI_API_KEY in .env.local." },
      { status: 500 }
    );
  }

  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const message =
    typeof body.message === "string" ? body.message.trim().slice(0, 2000) : "";

  if (!message) {
    return NextResponse.json(
      { error: "Message is required." },
      { status: 400 }
    );
  }

  const history = sanitizeHistory(body.history);

  try {
    const ai = new GoogleGenAI({ apiKey });
    const result = await ai.models.generateContent({
      model: MODEL,
      contents: buildPrompt(message, history),
    });

    const reply = result.text?.trim();
    if (!reply) {
      return NextResponse.json(
        { error: "Gemini returned an empty response." },
        { status: 502 }
      );
    }

    return NextResponse.json({ reply, model: MODEL });
  } catch (error) {
    console.error("Gemini call failed:", error);
    return NextResponse.json(
      { error: "Failed to call Gemini API." },
      { status: 502 }
    );
  }
}
