"use client";

import { motion } from "motion/react";
import { Calendar, Sparkles, Mail, Globe, Mic2 } from "lucide-react";

/**
 * Animated "agentic loop" visualization for the marketing landing page.
 *
 * Renders 5 nodes (Calendar → Search → Gemini → Gmail → Voice) connected by
 * a path. A glowing dot travels around the path; nodes pulse as the dot passes.
 */
export function AgenticLoopHero() {
  return (
    <div className="relative mx-auto aspect-[4/3] w-full max-w-md sm:max-w-lg" aria-hidden="true">
      <svg viewBox="0 0 400 300" className="h-full w-full">
        <defs>
          <linearGradient id="loop-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="hsl(263 80% 65%)" />
            <stop offset="50%" stopColor="hsl(290 70% 60%)" />
            <stop offset="100%" stopColor="hsl(190 90% 55%)" />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Path the glowing dot follows */}
        <path
          id="loop-path"
          d="M 60 80 Q 200 20 340 80 Q 380 150 340 220 Q 200 280 60 220 Q 20 150 60 80 Z"
          fill="none"
          stroke="url(#loop-grad)"
          strokeWidth="1.5"
          strokeDasharray="3 6"
          opacity="0.4"
        />

        {/* Glowing pulse traveling around the loop */}
        <circle r="5" fill="url(#loop-grad)" filter="url(#glow)">
          <animateMotion dur="6s" repeatCount="indefinite">
            <mpath href="#loop-path" />
          </animateMotion>
        </circle>
      </svg>

      {/* Nodes positioned over the SVG */}
      <Node x="15%" y="27%" delay={0} icon={<Calendar />} label="Calendar" />
      <Node x="50%" y="6%"  delay={1.2} icon={<Globe />} label="Custom Search" />
      <Node x="85%" y="27%" delay={2.4} icon={<Sparkles />} label="Gemini" accent />
      <Node x="78%" y="74%" delay={3.6} icon={<Mail />} label="Gmail" />
      <Node x="22%" y="74%" delay={4.8} icon={<Mic2 />} label="Voice Brief" />
    </div>
  );
}

function Node({
  x,
  y,
  delay,
  icon,
  label,
  accent = false,
}: {
  x: string;
  y: string;
  delay: number;
  icon: React.ReactNode;
  label: string;
  accent?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.6 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.45, delay: delay * 0.15 + 0.2 }}
      className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1.5"
      style={{ left: x, top: y }}
    >
      <motion.div
        animate={{
          boxShadow: [
            "0 0 0 0 hsl(263 80% 70% / 0)",
            "0 0 0 12px hsl(263 80% 70% / 0.18)",
            "0 0 0 0 hsl(263 80% 70% / 0)",
          ],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          delay,
          ease: "easeOut",
        }}
        className={`grid h-12 w-12 place-items-center rounded-2xl border ${
          accent
            ? "bg-gradient-brand text-white"
            : "border-[color:var(--color-border)] bg-[color:var(--color-card)]/80 text-[color:var(--color-foreground)] backdrop-blur"
        }`}
      >
        <div className="[&_svg]:h-5 [&_svg]:w-5">{icon}</div>
      </motion.div>
      <span className="font-mono text-[10px] uppercase tracking-wider text-[color:var(--color-muted-foreground)]">
        {label}
      </span>
    </motion.div>
  );
}
