"use client";

import { Check, Copy, ImagePlus, Loader2, Pencil, Search, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useState, useTransition } from "react";
import { toast } from "sonner";
import { useAdminConfig } from "@/components/admin/admin-config";
import { firstError, FormField } from "@/components/admin/form-field";
import { MediaThumb } from "@/components/admin/media-thumb";
import { StorageNotice } from "@/components/admin/storage-notice";
import { UploadButton } from "@/components/admin/upload-button";
import { useImageUpload } from "@/components/admin/use-image-upload";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { deleteMediaAction, getMediaUsageAction, type MediaUsage, updateMediaAction } from "@/lib/admin/media-actions";
import type { MediaListItem } from "@/lib/admin/media-types";
import { adminText } from "@/lib/i18n/sr/admin";
import { formatDate } from "@/lib/time";
import { cn } from "@/lib/utils";

const kb = (bytes: number) =>
  bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;

/** Mreža slika sa otpremanjem (dugme ili prevlačenje), izmenom alt teksta, kopiranjem URL-a i brisanjem. */
export function MediaLibrary({ items, total, q }: { items: MediaListItem[]; total: number; q: string }) {
  const router = useRouter();
  const { storageReady } = useAdminConfig();
  const { uploadMany, uploading } = useImageUpload();
  const [dragging, setDragging] = useState(false);
  const [editing, setEditing] = useState<MediaListItem | null>(null);
  const [deleting, setDeleting] = useState<MediaListItem | null>(null);

  async function handleDrop(files: File[]) {
    if (files.length === 0) return;
    if (!storageReady) {
      toast.error(adminText.storageMissing);
      return;
    }
    const { uploaded, errors } = await uploadMany(files);
    for (const e of errors) toast.error(e);
    if (uploaded.length) {
      toast.success(uploaded.length === 1 ? "Slika je otpremljena." : `Otpremljeno slika: ${uploaded.length}.`);
      router.refresh();
    }
  }

  return (
    <div className="space-y-6">
      <StorageNotice />

      <div
        onDragOver={(e) => {
          if (!e.dataTransfer.types.includes("Files")) return;
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void handleDrop(Array.from(e.dataTransfer.files));
        }}
        className={cn(
          "flex flex-col items-center gap-3 rounded-xl border-2 border-dashed px-4 py-8 text-center transition-colors",
          dragging ? "border-aurora-teal bg-aurora-teal/5" : "border-border",
        )}
      >
        {uploading ? (
          <Loader2 className="size-7 animate-spin text-muted-foreground" aria-hidden />
        ) : (
          <ImagePlus className="size-7 text-muted-foreground" aria-hidden />
        )}
        <p className="text-sm text-muted-foreground">
          {uploading ? "Otpremanje…" : "Prevucite slike ovde ili"}
        </p>
        <UploadButton onUploaded={() => router.refresh()} />
        <p className="text-xs text-muted-foreground">JPG, PNG, WebP, AVIF ili GIF, do 16 MB po slici.</p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground tabular-nums">
          {q ? `Rezultati za „${q}“: ${total}` : `Ukupno slika: ${total}`}
        </p>
        <form role="search" action="/admin/mediji" className="flex gap-2 sm:w-96">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Alt tekst, potpis ili URL"
              aria-label="Pretraga slika"
              className="h-10 pl-9"
            />
          </div>
          <Button type="submit" variant="outline" className="h-10">
            Traži
          </Button>
        </form>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">
          {q ? (
            <>
              Nema slika za ovu pretragu.{" "}
              <Link href="/admin/mediji" className="text-link underline">
                Prikaži sve
              </Link>
            </>
          ) : (
            "Biblioteka je prazna."
          )}
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((m) => (
            <li key={m.id} className="group overflow-hidden rounded-xl border bg-card shadow-soft">
              <button
                type="button"
                onClick={() => setEditing(m)}
                className="block w-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label={`Izmeni sliku: ${m.alt || "bez alt teksta"}`}
              >
                <MediaThumb media={m} className="rounded-none" sizes="(min-width: 1024px) 260px, (min-width: 640px) 33vw, 50vw" />
              </button>
              <div className="space-y-1 p-3">
                <p className={cn("line-clamp-1 text-sm", !m.alt && "text-warning")} title={m.alt}>
                  {m.alt || "Nema alt teksta"}
                </p>
                <p className="text-xs text-muted-foreground tabular-nums">
                  {m.width}×{m.height} · {kb(m.bytes)} · {formatDate(m.createdAt, "short")}
                </p>
                <div className="-mx-1 flex items-center gap-0.5 pt-1">
                  <CopyUrlButton url={m.url} />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-10"
                    aria-label="Izmeni alt tekst i potpis"
                    onClick={() => setEditing(m)}
                  >
                    <Pencil />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="ml-auto size-10 text-muted-foreground hover:text-destructive"
                    aria-label="Obriši sliku"
                    onClick={() => setDeleting(m)}
                  >
                    <Trash2 />
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <EditMediaDialog media={editing} onClose={() => setEditing(null)} onSaved={() => router.refresh()} />
      <DeleteMediaDialog media={deleting} onClose={() => setDeleting(null)} onDeleted={() => router.refresh()} />
    </div>
  );
}

function CopyUrlButton({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="size-10"
      aria-label={copied ? "URL je kopiran" : "Kopiraj URL"}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(url);
          setCopied(true);
          toast.success("URL je kopiran.");
          setTimeout(() => setCopied(false), 1500);
        } catch {
          toast.error("Kopiranje nije uspelo.");
        }
      }}
    >
      {copied ? <Check /> : <Copy />}
    </Button>
  );
}

