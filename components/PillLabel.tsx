/**
 * Small rounded-pill section label, like ChronoTask's "Solutions" / "Features".
 * Used above each section heading.
 */
export function PillLabel({ children }: { children: React.ReactNode }) {
  return (
    <span
      className="inline-flex items-center rounded-full border border-[color:var(--color-border)] bg-[color:var(--color-card)] px-4 py-1.5 text-xs font-medium text-[color:var(--color-foreground)] shadow-soft"
    >
      {children}
    </span>
  );
}
