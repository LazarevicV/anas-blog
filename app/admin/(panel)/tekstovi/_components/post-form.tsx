"use client";

import { ExternalLink, Eye, RotateCcw, Wand2 } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { toast } from "sonner";
import { useMediaPicker } from "@/components/admin/media-picker";
import { PostStatusBadge } from "@/components/admin/post-status-badge";
import { useImageUpload } from "@/components/admin/use-image-upload";
import { useUnsavedChangesWarning } from "@/components/admin/use-unsaved-warning";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import type { UploadedMedia } from "@/lib/admin/media-types";
import { autosaveTargetsRevision } from "@/lib/admin/post-status";
import { SEO_DESCRIPTION_RECOMMENDED, SEO_TITLE_RECOMMENDED } from "@/lib/admin/validation";
import { adminText } from "@/lib/i18n/sr/admin";
import { formatDate, toBelgradeLocalInput } from "@/lib/time";
import type { EditorStats, PostStatus, TagRef, TiptapDoc, UploadedImage } from "@/lib/types";
import { EMPTY_DOC } from "@/lib/types/editor";
import { cn, slugify } from "@/lib/utils";
import { autosavePostAction, discardRevisionsAction, savePostAction } from "../actions";
import { CoverField } from "./cover-field";
import { SaveIndicator, type SaveState } from "./save-indicator";
import { CharCounter, SeoPreview } from "./seo-preview";
import { TagPicker } from "./tag-picker";
import type { CategoryOption, PostFormInitial, PostFormValues } from "@/lib/admin/post-form-types";

const PostEditor = dynamic(() => import("@/components/editor").then((m) => m.PostEditor), {
  ssr: false,
  loading: () => <Skeleton className="h-96 w-full rounded-xl" />,
});

const AUTOSAVE_DELAY_MS = 2000;
const NO_CATEGORY = "__none";

/** Polja koja autosave čuva i za OBJAVLJEN tekst (u reviziji). Ostala samo za nacrt/arhivu. */
const REVISION_FIELDS = new Set<keyof PostFormValues | "content">(["title", "excerpt", "content"]);
/** Polja koja autosave nikad ne čuva (samo dugme „Sačuvaj/Objavi/Ažuriraj"). */
const EXPLICIT_ONLY = new Set<keyof PostFormValues>(["status", "scheduledAt"]);

type FieldErrors = Record<string, string[] | undefined>;

function toMediaPayload(m: UploadedMedia): UploadedImage {
  return { mediaId: m.id, src: m.url, width: m.width, height: m.height, alt: m.alt };
}

function primaryLabel(status: PostStatus, dbStatus: PostStatus, isNew: boolean): string {
  switch (status) {
    case "DRAFT":
      return "Sačuvaj nacrt";
    case "PUBLISHED":
      return !isNew && dbStatus === "PUBLISHED" ? "Ažuriraj" : "Objavi";
    case "SCHEDULED":
      return !isNew && dbStatus === "SCHEDULED" ? "Ažuriraj" : "Zakaži";
    case "ARCHIVED":
      return !isNew && dbStatus === "ARCHIVED" ? "Sačuvaj" : "Arhiviraj";
  }
}

