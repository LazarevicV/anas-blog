/** Pravila za slike pre upload-a (čista logika; deli se između browsera i servera). */

export const MAX_UPLOAD_BYTES = 16 * 1024 * 1024;
export const MAX_IMAGE_DIMENSION = 2000;
export const WEBP_QUALITY = 0.8;

/** Dozvoljeni tipovi (SVG namerno nije dozvoljen: može sadržati skripte). */
export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"] as const;
export type AcceptedImageType = (typeof ACCEPTED_IMAGE_TYPES)[number];
export const ACCEPT_ATTRIBUTE = ACCEPTED_IMAGE_TYPES.join(",");

export type ImageCheck = { ok: true } | { ok: false; error: string };

export function validateImageFile(file: { name: string; type: string; size: number }): ImageCheck {
  const type = file.type.toLowerCase();
  if (type === "image/svg+xml" || /\.svg$/i.test(file.name))
    return { ok: false, error: `„${file.name}": SVG slike nisu dozvoljene.` };
  if (!(ACCEPTED_IMAGE_TYPES as readonly string[]).includes(type))
    return { ok: false, error: `„${file.name}" nije podržana slika (JPG, PNG, WebP, AVIF ili GIF).` };
  if (file.size <= 0) return { ok: false, error: `„${file.name}" je prazan fajl.` };
  if (file.size > MAX_UPLOAD_BYTES) return { ok: false, error: `„${file.name}" je veći od 16 MB.` };
  return { ok: true };
}

/** Dimenzije posle smanjivanja tako da duža strana bude najviše `max` (bez uvećavanja). */
export function fitWithin(width: number, height: number, max = MAX_IMAGE_DIMENSION): { width: number; height: number } {
  if (width <= 0 || height <= 0) return { width: 0, height: 0 };
  const longest = Math.max(width, height);
  if (longest <= max) return { width: Math.round(width), height: Math.round(height) };
  const scale = max / longest;
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

/** Ime fajla posle konverzije: „Fjord på kveld.JPG" → „Fjord på kveld.webp". */
export function renameWithExtension(name: string, ext: string): string {
  const base = name.replace(/\.[^./\\]+$/, "") || "slika";
  return `${base}.${ext}`;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace(".", ",")} MB`;
}
