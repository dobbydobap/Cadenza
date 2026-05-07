/**
 * Aurora-gradient background. Pure CSS, no JS animation.
 * Drop behind any hero / page section. Sits absolutely; parent must be relative.
 */
export function AuroraBackground({
  withGrid = true,
  className = "",
}: {
  withGrid?: boolean;
  className?: string;
}) {
  return (
    <div className={`aurora-bg ${className}`} aria-hidden="true">
      {withGrid && <div className="absolute inset-0 grid-pattern opacity-60" />}
      <div className="aurora-blob b1" />
      <div className="aurora-blob b2" />
      <div className="aurora-blob b3" />
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, transparent 0%, hsl(240 12% 4% / 0.4) 60%, hsl(240 12% 4%) 100%)",
        }}
      />
    </div>
  );
}
