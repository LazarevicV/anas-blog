"use client";

import dynamic from "next/dynamic";
import { useCallback, useRef, useState } from "react";
import { EditorSkeleton } from "@/components/editor/editor-skeleton";
import { PostContent } from "@/components/editor/post-content";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { editorPlaygroundText as t } from "@/lib/i18n/sr/editor";
import type { EditorStats, RenderedContent, TiptapDoc, UploadedImage } from "@/lib/types/editor";
import { renderPreview } from "../actions";
import { sampleDoc } from "./sample-doc";

// Isti način na koji admin treba da uveze editor: samo na klijentu, sa skeleton-om.
const PostEditor = dynamic(() => import("@/components/editor").then((m) => m.PostEditor), {
  ssr: false,
  loading: () => <EditorSkeleton framed />,
});

const readAsDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

const imageSize = (src: string) =>
  new Promise<{ width: number; height: number }>((resolve) => {
    const img = new window.Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => resolve({ width: 0, height: 0 });
    img.src = src;
  });

export function Playground({ initial }: { initial: RenderedContent }) {
  const [failUploads, setFailUploads] = useState(false);
  const [readOnly, setReadOnly] = useState(false);
  const [doc, setDoc] = useState<TiptapDoc>(sampleDoc);
  const [stats, setStats] = useState<EditorStats | null>(null);
  const [rendered, setRendered] = useState<RenderedContent>(initial);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const requestId = useRef(0);

  // Poslednji zahtev pobeđuje (stariji odgovori se odbacuju).
  const refresh = useCallback(async (next: TiptapDoc) => {
    const id = ++requestId.current;
    setPending(true);
    const result = await renderPreview(next).catch((e: unknown) => ({
      ok: false as const,
      error: e instanceof Error ? e.message : String(e),
    }));
    if (id !== requestId.current) return;
    setPending(false);
    if (result.ok) {
      setRendered(result.data);
      setError(null);
    } else setError(result.error);
  }, []);

  const onChange = useCallback(
    (next: TiptapDoc, nextStats: EditorStats) => {
      setDoc(next);
      setStats(nextStats);
      void refresh(next);
    },
    [refresh],
  );

  const onUploadImage = useCallback(
    async (file: File): Promise<UploadedImage> => {
      await new Promise((r) => setTimeout(r, 1200));
      if (failUploads) throw new Error(t.mockUploadError);
      const src = await readAsDataUrl(file);
      const { width, height } = await imageSize(src);
      return { mediaId: `mock-${Date.now()}`, src, width, height, alt: "" };
    },
    [failUploads],
  );

  const onPickImage = useCallback(async (): Promise<UploadedImage | null> => {
    await new Promise((r) => setTimeout(r, 300));
    return {
      mediaId: "mock-library-1",
      src: "https://picsum.photos/id/1036/1200/800",
      width: 1200,
      height: 800,
      alt: "Planinski pejzaž pod snegom",
    };
  }, []);

  return (
    <main id="sadrzaj" className="mx-auto w-full max-w-page px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-6 flex flex-wrap items-start gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="font-heading text-3xl text-fjord">{t.title}</h1>
          <p className="mt-2 max-w-prose text-sm text-muted-foreground">{t.intro}</p>
        </div>
        <ThemeToggle />
      </header>

      <div className="mb-4 flex flex-wrap items-center gap-6 text-sm">
        <div className="flex items-center gap-2">
          <Switch id="fail-uploads" checked={failUploads} onCheckedChange={setFailUploads} />
          <Label htmlFor="fail-uploads">{t.simulateError}</Label>
        </div>
        <div className="flex items-center gap-2">
          <Switch id="read-only" checked={readOnly} onCheckedChange={setReadOnly} />
          <Label htmlFor="read-only">{t.readOnly}</Label>
        </div>
        {stats && (
          <span className="text-muted-foreground tabular-nums">{t.stats(stats.words, stats.readingTimeMin)}</span>
        )}
      </div>

      <div className="grid gap-8 xl:grid-cols-2">
        <div className="min-w-0 [--editor-sticky-top:0px]">
          <PostEditor
            id="sadrzaj-teksta"
            value={sampleDoc}
            onChange={onChange}
            onUploadImage={onUploadImage}
            onPickImage={onPickImage}
            editable={!readOnly}
          />
        </div>

        <Tabs defaultValue="preview" className="min-w-0">
          <TabsList>
            <TabsTrigger value="preview">{t.tabs.preview}</TabsTrigger>
            <TabsTrigger value="html">{t.tabs.html}</TabsTrigger>
            <TabsTrigger value="json">{t.tabs.json}</TabsTrigger>
            <TabsTrigger value="toc">{t.tabs.toc}</TabsTrigger>
          </TabsList>
          <p aria-live="polite" className="h-5 text-xs text-muted-foreground">
            {pending ? t.rendering : error}
          </p>
          <TabsContent value="preview">
            <article className="rounded-xl border bg-background px-4 py-6 sm:px-8">
              <PostContent html={rendered.html} />
            </article>
          </TabsContent>
          <TabsContent value="html">
            <pre className="max-h-[70vh] overflow-auto rounded-xl border bg-muted p-4 text-xs whitespace-pre-wrap">
              {rendered.html.replace(/></g, ">\n<")}
            </pre>
          </TabsContent>
          <TabsContent value="json">
            <pre className="max-h-[70vh] overflow-auto rounded-xl border bg-muted p-4 text-xs">
              {JSON.stringify(doc, null, 2)}
            </pre>
          </TabsContent>
          <TabsContent value="toc">
            <div className="rounded-xl border p-4 text-sm">
              {rendered.toc.length ? (
                <ol className="space-y-1">
                  {rendered.toc.map((item) => (
                    <li key={item.id} style={{ paddingLeft: `${(item.level - 2) * 1}rem` }}>
                      <a className="text-link underline-offset-2 hover:underline" href={`#${item.id}`}>
                        {item.text}
                      </a>{" "}
                      <code className="text-xs text-muted-foreground">#{item.id}</code>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-muted-foreground">{t.emptyToc}</p>
              )}
              <p className="mt-4 text-xs text-muted-foreground">
                wordCount: {rendered.wordCount} · readingTimeMin: {rendered.readingTimeMin}
              </p>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </main>
  );
}
