/**
 * Zajedničke animacione varijante (motion/react). Brze i fine: 150–450 ms, bez „odskakanja".
 * Koristi `m.*` komponente (LazyMotion strict je uključen u MotionProvider): `motion.*` baca grešku.
 * prefers-reduced-motion: MotionConfig reducedMotion="user" automatski gasi transform animacije.
 * ZAJEDNIČKI FAJL (Faza 1).
 */
import type { Transition, Variants } from "motion/react";

export const EASE_NORDIC = [0.22, 1, 0.36, 1] as const;

export const duration = {
  fast: 0.15,
  base: 0.3,
  slow: 0.45,
} as const;

export const transition = {
  base: { duration: duration.base, ease: EASE_NORDIC } satisfies Transition,
  slow: { duration: duration.slow, ease: EASE_NORDIC } satisfies Transition,
  spring: { type: "spring", stiffness: 380, damping: 32, mass: 0.8 } satisfies Transition,
} as const;

/** Razmak između stavki u listama (stagger). */
export const STAGGER = 0.06;

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: transition.slow },
};

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: transition.base },
};

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.97 },
  visible: { opacity: 1, scale: 1, transition: transition.base },
};

export function staggerContainer(stagger = STAGGER, delayChildren = 0): Variants {
  return {
    hidden: {},
    visible: { transition: { staggerChildren: stagger, delayChildren } },
  };
}

/** Prelaz između strana (app/(public)/template.tsx). */
export const pageTransition: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: EASE_NORDIC } },
};

/** Viewport podešavanje za pojavu pri skrolovanju. */
export const inViewOptions = { once: true, margin: "0px 0px -10% 0px" } as const;

/** Hover/tap mikro-interakcije. */
export const hoverLift = { y: -3, transition: transition.spring } as const;
export const tapPress = { scale: 0.98 } as const;
