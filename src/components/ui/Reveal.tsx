"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import { easeLux } from "@/lib/motion";
import { cn } from "@/lib/utils";

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Delay before the reveal begins, in seconds. */
  delay?: number;
  /** Vertical travel distance in pixels. */
  y?: number;
  as?: "div" | "section" | "li" | "span";
}

/**
 * Fades + rises its children into view once, when scrolled into the viewport.
 * Respects prefers-reduced-motion by rendering statically.
 */
export function Reveal({ children, className, delay = 0, y = 28, as = "div" }: RevealProps) {
  const reduce = useReducedMotion();
  const MotionTag = motion[as];

  if (reduce) {
    const Tag = as;
    return <Tag className={className}>{children}</Tag>;
  }

  return (
    <MotionTag
      className={cn(className)}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.9, ease: easeLux, delay }}
    >
      {children}
    </MotionTag>
  );
}
