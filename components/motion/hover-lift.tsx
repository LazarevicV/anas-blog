"use client";

import { m } from "motion/react";
import { hoverLift, tapPress } from "@/lib/motion";

/** Blago podizanje na hover i pritisak na tap (kartice, dugmad). */
export function HoverLift({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <m.div className={className} whileHover={hoverLift} whileTap={tapPress}>
      {children}
    </m.div>
  );
}
