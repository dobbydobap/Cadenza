"use client";

import { motion } from "motion/react";

/**
 * Concentric orbiting rings — pure SVG decoration, like wgb.agency's signature.
 * Sits behind a hero element. Three rings rotate at different speeds in
 * opposing directions to feel orbital, not spinning.
 */
export function OrbitDeco({
  size = 720,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <div
      className={`pointer-events-none absolute ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {/* Ring 1 — slowest, outer */}
      <motion.svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 200 200"
        animate={{ rotate: 360 }}
        transition={{ duration: 80, ease: "linear", repeat: Infinity }}
      >
        <circle
          cx="100"
          cy="100"
          r="98"
          fill="none"
          stroke="hsl(263 80% 70% / 0.18)"
          strokeWidth="0.4"
          strokeDasharray="0.5 1.5"
        />
        <circle cx="100" cy="2" r="1.5" fill="hsl(263 80% 75%)">
          <animate
            attributeName="opacity"
            values="0.4;1;0.4"
            dur="3s"
            repeatCount="indefinite"
          />
        </circle>
      </motion.svg>

      {/* Ring 2 — middle, opposite direction */}
      <motion.svg
        className="absolute inset-[10%] h-[80%] w-[80%]"
        viewBox="0 0 200 200"
        animate={{ rotate: -360 }}
        transition={{ duration: 55, ease: "linear", repeat: Infinity }}
      >
        <circle
          cx="100"
          cy="100"
          r="98"
          fill="none"
          stroke="hsl(190 90% 60% / 0.22)"
          strokeWidth="0.5"
          strokeDasharray="1 2"
        />
        <circle cx="100" cy="2" r="2" fill="hsl(190 90% 60%)">
          <animate
            attributeName="opacity"
            values="0.5;1;0.5"
            dur="2.4s"
            repeatCount="indefinite"
          />
        </circle>
      </motion.svg>

      {/* Ring 3 — innermost, fastest */}
      <motion.svg
        className="absolute inset-[22%] h-[56%] w-[56%]"
        viewBox="0 0 200 200"
        animate={{ rotate: 360 }}
        transition={{ duration: 32, ease: "linear", repeat: Infinity }}
      >
        <circle
          cx="100"
          cy="100"
          r="98"
          fill="none"
          stroke="hsl(290 80% 70% / 0.25)"
          strokeWidth="0.6"
        />
      </motion.svg>
    </div>
  );
}
