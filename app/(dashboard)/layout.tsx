import Link from "next/link";
import { Suspense } from "react";
import { LogOut } from "lucide-react";
import { auth, signOut } from "@/auth";
import { DashboardNav, DemoModeIndicator } from "@/components/DashboardNav";
import { CommandBar } from "@/components/CommandBar";
import { LiveAgentTicker } from "@/components/LiveAgentTicker";
import { CadenzaLogo } from "@/components/CadenzaLogo";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth().catch(() => null);
  const userLabel = session?.user?.email ?? "Demo Mode";

  return (
    <div className="relative flex min-h-screen flex-col">
      <header
        role="banner"
        className="sticky top-3 z-30 mx-auto mt-3 flex w-[calc(100%-1.5rem)] max-w-7xl items-center justify-between rounded-2xl border border-[color:var(--color-border)] bg-[color:var(--color-card)]/85 px-5 py-3 shadow-soft backdrop-blur"
      >
        <div className="flex items-center gap-8">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 text-sm font-semibold tracking-tight"
          >
            <CadenzaLogo size={32} />
            Cadenza
          </Link>
          <Suspense fallback={null}>
            <DashboardNav />
          </Suspense>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <Suspense fallback={null}>
            <span className="hidden xl:inline-flex">
              <LiveAgentTicker />
            </span>
          </Suspense>
          <Suspense fallback={null}>
            <CommandBar />
          </Suspense>
          <span
            className="hidden text-xs text-[color:var(--color-muted-foreground)] sm:inline"
            aria-live="polite"
          >
            {userLabel}
          </span>
          {session?.user ? (
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/" });
              }}
            >
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[color:var(--color-muted-foreground)] transition-colors hover:bg-[color:var(--color-muted)] hover:text-[color:var(--color-foreground)]"
                aria-label="Sign out"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Sign out
              </button>
            </form>
          ) : (
            <Suspense fallback={null}>
              <DemoModeIndicator />
            </Suspense>
          )}
        </div>
      </header>

      <div className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-6 py-8">
        {children}
      </div>

      <footer className="border-t border-[color:var(--color-border)] py-4">
        <div className="mx-auto max-w-7xl px-6 text-center text-xs text-[color:var(--color-muted-foreground)]">
          Cadenza · 9 Google services · Built for the Antigravity Hackathon
        </div>
      </footer>
    </div>
  );
}
