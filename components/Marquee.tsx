"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";

/**
 * Infinite horizontal marquee. Children render twice for a seamless loop.
 * Direction "left" scrolls right→left, "right" scrolls left→right.
 */
export function Marquee({
  children,
  speed = 40, // seconds per loop
  direction = "left",
  pauseOnHover = true,
  className = "",
}: {
  children: ReactNode;
  speed?: number;
  direction?: "left" | "right";
  pauseOnHover?: boolean;
  className?: string;
}) {
  const dir = direction === "left" ? "-50%" : "50%";

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{
        maskImage:
          "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
        WebkitMaskImage:
          "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
      }}
    >
      <motion.div
        className={`flex shrink-0 gap-12 whitespace-nowrap ${
          pauseOnHover ? "hover:[animation-play-state:paused]" : ""
        }`}
        animate={{ x: ["0%", dir] }}
        transition={{
          duration: speed,
          ease: "linear",
          repeat: Infinity,
        }}
      >
        <div className="flex shrink-0 items-center gap-12">{children}</div>
        <div className="flex shrink-0 items-center gap-12" aria-hidden="true">
          {children}
        </div>
      </motion.div>
    </div>
  );
}
