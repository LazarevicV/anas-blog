"use client";

import { LazyMotion, MotionConfig, domAnimation } from "motion/react";

/**
 * Globalni motion provider (root layout).
 * - LazyMotion strict: koristi `m.div` itd. (manji bundle). `motion.div` baca grešku.
 * - reducedMotion="user": poštuje prefers-reduced-motion.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