export function PostForm({
  initial,
  categories,
  tags: initialTags,
}: {
  initial: PostFormInitial;
  categories: CategoryOption[];
  tags: TagRef[];
}) {
  const uid = useId();
  const fid = (name: string) => `${uid}-${name}`;

  const [values, setValues] = useState<PostFormValues>(initial.values);
  const valuesRef = useRef(initial.values);
  const contentRef = useRef<TiptapDoc>(initial.content ?? EMPTY_DOC);
  const postIdRef = useRef<string | null>(initial.id);
  const [postId, setPostId] = useState<string | null>(initial.id);
  const [dbStatus, setDbStatus] = useState<PostStatus>(initial.dbStatus);
  const dbStatusRef = useRef<PostStatus>(initial.dbStatus);
  const [publishedAt, setPublishedAt] = useState<string | null>(initial.publishedAt);
  const [autoSlug, setAutoSlug] = useState(initial.autoSlug && initial.values.slug === slugify(initial.values.title));
  const [allTags, setAllTags] = useState(initialTags);
  const [stats, setStats] = useState<EditorStats | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [pendingRevisionAt, setPendingRevisionAt] = useState(initial.pendingRevisionAt);
  const [unpublishedChanges, setUnpublishedChanges] = useState(Boolean(initial.pendingRevisionAt));

  const [saveState, setSaveState] = useState<SaveState>(
    initial.updatedAt ? { kind: "saved", at: initial.updatedAt, revision: false } : { kind: "idle" },
  );
  // Verzije: svaka izmena polja koje autosave čuva povećava changeVersion.
  const changeVersion = useRef(0);
  const savedVersion = useRef(0);
  const [autosavePending, setAutosavePending] = useState(false);
  const [metaDirty, setMetaDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  const { uploadOne } = useImageUpload();
  const { pick, dialog: pickerDialog } = useMediaPicker();

  useUnsavedChangesWarning(autosavePending || metaDirty, adminText.save.leaveWarning);

  // Naslov je textarea koja raste sa tekstom (field-sizing: content); ovo je rezerva za browsere bez te podrške.
  const titleRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const el = titleRef.current;
    if (!el || CSS.supports("field-sizing", "content")) return;
    const fit = () => {
      el.style.height = "auto";
      el.style.height = `${el.scrollHeight}px`;
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    return () => observer.disconnect();
  }, [values.title]);

  const enqueue = useCallback(<T,>(fn: () => Promise<T>): Promise<T> => {
    const p = queue.current.then(fn, fn);
    queue.current = p.catch(() => undefined);
    return p;
  }, []);

  const setPostIdentity = useCallback((id: string) => {
    if (postIdRef.current === id) return;
    postIdRef.current = id;
    setPostId(id);
    // Nov nacrt: URL postaje /admin/tekstovi/<id> bez ponovnog mount-a forme i editora.
    window.history.replaceState(null, "", `/admin/tekstovi/${id}`);
    document.body.dataset.newPostCreated = "1";
  }, []);

  const payload = useCallback(() => {
    const v = valuesRef.current;
    return {
      id: postIdRef.current ?? undefined,
      title: v.title,
      slug: v.slug,
      excerpt: v.excerpt,
      content: contentRef.current,
      coverImageId: v.cover?.id ?? null,
      categoryId: v.categoryId,
      tagIds: v.tags.map((t) => t.id),
      seoTitle: v.seoTitle,
      seoDescription: v.seoDescription,
      canonicalUrl: v.canonicalUrl,
      noIndex: v.noIndex,
      featured: v.featured,
    };
  }, []);

  const runAutosave = useCallback(async () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    const version = changeVersion.current;
    if (version <= savedVersion.current) return;
    await enqueue(async () => {
      if (version <= savedVersion.current) return;
      setSaveState({ kind: "saving" });
      try {
        const res = await autosavePostAction(payload());
        if (!res.ok) {
          setSaveState({ kind: "error", message: res.error });
          if (res.fieldErrors) setErrors(res.fieldErrors);
          return;
        }
        if (!postIdRef.current) {
          setPostIdentity(res.data.id);
          dbStatusRef.current = "DRAFT";
          setDbStatus("DRAFT");
        }
        savedVersion.current = Math.max(savedVersion.current, version);
        setAutosavePending(changeVersion.current > savedVersion.current);
        setSaveState({ kind: "saved", at: res.data.savedAt, revision: res.data.target === "revision" });
        if (res.data.target === "revision") setUnpublishedChanges(true);
        setErrors((prev) => ({ ...prev, slug: res.data.slugError ? [res.data.slugError] : undefined }));
        // Server je možda prilagodio slug (jedinstvenost novog nacrta).
        if (res.data.target === "post" && !res.data.slugError && res.data.slug !== valuesRef.current.slug) {
          const next = { ...valuesRef.current, slug: res.data.slug };
          valuesRef.current = next;
          setValues(next);
        }
      } catch {
        setSaveState({ kind: "error", message: "nema veze sa serverom" });
      }
    });
  }, [enqueue, payload, setPostIdentity]);

  const scheduleAutosave = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => void runAutosave(), AUTOSAVE_DELAY_MS);
  }, [runAutosave]);

  // Kad se strana sakrije (navigacija, Activity) ili unmount-uje: odmah sačuvaj ono što čeka.
  useEffect(() => {
    return () => {
      if (timer.current) {
        clearTimeout(timer.current);
        timer.current = null;
        void runAutosave();
      }
    };
  }, [runAutosave]);

  /** Beleži izmenu: autosave za polja koja on pokriva, inače „nesačuvano" do eksplicitnog čuvanja. */
  const markChanged = useCallback(
    (field: keyof PostFormValues | "content") => {
      const revisionMode = postIdRef.current !== null && autosaveTargetsRevision(dbStatusRef.current);
      const covered =
        field === "content" ||
        (!EXPLICIT_ONLY.has(field as keyof PostFormValues) && (!revisionMode || REVISION_FIELDS.has(field)));
      if (covered) {
        changeVersion.current += 1;
        setAutosavePending(true);
        scheduleAutosave();
      } else {
        setMetaDirty(true);
      }
    },
    [scheduleAutosave],
  );

  function update<K extends keyof PostFormValues>(field: K, value: PostFormValues[K], extra?: Partial<PostFormValues>) {
    const next = { ...valuesRef.current, [field]: value, ...extra };
    valuesRef.current = next;
    setValues(next);
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
    markChanged(field);
    if (extra) for (const k of Object.keys(extra) as (keyof PostFormValues)[]) if (k !== field) markChanged(k);
  }

  const onEditorChange = useCallback(
    (doc: TiptapDoc, s: EditorStats) => {
      contentRef.current = doc;
      setStats(s);
      markChanged("content");
    },
    [markChanged],
  );

  const onUploadImage = useCallback(async (file: File) => toMediaPayload(await uploadOne(file)), [uploadOne]);
  const onPickImage = useCallback(async () => {
    const m = await pick();
    return m ? toMediaPayload(m) : null;
  }, [pick]);

  async function save() {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    const version = changeVersion.current;
    setSaving(true);
    await enqueue(async () => {
      setSaveState({ kind: "saving" });
      try {
        const v = valuesRef.current;
        const res = await savePostAction({
          ...payload(),
          status: v.status,
          scheduledAt: v.status === "SCHEDULED" ? v.scheduledAt : null,
        });
        if (!res.ok) {
          setErrors(res.fieldErrors ?? {});
          setSaveState({ kind: "error", message: res.error });
          toast.error(res.error);
          return;
        }
        setPostIdentity(res.data.id);
        dbStatusRef.current = res.data.status;
        setDbStatus(res.data.status);
        setPublishedAt(res.data.publishedAt);
        savedVersion.current = Math.max(savedVersion.current, version);
        setAutosavePending(changeVersion.current > savedVersion.current);
        setMetaDirty(false);
        setUnpublishedChanges(false);
        setPendingRevisionAt(null);
        setErrors({});
        if (res.data.status !== "DRAFT") setAutoSlug(false);
        setSaveState({ kind: "saved", at: res.data.savedAt, revision: false });
        toast.success(res.message ?? "Sačuvano.");
      } catch {
        setSaveState({ kind: "error", message: "nema veze sa serverom" });
        toast.error("Čuvanje nije uspelo (nema veze sa serverom).");
      }
    });
    setSaving(false);
  }

  async function openPreview() {
    // Prozor se otvara odmah (zbog blokade iskačućih prozora), adresa se postavlja posle čuvanja.
    const win = window.open("about:blank", "_blank");
    await runAutosave();
    await queue.current;
    const id = postIdRef.current;
    if (!id) {
      win?.close();
      toast.info("Unesite nešto u tekst pre pregleda.");
      return;
    }
    if (win) win.location.href = `/admin/tekstovi/${id}/pregled`;
    else window.location.href = `/admin/tekstovi/${id}/pregled`;
  }

  async function discardRevision() {
    const id = postIdRef.current;
    if (!id || !window.confirm("Odbaciti automatski sačuvane izmene i vratiti objavljenu verziju?")) return;
    const res = await discardRevisionsAction(id);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    setAutosavePending(false);
    setMetaDirty(false);
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    window.location.reload();
  }

  // Ctrl/Cmd+S: odmah sačuvaj (autosave), bez objavljivanja.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        void runAutosave();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [runAutosave]);

  const isNew = postId === null;
  const revisionMode = !isNew && autosaveTargetsRevision(dbStatus);
  const now = new Date();
  const isPublicNow =
    (dbStatus === "PUBLISHED" || dbStatus === "SCHEDULED") &&
    publishedAt !== null &&
    new Date(publishedAt).getTime() <= now.getTime();
  const err = (name: string) => errors[name]?.[0];
  const describedBy = (name: string, extra?: string) =>
    [err(name) ? fid(`${name}-error`) : null, extra].filter(Boolean).join(" ") || undefined;

  return (
    <div className="space-y-6">
      {/* Traka sa akcijama */}
      <div className="sticky top-14 z-20 -mx-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-b bg-background/90 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6 lg:top-0 lg:-mx-10 lg:px-10">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1">
          {isNew ? (
            <span className="text-sm text-muted-foreground">Nov tekst</span>
          ) : (
            <PostStatusBadge status={dbStatus} publishedAt={publishedAt ? new Date(publishedAt) : null} now={now} />
          )}
          <SaveIndicator state={saveState} unsaved={metaDirty} onRetry={() => void (metaDirty ? save() : runAutosave())} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isPublicNow ? (
            <Button asChild variant="ghost" className="h-10">
              <Link href={`/blog/${values.slug}`} target="_blank">
                <ExternalLink /> <span className="hidden sm:inline">Na sajtu</span>
              </Link>
            </Button>
          ) : null}
          <Button type="button" variant="outline" className="h-10" onClick={() => void openPreview()}>
            <Eye /> Pregled
          </Button>
          <Button type="button" className="h-10" disabled={saving} onClick={() => void save()}>
            {saving ? adminText.save.saving : primaryLabel(values.status, dbStatus, isNew)}
          </Button>
        </div>
      </div>

      {pendingRevisionAt || (revisionMode && unpublishedChanges) ? (
        <div
          role="note"
          className="flex flex-col gap-2 rounded-lg border border-link/25 bg-link/5 px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between"
        >
          <p>
            {pendingRevisionAt
              ? `Prikazana je automatski sačuvana verzija (${formatDate(pendingRevisionAt, "dateTime")}) koja još nije objavljena.`
              : "Izmene su sačuvane kao revizija i još nisu javne."}{" "}
            Kliknite „{primaryLabel(values.status, dbStatus, false)}“ da ih objavite.
          </p>
          <Button type="button" variant="ghost" className="h-9 shrink-0" onClick={() => void discardRevision()}>
            <RotateCcw /> Odbaci izmene
          </Button>
        </div>
      ) : null}

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_20rem]">
        {/* Glavni deo */}
        <div className="min-w-0 space-y-6">
          <div className="space-y-2">
            <Label htmlFor={fid("title")}>Naslov</Label>
            <textarea
              ref={titleRef}
              id={fid("title")}
              rows={1}
              value={values.title}
              onChange={(e) => {
                // Naslov je jedan red: prelom (npr. iz nalepljenog teksta) postaje razmak.
                const title = e.target.value.replace(/\s*[\r\n]+\s*/g, " ");
                update("title", title, autoSlug && !revisionMode ? { slug: slugify(title) } : undefined);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.nativeEvent.isComposing) e.preventDefault();
              }}
              placeholder="Naslov teksta"
              maxLength={200}
              aria-invalid={err("title") ? true : undefined}
              aria-describedby={describedBy("title")}
              className="field-sizing-content w-full resize-none overflow-hidden rounded-lg border border-transparent bg-transparent px-0 py-1 font-heading text-3xl leading-tight text-fjord outline-none placeholder:text-muted-foreground/60 focus-visible:border-b-ring sm:text-4xl"
            />
            {err("title") ? (
              <p id={fid("title-error")} className="text-sm text-destructive">
                {err("title")}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor={fid("slug")}>Slug (adresa)</Label>
              {!autoSlug ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-8"
                  onClick={() => update("slug", slugify(values.title))}
                >
                  <Wand2 /> Iz naslova
                </Button>
              ) : (
                <span className="text-xs text-muted-foreground">automatski iz naslova</span>
              )}
            </div>
            <div className="flex items-center rounded-lg border border-input focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 dark:bg-input/30">
              <span className="pl-3 text-base text-muted-foreground select-none md:text-sm">/blog/</span>
              <input
                id={fid("slug")}
                value={values.slug}
                onChange={(e) => {
                  setAutoSlug(false);
                  update("slug", e.target.value.toLowerCase().replace(/\s+/g, "-"));
                }}
                onBlur={() => {
                  const clean = slugify(values.slug, 100);
                  if (clean !== values.slug && clean) update("slug", clean);
                }}
                spellCheck={false}
                autoCapitalize="off"
                aria-invalid={err("slug") ? true : undefined}
                aria-describedby={describedBy("slug", fid("slug-hint"))}
                className="h-10 min-w-0 flex-1 bg-transparent pr-3 text-base outline-none md:text-sm"
              />
            </div>
            {err("slug") ? (
              <p id={fid("slug-error")} className="text-sm text-destructive">
                {err("slug")}
              </p>
            ) : null}
            <p id={fid("slug-hint")} className="text-xs text-muted-foreground">
              Mala slova, brojevi i crtice. æ ø å i č ć š ž đ se automatski prevode (å → a).
              {revisionMode ? " Promena adrese objavljenog teksta lomi postojeće linkove." : ""}
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor={fid("excerpt")}>Kratak opis</Label>
              <span className="text-xs text-muted-foreground tabular-nums">{values.excerpt.length} / 500</span>
            </div>
            <Textarea
              id={fid("excerpt")}
              value={values.excerpt}
              onChange={(e) => update("excerpt", e.target.value)}
              maxLength={500}
              rows={3}
              placeholder="Jedna do dve rečenice koje se prikazuju u listi tekstova."
              aria-invalid={err("excerpt") ? true : undefined}
              aria-describedby={describedBy("excerpt")}
            />
            {err("excerpt") ? (
              <p id={fid("excerpt-error")} className="text-sm text-destructive">
                {err("excerpt")}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label id={fid("content-label")}>Sadržaj</Label>
            <PostEditor
              id={fid("content")}
              aria-label="Sadržaj teksta"
              value={initial.content}
              onChange={onEditorChange}
              onUploadImage={onUploadImage}
              onPickImage={onPickImage}
              placeholder="Počnite da pišete…"
            />
            {err("content") ? <p className="text-sm text-destructive">{err("content")}</p> : null}
            {stats ? (
              <p className="text-xs text-muted-foreground tabular-nums">
                {stats.words} reči · {stats.characters} karaktera · {stats.readingTimeMin} min čitanja
              </p>
            ) : null}
          </div>
        </div>

        {/* Bočna kolona */}
        <aside className="space-y-6" aria-label="Podešavanja teksta">
          <section className="space-y-4 rounded-xl border bg-card p-4 shadow-soft">
            <h2 className="font-heading text-lg">Objava</h2>
            <div className="space-y-2">
              <Label htmlFor={fid("status")}>Status</Label>
              <Select
                value={values.status}
                onValueChange={(s) => {
                  const status = s as PostStatus;
                  const extra: Partial<PostFormValues> = {};
                  if (status === "SCHEDULED" && !valuesRef.current.scheduledAt) {
                    const d = new Date(Date.now() + 24 * 60 * 60 * 1000);
                    extra.scheduledAt = `${toBelgradeLocalInput(d).slice(0, 10)}T09:00`;
                  }
                  update("status", status, extra);
                }}
              >
                <SelectTrigger id={fid("status")} className="h-10 w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="DRAFT">{adminText.status.DRAFT}</SelectItem>
                  <SelectItem value="PUBLISHED">{adminText.status.PUBLISHED}</SelectItem>
                  <SelectItem value="SCHEDULED">{adminText.status.SCHEDULED}</SelectItem>
                  <SelectItem value="ARCHIVED">{adminText.status.ARCHIVED}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {values.status === "SCHEDULED" ? (
              <div className="space-y-2">
                <Label htmlFor={fid("scheduledAt")}>Datum i vreme objave (Beograd)</Label>
                <Input
                  id={fid("scheduledAt")}
                  type="datetime-local"
                  value={values.scheduledAt}
                  onChange={(e) => update("scheduledAt", e.target.value)}
                  className="h-10"
                  aria-invalid={err("scheduledAt") ? true : undefined}
                  aria-describedby={describedBy("scheduledAt")}
                />
                {err("scheduledAt") ? (
                  <p id={fid("scheduledAt-error")} className="text-sm text-destructive">
                    {err("scheduledAt")}
                  </p>
                ) : null}
              </div>
            ) : null}
            {publishedAt && (dbStatus === "PUBLISHED" || dbStatus === "SCHEDULED") ? (
              <p className="text-xs text-muted-foreground">
                {isPublicNow ? "Objavljeno" : "Biće objavljeno"} {formatDate(publishedAt, "dateTime")}
              </p>
            ) : null}
            {values.status !== dbStatus && !isNew ? (
              <p className="text-xs text-warning">
                Status se menja tek kad kliknete „{primaryLabel(values.status, dbStatus, isNew)}“.
              </p>
            ) : null}
            <div className="flex items-center justify-between gap-3 pt-1">
              <Label htmlFor={fid("featured")} className="cursor-pointer">
                Izdvojen tekst
              </Label>
              <Switch
                id={fid("featured")}
                checked={values.featured}
                onCheckedChange={(c) => update("featured", c === true)}
              />
            </div>
          </section>

          <section className="space-y-3 rounded-xl border bg-card p-4 shadow-soft">
            <h2 className="font-heading text-lg">Naslovna slika</h2>
            <CoverField value={values.cover} onChange={(c) => update("cover", c)} />
          </section>

          <section className="space-y-4 rounded-xl border bg-card p-4 shadow-soft">
            <h2 className="font-heading text-lg">Kategorija i tagovi</h2>
            <div className="space-y-2">
              <Label htmlFor={fid("category")}>Kategorija</Label>
              <Select
                value={values.categoryId ?? NO_CATEGORY}
                onValueChange={(v) => update("categoryId", v === NO_CATEGORY ? null : v)}
              >
                <SelectTrigger id={fid("category")} className="h-10 w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NO_CATEGORY}>Bez kategorije</SelectItem>
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor={fid("tags")}>Tagovi</Label>
              <TagPicker
                id={fid("tags")}
                value={values.tags}
                onChange={(t) => update("tags", t)}
                allTags={allTags}
                onTagCreated={(t) => setAllTags((prev) => [...prev, t].sort((a, b) => a.name.localeCompare(b.name)))}
              />
            </div>
          </section>

          <section className="space-y-4 rounded-xl border bg-card p-4 shadow-soft">
            <h2 className="font-heading text-lg">SEO</h2>
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor={fid("seoTitle")}>SEO naslov</Label>
                <CharCounter value={values.seoTitle} recommended={SEO_TITLE_RECOMMENDED} id={fid("seoTitle-count")} />
              </div>
              <Input
                id={fid("seoTitle")}
                value={values.seoTitle}
                onChange={(e) => update("seoTitle", e.target.value)}
                placeholder={values.title || "Podrazumevano: naslov teksta"}
                maxLength={120}
                className="h-10"
                aria-invalid={err("seoTitle") ? true : undefined}
                aria-describedby={describedBy("seoTitle", fid("seoTitle-count"))}
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor={fid("seoDescription")}>SEO opis</Label>
                <CharCounter
                  value={values.seoDescription}
                  recommended={SEO_DESCRIPTION_RECOMMENDED}
                  id={fid("seoDescription-count")}
                />
              </div>
              <Textarea
                id={fid("seoDescription")}
                value={values.seoDescription}
                onChange={(e) => update("seoDescription", e.target.value)}
                placeholder={values.excerpt || "Podrazumevano: kratak opis"}
                maxLength={320}
                rows={3}
                aria-describedby={describedBy("seoDescription", fid("seoDescription-count"))}
              />
            </div>
            <SeoPreview
              title={values.seoTitle || values.title}
              description={values.seoDescription || values.excerpt}
              slug={values.slug}
            />
            <div className="space-y-2">
              <Label htmlFor={fid("canonicalUrl")}>Kanonski URL (opciono)</Label>
              <Input
                id={fid("canonicalUrl")}
                type="url"
                inputMode="url"
                value={values.canonicalUrl}
                onChange={(e) => update("canonicalUrl", e.target.value)}
                placeholder="https://…"
                className="h-10"
                aria-invalid={err("canonicalUrl") ? true : undefined}
                aria-describedby={describedBy("canonicalUrl")}
              />
              {err("canonicalUrl") ? (
                <p id={fid("canonicalUrl-error")} className="text-sm text-destructive">
                  {err("canonicalUrl")}
                </p>
              ) : null}
            </div>
            <div className="flex items-center justify-between gap-3">
              <Label htmlFor={fid("noIndex")} className="cursor-pointer">
                Sakrij od pretraživača (noindex)
              </Label>
              <Switch id={fid("noIndex")} checked={values.noIndex} onCheckedChange={(c) => update("noIndex", c === true)} />
            </div>
          </section>
          {revisionMode ? (
            <p className={cn("text-xs text-muted-foreground")}>
              Kod objavljenog teksta autosave čuva samo naslov, opis i sadržaj (kao reviziju). Ostala podešavanja se
              primenjuju klikom na „{primaryLabel(values.status, dbStatus, false)}“.
            </p>
          ) : null}
        </aside>
      </div>
      {pickerDialog}
    </div>
  );
}
