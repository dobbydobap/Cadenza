import Link from "next/link";
import { Suspense } from "react";
import { LogOut } from "lucide-react";
import { auth, signOut } from "@/auth";
import { DashboardNav, DemoModeIndicator } from "@/components/DashboardNav";
import { CommandBar } from "@/components/CommandBar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth().catch(() => null);
  const userLabel = session?.user?.email ?? "Demo Mode";

  return (
    <div className="flex min-h-screen flex-col">
      <header
        role="banner"
        className="sticky top-0 z-30 border-b border-[color:var(--color-border)] bg-[color:var(--color-background)]/90 backdrop-blur"
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
          <div className="flex items-center gap-8">
            <Link href="/dashboard" className="text-base font-semibold tracking-tight">
              Cadenza
            </Link>
            <Suspense fallback={null}>
              <DashboardNav />
            </Suspense>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <Suspense fallback={null}>
              <CommandBar />
            </Suspense>
            <span
              className="hidden text-[color:var(--color-muted-foreground)] sm:inline"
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
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[color:var(--color-muted-foreground)] hover:bg-[color:var(--color-muted)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--color-ring)]"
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
        </div>
      </header>

      <div className="mx-auto w-full max-w-6xl flex-1 px-6 py-8">{children}</div>

      <footer className="border-t border-[color:var(--color-border)] py-4">
        <div className="mx-auto max-w-6xl px-6 text-center text-xs text-[color:var(--color-muted-foreground)]">
          Cadenza · 9 Google services · Built for the Antigravity Hackathon
        </div>
      </footer>
    </div>
  );
}
