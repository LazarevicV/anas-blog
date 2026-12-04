"use client";

import { Check, Loader2, Search } from "lucide-react";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { listMediaAction } from "@/lib/admin/media-actions";
import type { MediaListItem, UploadedMedia } from "@/lib/admin/media-types";
import { cn } from "@/lib/utils";
import { MediaThumb } from "./media-thumb";
import { StorageNotice } from "./storage-notice";
import { UploadButton } from "./upload-button";

const PAGE_SIZE = 24;

/** Dijalog medijske biblioteke: izbor postojeće slike (ili upload nove) za naslovnu sliku i editor. */
export function MediaPickerDialog({
  open,
  onOpenChange,
  onSelect,
  title = "Medijska biblioteka",
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (media: UploadedMedia) => void;
  title?: string;
}) {
  const [q, setQ] = useState("");
  const [items, setItems] = useState<MediaListItem[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selected, setSelected] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const requestId = useRef(0);

  const load = useCallback((query: string, nextPage: number) => {
    const id = ++requestId.current;
    startTransition(async () => {
      const res = await listMediaAction({ q: query, page: nextPage, pageSize: PAGE_SIZE });
      if (id !== requestId.current) return;
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      setItems((prev) => (nextPage === 1 ? res.data.items : [...prev, ...res.data.items]));
      setPage(res.data.page);
      setTotalPages(res.data.totalPages);
    });
  }, []);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => load(q, 1), q ? 300 : 0);
    return () => clearTimeout(t);
  }, [open, q, load]);

  const chosen = items.find((m) => m.id === selected) ?? null;

  function confirm(media: UploadedMedia | null) {
    if (!media) return;
    onSelect(media);
    onOpenChange(false);
    setSelected(null);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90dvh] flex-col gap-4 sm:max-w-[min(48rem,calc(100%-4rem))]">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl">{title}</DialogTitle>
          <DialogDescription>Izaberite sliku ili otpremite novu.</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Pretraga po alt tekstu ili potpisu"
              aria-label="Pretraga slika"
              className="h-10 pl-9"
            />
          </div>
          <UploadButton onUploaded={(up) => (up.length === 1 ? confirm(up[0]!) : load(q, 1))} />
        </div>
        <StorageNotice />
        <div className="-mx-1 min-h-40 flex-1 overflow-y-auto px-1">
          {items.length === 0 && !pending ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              {q ? "Nema slika za ovu pretragu." : "Biblioteka je prazna."}
            </p>
          ) : (
            <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6" role="listbox" aria-label="Slike">
              {items.map((m) => {
                const isSel = m.id === selected;
                return (
                  <li key={m.id} role="option" aria-selected={isSel}>
                    <button
                      type="button"
                      onClick={() => setSelected(m.id)}
                      onDoubleClick={() => confirm(m)}
                      className={cn(
                        "relative block w-full rounded-lg ring-offset-2 ring-offset-background outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        isSel && "ring-2 ring-aurora-teal",
                      )}
                      aria-label={m.alt || "Slika bez alt teksta"}
                    >
                      <MediaThumb media={m} sizes="120px" />
                      {isSel ? (
                        <span className="absolute top-1 right-1 rounded-full bg-primary p-0.5 text-primary-foreground">
                          <Check className="size-3.5" />
                        </span>
                      ) : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          {pending ? (
            <div className="flex justify-center py-4" role="status" aria-label="Učitavanje">
              <Loader2 className="size-5 animate-spin text-muted-foreground" />
            </div>
          ) : page < totalPages ? (
            <div className="flex justify-center py-4">
              <Button type="button" variant="ghost" onClick={() => load(q, page + 1)}>
                Učitaj još
              </Button>
            </div>
          ) : null}
        </div>
        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" className="h-10" onClick={() => onOpenChange(false)}>
            Otkaži
          </Button>
          <Button type="button" className="h-10" disabled={!chosen} onClick={() => confirm(chosen)}>
            Izaberi
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** Promise API za editor (`onPickImage`): `const { pick, dialog } = useMediaPicker()`. */
export function useMediaPicker() {
  const [open, setOpen] = useState(false);
  const resolver = useRef<((m: UploadedMedia | null) => void) | null>(null);

  const pick = useCallback(() => {
    resolver.current?.(null);
    setOpen(true);
    return new Promise<UploadedMedia | null>((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  const dialog = (
    <MediaPickerDialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) {
          resolver.current?.(null);
          resolver.current = null;
        }
      }}
      onSelect={(m) => {
        resolver.current?.(m);
        resolver.current = null;
      }}
    />
  );
  return { pick, dialog };
}
