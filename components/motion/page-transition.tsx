"use client";

import { m } from "motion/react";
import { pageTransition } from "@/lib/motion";

/** Ulazni prelaz strane (koristi app/(public)/template.tsx). */
export function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <m.div initial="hidden" animate="visible" variants={pageTransition}>
      {children}
    </m.div>
  );
}
