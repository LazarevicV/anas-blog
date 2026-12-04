"use client";

import { Loader2, Upload } from "lucide-react";
import { useRef } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ACCEPT_ATTRIBUTE } from "@/lib/admin/image";
import type { UploadedMedia } from "@/lib/admin/media-types";
import { adminText } from "@/lib/i18n/sr/admin";
import { cn } from "@/lib/utils";
import { useImageUpload } from "./use-image-upload";

/** Dugme za izbor fajlova (više slika) → kompresija → UploadThing. */
export function UploadButton({
  onUploaded,
  multiple = true,
  label = "Otpremi slike",
  variant = "outline",
  className,
}: {
  onUploaded: (items: UploadedMedia[]) => void;
  multiple?: boolean;
  label?: string;
  variant?: "default" | "outline" | "secondary";
  className?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const { uploadMany, uploading, storageReady } = useImageUpload();

  async function handleFiles(list: FileList | null) {
    const files = Array.from(list ?? []);
    if (inputRef.current) inputRef.current.value = "";
    if (files.length === 0) return;
    const { uploaded, errors } = await uploadMany(files);
    for (const e of errors) toast.error(e);
    if (uploaded.length) {
      toast.success(uploaded.length === 1 ? "Slika je otpremljena." : `Otpremljeno slika: ${uploaded.length}.`);
      onUploaded(uploaded);
    }
  }

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT_ATTRIBUTE}
        multiple={multiple}
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => void handleFiles(e.target.files)}
      />
      <Button
        type="button"
        variant={variant}
        className={cn("h-10", className)}
        disabled={uploading}
        onClick={() => {
          if (!storageReady) {
            toast.error(adminText.storageMissing);
            return;
          }
          inputRef.current?.click();
        }}
      >
        {uploading ? <Loader2 className="animate-spin" /> : <Upload />}
        {uploading ? "Otpremanje…" : label}
      </Button>
    </>
  );
}
