import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Cadenza — AI Sales Copilot",
    template: "%s · Cadenza",
  },
  description:
    "Cadenza turns your Google Calendar into a sales coach. Auto-generated meeting briefs, intelligent reply drafts, and follow-up cadence planning — powered by Gemini.",
  keywords: [
    "sales automation",
    "ai sales",
    "gemini",
    "google calendar",
    "gmail",
    "sales copilot",
  ],
  authors: [{ name: "Cadenza" }],
  openGraph: {
    title: "Cadenza — AI Sales Copilot",
    description:
      "The sales copilot that lives in your Google Calendar and Gmail. 9 Google services, one agentic loop.",
    type: "website",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <a href="#main" className="skip-link">
          Skip to main content
        </a>
        <main id="main">{children}</main>
      </body>
    </html>
  );
}
