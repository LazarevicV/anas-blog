"use client";

import { useEffect, useRef } from "react";

/**
 * Tanka aurora linija na vrhu ekrana koja prati koliko je teksta pročitano.
 * Bez React stanja: na scroll/resize se (najviše jednom po frejmu) menja samo transform: scaleX.
 * To nije animacija nego direktan odraz pozicije, pa ostaje i uz prefers-reduced-motion.
 */
export function ReadingProgress({ targetId }: { targetId: string }) {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = barRef.current;
    const target = document.getElementById(targetId);
    if (!bar || !target) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      // Koliko je teksta „prošlo" kroz ekran: 1 kada se kraj teksta pojavi na dnu ekrana.
      // Radi i za kratke tekstove (kraći od visine ekrana).
      const rect = target.getBoundingClientRect();
      const progress = rect.height > 0 ? (window.innerHeight - rect.top) / rect.height : 0;
      bar.style.transform = `scaleX(${Math.min(1, Math.max(0, progress))})`;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    const ro = new ResizeObserver(schedule);
    ro.observe(target);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      ro.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [targetId]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-50 h-0.75">
      <div ref={barRef} className="bg-aurora h-full origin-left will-change-transform" style={{ transform: "scaleX(0)" }} />
    </div>
  );
}
