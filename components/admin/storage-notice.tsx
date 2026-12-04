"use client";

import { TriangleAlert } from "lucide-react";
import { adminText } from "@/lib/i18n/sr/admin";
import { cn } from "@/lib/utils";
import { useAdminConfig } from "./admin-config";

/** Jasna poruka kad UploadThing nije podešen (nema UPLOADTHING_TOKEN). */
export function StorageNotice({ className }: { className?: string }) {
  const { storageReady } = useAdminConfig();
  if (storageReady) return null;
  return (
    <p
      role="note"
      className={cn(
        "flex items-start gap-2 rounded-lg border border-warning/30 bg-warning/10 px-3 py-2 text-sm text-foreground",
        className,
      )}
    >
      <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
      <span>{adminText.storageMissing}</span>
    </p>
  );
}
