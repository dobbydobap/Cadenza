import Link from "next/link";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-[color:var(--color-border)]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link
            href="/"
            className="text-lg font-semibold tracking-tight"
            aria-label="Cadenza home"
          >
            Cadenza
          </Link>
          <nav aria-label="Primary" className="flex items-center gap-4 text-sm">
            <Link
              href="/api/auth/signin"
              className="rounded-md bg-[color:var(--color-primary)] px-4 py-2 font-medium text-[color:var(--color-primary-foreground)] transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--color-ring)]"
            >
              Sign in with Google
            </Link>
          </nav>
        </div>
      </header>

      <section className="mx-auto flex max-w-4xl flex-1 flex-col items-center justify-center px-6 py-24 text-center">
        <p className="mb-4 text-sm font-medium uppercase tracking-widest text-[color:var(--color-muted-foreground)]">
          AI Sales Copilot
        </p>
        <h1 className="mb-6 text-balance text-5xl font-bold tracking-tight sm:text-6xl">
          Your Google Calendar prepares you for every sales meeting.
        </h1>
        <p className="mx-auto mb-10 max-w-2xl text-pretty text-lg text-[color:var(--color-muted-foreground)]">
          Cadenza researches every prospect, briefs you 30 minutes before each
          meeting, and tells you exactly how to follow up — using nine Google
          services in one agentic loop.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/api/auth/signin"
            className="rounded-md bg-[color:var(--color-primary)] px-6 py-3 text-sm font-medium text-[color:var(--color-primary-foreground)] transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--color-ring)]"
          >
            Get started with Google
          </Link>
          <Link
            href="/dashboard?demo=1"
            className="rounded-md border border-[color:var(--color-border)] px-6 py-3 text-sm font-medium transition hover:bg-[color:var(--color-muted)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--color-ring)]"
          >
            Try Demo Mode →
          </Link>
        </div>
      </section>

      <footer className="border-t border-[color:var(--color-border)] py-6">
        <div className="mx-auto max-w-6xl px-6 text-center text-xs text-[color:var(--color-muted-foreground)]">
          <span>
            Built for the Google Antigravity Hackathon · 9 Google services · 1
            agentic loop
          </span>
        </div>
      </footer>
    </div>
  );
}
