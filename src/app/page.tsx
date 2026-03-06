import Link from "next/link";
import { Chat } from "@/components/chat";

export default function HomePage() {
  return (
    <main className="page">
      <h1 className="title">Test Automation</h1>
      <p className="subtitle">
        This app accepts text input, sends it to Gemini, and saves the result to
        Firebase Firestore.
      </p>

      <nav className="nav">
        <Link href="/">Chat</Link>
        <Link href="/data">View Saved Data</Link>
      </nav>

      <Chat />
    </main>
  );
}
