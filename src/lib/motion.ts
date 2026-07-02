import type { Variants } from "framer-motion";

/** Luxury easing — long, gentle deceleration. */
export const easeLux = [0.16, 1, 0.3, 1] as const;

/** Fade + rise, used for on-scroll section reveals. */
export const riseIn: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.9, ease: easeLux },
  },
};

/** Container that staggers its children on reveal. */
export const staggerParent: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.08, delayChildren: 0.05 },
  },
};

/** Child item for staggered grids/lists. */
export const staggerChild: Variants = {
  hidden: { opacity: 0, y: 22 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.75, ease: easeLux },
  },
};

/** Image "breathes in" — subtle scale + fade for hero/feature imagery. */
export const breatheIn: Variants = {
  hidden: { opacity: 0, scale: 1.08 },
  show: {
    opacity: 1,
    scale: 1,
    transition: { duration: 1.4, ease: easeLux },
  },
};

/** Per-word/line curtain reveal for display headings. */
export const lineReveal: Variants = {
  hidden: { y: "110%" },
  show: (i: number = 0) => ({
    y: "0%",
    transition: { duration: 0.9, ease: easeLux, delay: 0.1 + i * 0.08 },
  }),
};
