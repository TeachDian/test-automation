import Link from "next/link";
import { ConversationViewer } from "@/components/conversation-viewer";

export default function DataPage() {
  return (
    <main className="page">
      <h1 className="title">Conversation Data</h1>
      <p className="subtitle">
        This page shows all saved conversation entries in chat format.
      </p>

      <nav className="nav">
        <Link href="/">Chat</Link>
        <Link href="/data">View Saved Data</Link>
      </nav>

      <ConversationViewer />
    </main>
  );
}