function EditMediaDialog({
  media,
  onClose,
  onSaved,
}: {
  media: MediaListItem | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  return (
    <Dialog open={media !== null} onOpenChange={(o) => (o ? undefined : onClose())}>
      <DialogContent className="sm:max-w-xl">
        {media ? <EditMediaForm key={media.id} media={media} onClose={onClose} onSaved={onSaved} /> : null}
      </DialogContent>
    </Dialog>
  );
}

function EditMediaForm({
  media,
  onClose,
  onSaved,
}: {
  media: MediaListItem;
  onClose: () => void;
  onSaved: () => void;
}) {
  const uid = useId();
  const [alt, setAlt] = useState(media.alt);
  const [caption, setCaption] = useState(media.caption ?? "");
  const [errors, setErrors] = useState<Record<string, string[] | undefined>>();
  const [pending, startTransition] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await updateMediaAction({ id: media.id, alt, caption });
      if (!res.ok) {
        setErrors(res.fieldErrors);
        toast.error(res.error);
        return;
      }
      toast.success(res.message ?? "Sačuvano.");
      onClose();
      onSaved();
    });
  }

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      <DialogHeader>
        <DialogTitle className="font-heading text-xl">Izmena slike</DialogTitle>
        <DialogDescription>
          {media.width}×{media.height} · {media.format.toUpperCase()} · {kb(media.bytes)}
        </DialogDescription>
      </DialogHeader>
      <MediaThumb media={media} className="aspect-video" sizes="(min-width: 640px) 560px, 90vw" />
      <FormField
        id={`${uid}-alt`}
        label="Alt tekst"
        hint="Kratak opis slike za čitače ekrana i pretraživače."
        error={firstError(errors, "alt")}
      >
        {(describedBy, invalid) => (
          <Input
            id={`${uid}-alt`}
            value={alt}
            maxLength={300}
            aria-describedby={describedBy}
            aria-invalid={invalid}
            className="h-10"
            onChange={(e) => setAlt(e.target.value)}
          />
        )}
      </FormField>
      <FormField id={`${uid}-caption`} label="Potpis (opciono)" error={firstError(errors, "caption")}>
        {(describedBy, invalid) => (
          <Textarea
            id={`${uid}-caption`}
            value={caption}
            rows={2}
            maxLength={500}
            aria-describedby={describedBy}
            aria-invalid={invalid}
            onChange={(e) => setCaption(e.target.value)}
          />
        )}
      </FormField>
      <p className="truncate text-xs text-muted-foreground" title={media.url}>
        {media.url}
      </p>
      <DialogFooter className="gap-2">
        <Button type="button" variant="outline" className="h-10" onClick={onClose} disabled={pending}>
          Otkaži
        </Button>
        <Button type="submit" className="h-10" disabled={pending}>
          {pending ? <Loader2 className="animate-spin" /> : null}
          {pending ? "Čuvanje…" : "Sačuvaj"}
        </Button>
      </DialogFooter>
    </form>
  );
}

/** Gde se slika koristi (učitava se pri otvaranju dijaloga). `null` = još se proverava. */
function useMediaUsage(id: string | null): MediaUsage | null {
  const [result, setResult] = useState<{ id: string; usage: MediaUsage } | null>(null);
  useEffect(() => {
    if (!id) return;
    let alive = true;
    void getMediaUsageAction(id).then((res) => {
      if (alive) setResult({ id, usage: res.ok ? res.data : { posts: [] } });
    });
    return () => {
      alive = false;
    };
  }, [id]);
  return result && result.id === id ? result.usage : null;
}

function DeleteMediaDialog({
  media,
  onClose,
  onDeleted,
}: {
  media: MediaListItem | null;
  onClose: () => void;
  onDeleted: () => void;
}) {
  const usage = useMediaUsage(media?.id ?? null);
  const checking = media !== null && usage === null;
  const [pending, startDelete] = useTransition();

  function remove() {
    if (!media) return;
    startDelete(async () => {
      const res = await deleteMediaAction(media.id);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(res.message ?? "Obrisano.");
      onClose();
      onDeleted();
    });
  }

  const used = usage?.posts ?? [];
  return (
    <AlertDialog open={media !== null} onOpenChange={(o) => (o ? undefined : onClose())}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Obrisati sliku?</AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="space-y-3 text-sm text-muted-foreground">
              <p>Fajl se trajno briše sa skladišta i iz biblioteke.</p>
              {checking ? (
                <p className="flex items-center gap-2">
                  <Loader2 className="size-4 animate-spin" /> Proveravam gde se slika koristi…
                </p>
              ) : used.length > 0 ? (
                <div className="rounded-lg border border-warning/30 bg-warning/10 p-3 text-foreground">
                  <p className="font-medium">Slika se koristi u tekstovima:</p>
                  <ul className="mt-1 list-disc space-y-0.5 pl-5">
                    {used.map((p) => (
                      <li key={p.id}>
                        <Link href={`/admin/tekstovi/${p.id}`} className="underline" target="_blank">
                          {p.title || "(bez naslova)"}
                        </Link>{" "}
                        <span className="text-muted-foreground">
                          ({[p.asCover && "naslovna slika", p.inContent && "u sadržaju"].filter(Boolean).join(", ")})
                        </span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-2">
                    Naslovna slika će biti uklonjena, a u sadržaju će slika prestati da se prikazuje.
                  </p>
                </div>
              ) : usage ? (
                <p>Slika se ne koristi ni u jednom tekstu.</p>
              ) : null}
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Otkaži</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={pending || checking}
            onClick={(e) => {
              e.preventDefault();
              remove();
            }}
          >
            {pending ? <Loader2 className="animate-spin" /> : null}
            {pending ? "Brisanje…" : "Obriši"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
