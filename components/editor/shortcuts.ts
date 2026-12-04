"use client";

import { useSyncExternalStore } from "react";

/** Prečice (Tiptap notacija). Većina su podrazumevane prečice ekstenzija; Mod-K je naša. */
export const SHORTCUTS = {
  undo: "Mod-Z",
  redo: "Mod-Shift-Z",
  paragraph: "Mod-Alt-0",
  heading1: "Mod-Alt-1",
  heading2: "Mod-Alt-2",
  heading3: "Mod-Alt-3",
  heading4: "Mod-Alt-4",
  bold: "Mod-B",
  italic: "Mod-I",
  underline: "Mod-U",
  strike: "Mod-Shift-S",
  superscript: "Mod-.",
  subscript: "Mod-,",
  code: "Mod-E",
  highlight: "Mod-Shift-H",
  alignLeft: "Mod-Shift-L",
  alignCenter: "Mod-Shift-E",
  alignRight: "Mod-Shift-R",
  alignJustify: "Mod-Shift-J",
  bulletList: "Mod-Shift-8",
  orderedList: "Mod-Shift-7",
  taskList: "Mod-Shift-9",
  link: "Mod-K",
  blockquote: "Mod-Shift-B",
  codeBlock: "Mod-Alt-C",
} as const;

export type ShortcutKey = keyof typeof SHORTCUTS;

const MAC_SYMBOLS: Record<string, string> = { Mod: "⌘", Alt: "⌥", Shift: "⇧", Ctrl: "⌃" };
const PC_NAMES: Record<string, string> = { Mod: "Ctrl", Alt: "Alt", Shift: "Shift", Ctrl: "Ctrl" };

/** "Mod-Shift-Z" → "⇧⌘Z" (Mac) ili "Ctrl+Shift+Z" (Windows/Linux). */
export function formatShortcut(shortcut: string, isMac: boolean): string {
  const parts = shortcut.split("-");
  const key = parts.pop() ?? "";
  if (isMac) {
    const order = ["Ctrl", "Alt", "Shift", "Mod"];
    const mods = parts.sort((a, b) => order.indexOf(a) - order.indexOf(b)).map((m) => MAC_SYMBOLS[m] ?? m);
    return [...mods, key.toUpperCase()].join("");
  }
  return [...parts.map((m) => PC_NAMES[m] ?? m), key.toUpperCase()].join("+");
}

const subscribe = () => () => {};
const getIsMac = () => /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);

/** true na Mac/iOS; na serveru false (editor se ionako renderuje samo na klijentu). */
export function useIsMac(): boolean {
  return useSyncExternalStore(subscribe, getIsMac, () => false);
}
