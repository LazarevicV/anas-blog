"use client";

import { m } from "motion/react";
import { fadeUp, inViewOptions, staggerContainer, STAGGER } from "@/lib/motion";

type Tag = "div" | "section" | "article" | "li" | "ul" | "ol" | "header" | "aside";

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  /** Kašnjenje u sekundama. */
  delay?: number;
  as?: Tag;
}

/** Element se pojavljuje (fade + mali pomeraj nagore) kada uđe u viewport. Samo jednom. */
export function Reveal({ children, className, delay = 0, as = "div" }: RevealProps) {
  const Comp = m[as];
  return (
    <Comp
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={inViewOptions}
      variants={fadeUp}
      transition={delay ? { delay } : undefined}
    >
      {children}
    </Comp>
  );
}

interface StaggerProps {
  children: React.ReactNode;
  className?: string;
  as?: Tag;
  stagger?: number;
  delay?: number;
}

/** Kontejner čije se StaggerItem stavke pojavljuju jedna za drugom (≈60 ms razmaka). */
export function Stagger({ children, className, as = "div", stagger = STAGGER, delay = 0 }: StaggerProps) {
  const Comp = m[as];
  return (
    <Comp
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={inViewOptions}
      variants={staggerContainer(stagger, delay)}
    >
      {children}
    </Comp>
  );
}

export function StaggerItem({ children, className, as = "div" }: Omit<RevealProps, "delay">) {
  const Comp = m[as];
  return (
    <Comp className={className} variants={fadeUp}>
      {children}
    </Comp>
  );
}
