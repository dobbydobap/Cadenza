"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

/**
 * Splits a headline into words and animates each one with a stagger.
 * Words can be wrapped in <span> via the `highlight` prop to apply gradient styling
 * to specific words.
 */
export function WordReveal({
  text,
  className = "",
  delay = 0,
  stagger = 0.08,
  highlightWords = [],
  highlightClassName = "text-gradient",
}: {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
  highlightWords?: string[];
  highlightClassName?: string;
}) {
  const words = text.split(/\s+/);
  const highlightSet = new Set(highlightWords.map((w) => w.toLowerCase()));

  return (
    <motion.span
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
            delayChildren: delay,
          },
        },
      }}
      className={`inline-block ${className}`}
    >
      {words.map((word, i) => {
        const cleanWord = word.replace(/[^a-zA-Z]/g, "").toLowerCase();
        const highlighted = highlightSet.has(cleanWord);
        return (
          <span key={i} className="inline-block overflow-hidden align-baseline">
            <Word>
              <span className={highlighted ? highlightClassName : ""}>
                {word}
              </span>
              {i < words.length - 1 && <>&nbsp;</>}
            </Word>
          </span>
        );
      })}
    </motion.span>
  );
}

function Word({ children }: { children: ReactNode }) {
  return (
    <motion.span
      variants={{
        hidden: { y: "110%", opacity: 0 },
        visible: {
          y: "0%",
          opacity: 1,
          transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
        },
      }}
      className="inline-block will-change-transform"
    >
      {children}
    </motion.span>
  );
}
