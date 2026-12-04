"use client";

import { useCallback, useRef, useState } from "react";
import { compressImage } from "@/lib/admin/compress-image";
import { validateImageFile } from "@/lib/admin/image";
import type { UploadedMedia } from "@/lib/admin/media-types";
import { adminText } from "@/lib/i18n/sr/admin";
import { useAdminConfig } from "./admin-config";
import { useUploadThing } from "./uploadthing";

/**
 * Upload slika: provera tipa/veličine → kompresija u browseru (≤2000 px, WebP) → UploadThing →
 * onUploadComplete na serveru upisuje MediaAsset i vraća ga (serverData).
 */
export function useImageUpload() {
  const { storageReady } = useAdminConfig();
  const [uploading, setUploading] = useState(0);
  const lastError = useRef<string | null>(null);
  const { startUpload } = useUploadThing("image", {
    onUploadError: (e) => {
      lastError.current = e.message;
    },
  });

  const uploadMany = useCallback(
    async (files: File[]): Promise<{ uploaded: UploadedMedia[]; errors: string[] }> => {
      if (!storageReady) return { uploaded: [], errors: [adminText.storageMissing] };
      const errors: string[] = [];
      const prepared: File[] = [];
      for (const file of files) {
        const check = validateImageFile(file);
        if (!check.ok) {
          errors.push(check.error);
          continue;
        }
        try {
          prepared.push((await compressImage(file)).file);
        } catch (e) {
          errors.push(e instanceof Error ? e.message : `„${file.name}" nije moguće obraditi.`);
        }
      }
      if (prepared.length === 0) return { uploaded: [], errors };

      setUploading((n) => n + prepared.length);
      lastError.current = null;
      try {
        const res = await startUpload(prepared);
        if (!res) return { uploaded: [], errors: [...errors, lastError.current ?? "Upload nije uspeo."] };
        return { uploaded: res.map((r) => r.serverData), errors };
      } catch (e) {
        return { uploaded: [], errors: [...errors, e instanceof Error ? e.message : "Upload nije uspeo."] };
      } finally {
        setUploading((n) => Math.max(0, n - prepared.length));
      }
    },
    [startUpload, storageReady],
  );

  const uploadOne = useCallback(
    async (file: File): Promise<UploadedMedia> => {
      const { uploaded, errors } = await uploadMany([file]);
      if (!uploaded[0]) throw new Error(errors[0] ?? "Upload nije uspeo.");
      return uploaded[0];
    },
    [uploadMany],
  );

  return { uploadMany, uploadOne, uploading: uploading > 0, storageReady };
}
