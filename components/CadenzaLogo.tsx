import { Sparkles } from "lucide-react";

/**
 * Brand logo: Sparkles icon inside a blue→violet gradient rounded square,
 * with an inner highlight and a soft drop shadow. App-icon style.
 */
export function CadenzaLogo({
  size = 40,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  const radius = Math.round(size * 0.24);
  const iconSize = Math.round(size * 0.5);
  return (
    <span
      aria-hidden="true"
      className={className}
      style={{
        display: "inline-grid",
        placeItems: "center",
        width: size,
        height: size,
        borderRadius: radius,
        background:
          "linear-gradient(135deg, hsl(218 92% 62%) 0%, hsl(248 82% 62%) 50%, hsl(268 78% 62%) 100%)",
        boxShadow:
          "inset 0 1px 0 hsl(0 0% 100% / 0.35), inset 0 -1px 0 hsl(248 60% 30% / 0.2), 0 1px 1px hsl(248 40% 30% / 0.08), 0 6px 14px hsl(248 60% 40% / 0.22)",
      }}
    >
      <Sparkles
        style={{
          width: iconSize,
          height: iconSize,
          color: "white",
          filter: "drop-shadow(0 1px 1px hsl(248 80% 30% / 0.35))",
        }}
        strokeWidth={2.2}
        aria-hidden="true"
      />
    </span>
  );
}
