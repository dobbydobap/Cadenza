import { Quote } from "lucide-react";

export interface TestimonialCardProps {
  quote: string;
  name: string;
  role: string;
  hue?: number; // 0-360 for the avatar gradient
  className?: string;
}

export function TestimonialCard({
  quote,
  name,
  role,
  hue = 30,
  className = "",
}: TestimonialCardProps) {
  return (
    <article
      className={`flex flex-col gap-5 rounded-3xl bg-white p-6 shadow-soft ${className}`}
    >
      <Quote
        aria-hidden="true"
        className="h-5 w-5 text-[color:var(--color-muted-foreground)]"
      />
      <p className="text-sm leading-relaxed">"{quote}"</p>
      <footer className="mt-auto flex items-center gap-3">
        <span
          aria-hidden="true"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-xs font-semibold text-white"
          style={{
            background: `linear-gradient(135deg, hsl(${hue} 70% 55%), hsl(${(hue + 60) % 360} 70% 50%))`,
          }}
        >
          {name
            .split(/\s+/)
            .map((p) => p[0])
            .filter(Boolean)
            .slice(0, 2)
            .join("")
            .toUpperCase()}
        </span>
        <div>
          <p className="text-sm font-medium leading-tight">{name}</p>
          <p className="text-xs text-[color:var(--color-muted-foreground)]">
            {role}
          </p>
        </div>
      </footer>
    </article>
  );
}
