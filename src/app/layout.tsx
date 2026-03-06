import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Test Automation",
  description: "Small automation challenge: text input -> Gemini -> Firebase",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
