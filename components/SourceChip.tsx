import { ExternalLink } from "lucide-react";

/**
 * A pill-style source citation: favicon + domain + truncated title.
 * Links open in a new tab. Uses Google's s2 favicon endpoint for reliable icons.
 */
export function SourceChip({
  url,
  title,
}: {
  url: string;
  title?: string;
}) {
  let domain = "";
  try {
    domain = new URL(url).hostname.replace(/^www\./, "");
  } catch {
    domain = url;
  }
  const favicon = `https://www.google.com/s2/favicons?sz=32&domain=${encodeURIComponent(domain)}`;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="group inline-flex max-w-full items-center gap-1.5 rounded-full border border-[color:var(--color-border)] bg-[color:var(--color-muted)]/40 px-2.5 py-1 text-xs text-[color:var(--color-muted-foreground)] transition-colors hover:border-[color:var(--color-accent)]/40 hover:bg-[color:var(--color-muted)] hover:text-[color:var(--color-foreground)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--color-ring)]"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={favicon}
        alt=""
        width={14}
        height={14}
        className="rounded-sm"
        loading="lazy"
      />
      <span className="truncate font-mono text-[11px]">{domain}</span>
      {title && (
        <>
          <span aria-hidden="true" className="text-[color:var(--color-border)]">·</span>
          <span className="truncate" style={{ maxWidth: "16rem" }}>
            {title}
          </span>
        </>
      )}
      <ExternalLink
        className="h-3 w-3 shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
        aria-hidden="true"
      />
    </a>
  );
}
