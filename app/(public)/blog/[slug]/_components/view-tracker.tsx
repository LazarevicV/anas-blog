"use client";

import { useEffect } from "react";

/** Id-jevi već poslati u ovoj sesiji stranice (StrictMode u dev-u pokreće efekat dvaput). */
const sent = new Set<string>();

/**
 * Javlja serveru jedan pregled teksta posle učitavanja. Ne renderuje ništa.
 * sendBeacon ne blokira navigaciju; telo je običan tekst (bez CORS preflight-a).
 * Server odlučuje da li se pregled broji (botovi, admin, rate limit).
 */
export function ViewTracker({ postId }: { postId: string }) {
  useEffect(() => {
    if (sent.has(postId)) return;
    sent.add(postId);
    const body = JSON.stringify({ postId });
    const ok = typeof navigator.sendBeacon === "function" && navigator.sendBeacon("/api/views", body);
    if (!ok) {
      fetch("/api/views", { method: "POST", body, keepalive: true, headers: { "content-type": "text/plain" } }).catch(
        () => {},
      );
    }
  }, [postId]);

  return null;
}
