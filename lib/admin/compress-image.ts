/**
 * Kompresija slike u browseru pre upload-a: duža strana ≤ 2000 px, WebP (~0.8).
 * EXIF orijentacija se primenjuje (createImageBitmap imageOrientation: "from-image").
 * GIF se ne konvertuje (sačuvala bi se samo prva sličica animacije).
 */
import { fitWithin, MAX_IMAGE_DIMENSION, renameWithExtension, validateImageFile, WEBP_QUALITY } from "./image";

async function encode(
  bitmap: ImageBitmap,
  width: number,
  height: number,
  type: string,
  quality: number,
): Promise<Blob | null> {
  if (typeof OffscreenCanvas !== "undefined") {
    const canvas = new OffscreenCanvas(width, height);
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bitmap, 0, 0, width, height);
    try {
      return await canvas.convertToBlob({ type, quality });
    } catch {
      return null;
    }
  }
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0, width, height);
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

export interface CompressedImage {
  file: File;
  width: number;
  height: number;
}

export async function compressImage(file: File): Promise<CompressedImage> {
  const check = validateImageFile(file);
  if (!check.ok) throw new Error(check.error);

  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => {
    throw new Error(`„${file.name}" nije moguće pročitati kao sliku.`);
  });
  try {
    const target = fitWithin(bitmap.width, bitmap.height, MAX_IMAGE_DIMENSION);
    if (file.type === "image/gif") return { file, width: bitmap.width, height: bitmap.height };

    let blob = await encode(bitmap, target.width, target.height, "image/webp", WEBP_QUALITY);
    let ext = "webp";
    // Browseri bez WebP enkodera vraćaju PNG; tada koristi JPEG.
    if (!blob || blob.type !== "image/webp") {
      blob = await encode(bitmap, target.width, target.height, "image/jpeg", 0.85);
      ext = "jpg";
    }
    if (!blob) throw new Error(`„${file.name}" nije moguće kompresovati.`);

    const resized = target.width !== bitmap.width || target.height !== bitmap.height;
    // Ako je original već manji i nije trebalo smanjivati, zadrži original.
    if (!resized && blob.size >= file.size) {
      return { file, width: bitmap.width, height: bitmap.height };
    }
    const out = new File([blob], renameWithExtension(file.name, ext), { type: blob.type, lastModified: Date.now() });
    return { file: out, width: target.width, height: target.height };
  } finally {
    bitmap.close();
  }
}
