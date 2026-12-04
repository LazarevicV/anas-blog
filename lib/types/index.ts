export * from "./editor";
export * from "./post";
export * from "./content";

/**
 * Standardni rezultat server akcija (koristi ga svaki podagent).
 * Forme prikazuju `error` i `fieldErrors` (ključ = ime polja).
 */
export type ActionResult<T = void> =
  | { ok: true; data: T; message?: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string[] | undefined> };
