import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk, Caveat } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  variable: "--font-caveat",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Cadenza — AI Sales Copilot",
    template: "%s · Cadenza",
  },
  description:
    "Cadenza turns Google Calendar into a sales coach. Auto-generated meeting briefs, intelligent reply drafts, and follow-up cadence planning — powered by Gemini.",
  keywords: [
    "sales automation",
    "ai sales",
    "gemini",
    "google calendar",
    "gmail",
    "sales copilot",
    "agentic ai",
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
  themeColor: "#faf6ed",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${spaceGrotesk.variable} ${caveat.variable}`}
    >
      <body className="min-h-screen antialiased" suppressHydrationWarning>
        <a href="#main" className="skip-link">
          Skip to main content
        </a>
        <main id="main">{children}</main>
      </body>
    </html>
  );
}
