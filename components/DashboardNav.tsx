"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Calendar, Inbox, Search } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: Calendar },
  { href: "/inbox", label: "Inbox", icon: Inbox },
  { href: "/research", label: "Research", icon: Search },
];

export function DashboardNav() {
  const pathname = usePathname();
  const params = useSearchParams();
  const demoQ = params.get("demo") === "1" ? "?demo=1" : "";

  return (
    <nav aria-label="Primary" className="flex items-center gap-1 text-sm">
      {NAV.map((item) => {
        const Icon = item.icon;
        const active =
          pathname === item.href || pathname.startsWith(item.href + "/");
        return (
          <Link
            key={item.href}
            href={item.href + demoQ}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 transition-colors hover:bg-[color:var(--color-muted)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--color-ring)]",
              active && "bg-[color:var(--color-muted)] font-medium",
            )}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function DemoModeIndicator() {
  const params = useSearchParams();
  const isDemo = params.get("demo") === "1";
  if (!isDemo) return null;
  return (
    <Link
      href="/"
      className="rounded-md border border-[color:var(--color-border)] px-3 py-1 text-xs hover:bg-[color:var(--color-muted)]"
    >
      Exit demo
    </Link>
  );
}
