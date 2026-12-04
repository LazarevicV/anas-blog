/** UploadThing file router: samo slike, samo za prijavljenu administratorku. */
import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";
import { db } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { analyzeImage, fetchFileBuffer } from "@/lib/storage";
import type { UploadedMedia } from "@/lib/admin/media-types";

const f = createUploadthing();

const image = { maxFileSize: "16MB", maxFileCount: 10 } as const;

export const uploadRouter = {
  image: f({
    "image/webp": image,
    "image/jpeg": image,
    "image/png": image,
    "image/avif": image,
    "image/gif": image,
  })
    .middleware(async () => {
      const session = await getAdminSession();
      if (!session) throw new UploadThingError({ code: "FORBIDDEN", message: "Neovlašćen pristup." });
      return { userId: session.userId };
    })
    .onUploadComplete(async ({ metadata, file }): Promise<UploadedMedia> => {
      const buffer = await fetchFileBuffer(file.ufsUrl);
      const facts = await analyzeImage(buffer);
      const alt = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim().slice(0, 300);
      const asset = await db.mediaAsset.upsert({
        where: { storageKey: file.key },
        update: {},
        create: {
          provider: "uploadthing",
          storageKey: file.key,
          url: file.ufsUrl,
          width: facts.width,
          height: facts.height,
          format: facts.format,
          bytes: file.size || facts.bytes,
          blurDataUrl: facts.blurDataUrl,
          alt,
          uploadedById: metadata.userId,
        },
      });
      return {
        id: asset.id,
        url: asset.url,
        width: asset.width,
        height: asset.height,
        alt: asset.alt,
        caption: asset.caption,
        blurDataUrl: asset.blurDataUrl,
        format: asset.format,
        bytes: asset.bytes,
      };
    }),
} satisfies FileRouter;

export type UploadRouter = typeof uploadRouter;
