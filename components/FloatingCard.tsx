"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

/**
 * Skeuomorphic floating card with subtle tilt + drift animation.
 * The tilt + drift duration are CSS variables so each card can have its own rhythm.
 */
export function FloatingCard({
  children,
  tilt = 0,
  driftDelay = 0,
  driftDuration = 6,
  className = "",
  initialY = 30,
  initialDelay = 0,
}: {
  children: ReactNode;
  /** Degrees, e.g. -6 for a slight left tilt. */
  tilt?: number;
  /** Stagger when entering. */
  driftDelay?: number;
  driftDuration?: number;
  className?: string;
  initialY?: number;
  initialDelay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: initialY, rotate: tilt }}
      animate={{ opacity: 1, y: 0, rotate: tilt }}
      transition={{
        duration: 0.7,
        delay: initialDelay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={`float-drift ${className}`}
      style={
        {
          "--tilt": `${tilt}deg`,
          "--drift-duration": `${driftDuration}s`,
          "--drift-delay": `${driftDelay}s`,
        } as React.CSSProperties
      }
    >
      {children}
    </motion.div>
  );
}
