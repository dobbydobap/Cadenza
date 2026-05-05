"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Command } from "cmdk";
import { Search, Calendar, Inbox, Mail, Headphones } from "lucide-react";
import { cn } from "@/lib/utils";

export function CommandBar() {
  const router = useRouter();
  const params = useSearchParams();
  const demoQ = params.get("demo") === "1" ? "?demo=1" : "";
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function go(href: string) {
    setOpen(false);
    setValue("");
    router.push(href + demoQ);
  }

  const trimmed = value.trim();
  const matches = trimmed.match(/^research\s+(.+)$/i);
  const researchQuery = matches?.[1];

  function runResearch() {
    if (!researchQuery) return;
    setOpen(false);
    setValue("");
    const url = `/research${demoQ}${
      demoQ ? "&" : "?"
    }q=${encodeURIComponent(researchQuery)}`;
    router.push(url);
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="hidden items-center gap-2 rounded-md border border-[color:var(--color-border)] bg-[color:var(--color-muted)]/40 px-3 py-1.5 text-xs text-[color:var(--color-muted-foreground)] hover:bg-[color:var(--color-muted)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--color-ring)] sm:flex"
        aria-label="Open command bar (Ctrl/Cmd K)"
      >
        <Search className="h-3 w-3" aria-hidden="true" />
        Search…
        <kbd className="ml-2 rounded bg-[color:var(--color-background)] px-1.5 py-0.5 font-mono text-[10px]">
          ⌘K
        </kbd>
      </button>
    );
  }

  return (
    <div
      role="dialog"
      aria-label="Command palette"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 px-4 py-24"
      onClick={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
    >
      <Command
        className="w-full max-w-md overflow-hidden rounded-lg border border-[color:var(--color-border)] bg-[color:var(--color-card)] shadow-lg"
        label="Command bar"
      >
        <div className="flex items-center border-b border-[color:var(--color-border)] px-3">
          <Search className="h-4 w-4 text-[color:var(--color-muted-foreground)]" aria-hidden="true" />
          <Command.Input
            value={value}
            onValueChange={setValue}
            placeholder='Try "research acme.com" or "go to inbox"…'
            className="h-12 w-full bg-transparent px-3 text-sm focus:outline-none"
            autoFocus
          />
        </div>
        <Command.List className="max-h-80 overflow-auto p-2">
          <Command.Empty className="px-3 py-6 text-center text-sm text-[color:var(--color-muted-foreground)]">
            No results.
          </Command.Empty>

          {researchQuery && (
            <Command.Group heading="Research">
              <Command.Item
                onSelect={runResearch}
                className={cmdItemCx}
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                Research "{researchQuery}"
              </Command.Item>
            </Command.Group>
          )}

          <Command.Group heading="Navigate">
            <Command.Item
              onSelect={() => go("/dashboard")}
              className={cmdItemCx}
            >
              <Calendar className="h-4 w-4" aria-hidden="true" />
              Dashboard
            </Command.Item>
            <Command.Item onSelect={() => go("/inbox")} className={cmdItemCx}>
              <Inbox className="h-4 w-4" aria-hidden="true" />
              Inbox
            </Command.Item>
            <Command.Item
              onSelect={() => go("/research")}
              className={cmdItemCx}
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              Research
            </Command.Item>
          </Command.Group>

          <Command.Group heading="Actions">
            <Command.Item
              onSelect={() => {
                setValue("research ");
              }}
              className={cmdItemCx}
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              Start: research a prospect…
            </Command.Item>
            <Command.Item
              onSelect={() => go("/dashboard")}
              className={cmdItemCx}
            >
              <Headphones className="h-4 w-4" aria-hidden="true" />
              Listen to today's first brief
            </Command.Item>
          </Command.Group>
        </Command.List>
      </Command>
    </div>
  );
}

const cmdItemCx = cn(
  "flex cursor-pointer select-none items-center gap-3 rounded-md px-3 py-2 text-sm",
  "data-[selected=true]:bg-[color:var(--color-muted)] aria-selected:bg-[color:var(--color-muted)]",
);
