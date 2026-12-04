"use client";

import { ImagePlus, X } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { MediaPickerDialog } from "@/components/admin/media-picker";
import { UploadButton } from "@/components/admin/upload-button";
import { Button } from "@/components/ui/button";
import type { CoverValue } from "@/lib/admin/post-form-types";

export function CoverField({ value, onChange }: { value: CoverValue | null; onChange: (v: CoverValue | null) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="space-y-3">
      {value ? (
        <div className="relative overflow-hidden rounded-lg border bg-muted">
          <Image
            src={value.url}
            alt={value.alt}
            width={value.width}
            height={value.height}
            sizes="(min-width: 1024px) 320px, 100vw"
            className="aspect-video w-full object-cover"
            placeholder={value.blurDataUrl ? "blur" : "empty"}
            blurDataURL={value.blurDataUrl ?? undefined}
          />
          <Button
            type="button"
            variant="secondary"
            size="icon"
            className="absolute top-2 right-2 size-9 shadow-soft"
            onClick={() => onChange(null)}
            aria-label="Ukloni naslovnu sliku"
          >
            <X />
          </Button>
        </div>
      ) : (
        <div className="flex aspect-video items-center justify-center rounded-lg border border-dashed text-muted-foreground">
          <ImagePlus className="size-8" aria-hidden />
          <span className="sr-only">Nema naslovne slike</span>
        </div>
      )}
      {value && !value.alt ? (
        <p className="text-xs text-warning">Slika nema alt tekst — dodajte ga u medijskoj biblioteci.</p>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" className="h-10" onClick={() => setOpen(true)}>
          Iz biblioteke
        </Button>
        <UploadButton multiple={false} label="Otpremi" onUploaded={(items) => items[0] && onChange(items[0])} />
      </div>
      <MediaPickerDialog open={open} onOpenChange={setOpen} onSelect={(m) => onChange(m)} title="Naslovna slika" />
    </div>
  );
}
