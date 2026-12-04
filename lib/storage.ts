/** UploadThing server helperi (UTApi). Bez UPLOADTHING_TOKEN storage nije podešen, a ostatak admina radi. */
import "server-only";
import sharp from "sharp";
import { UTApi } from "uploadthing/server";

export const STORAGE_NOT_CONFIGURED =
  "Skladište za slike nije podešeno (nedostaje UPLOADTHING_TOKEN). Upload i brisanje fajlova trenutno ne rade.";

export function isStorageConfigured(): boolean {
  return Boolean(process.env.UPLOADTHING_TOKEN?.trim());
}

let utapi: UTApi | null = null;
function getUtApi(): UTApi {
  if (!isStorageConfigured()) throw new Error(STORAGE_NOT_CONFIGURED);
  utapi ??= new UTApi();
  return utapi;
}

/** Briše fajl(ove) sa UploadThing-a po ključu (MediaAsset.storageKey). */
export async function deleteStoredFiles(keys: string | string[]): Promise<{ success: boolean; deletedCount: number }> {
  const list = (Array.isArray(keys) ? keys : [keys]).filter(Boolean);
  if (list.length === 0) return { success: true, deletedCount: 0 };
  return getUtApi().deleteFiles(list);
}

export interface ImageFacts {
  width: number;
  height: number;
  format: string;
  bytes: number;
  blurDataUrl: string;
}

/** Dimenzije (posle EXIF orijentacije), format i blur placeholder (~16 px WebP kao base64 data URL). */
export async function analyzeImage(buffer: Buffer): Promise<ImageFacts> {
  const image = sharp(buffer, { failOn: "error" });
  const meta = await image.metadata();
  const oriented = meta.autoOrient ?? { width: meta.width, height: meta.height };
  if (!oriented.width || !oriented.height) throw new Error("Nije moguće odrediti dimenzije slike.");
  const blur = await sharp(buffer).rotate().resize(16, 16, { fit: "inside" }).webp({ quality: 50 }).toBuffer();
  return {
    width: oriented.width,
    height: oriented.height,
    format: meta.format ?? "unknown",
    bytes: buffer.byteLength,
    blurDataUrl: `data:image/webp;base64,${blur.toString("base64")}`,
  };
}

/** Preuzima upload-ovan fajl (UploadThing CDN) radi analize. */
export async function fetchFileBuffer(url: string, maxBytes = 17 * 1024 * 1024): Promise<Buffer> {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`Preuzimanje fajla nije uspelo (${res.status}).`);
  const length = Number(res.headers.get("content-length") ?? 0);
  if (length > maxBytes) throw new Error("Fajl je prevelik.");
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.byteLength > maxBytes) throw new Error("Fajl je prevelik.");
  return buf;
}
