"use client";

/**
 * Tiptap editor teksta (ugovor: PostEditorProps). Renderuje se samo na klijentu
 * (immediatelyRender: false); u adminu ga uvezi preko next/dynamic sa ssr: false.
 */
import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { setBridge } from "@/components/editor/bridge";
import { createEditorExtensions } from "@/components/editor/extensions";
import { EditorSkeleton } from "@/components/editor/editor-skeleton";
import { StatusBar } from "@/components/editor/status-bar";
import { EditorToolbar } from "@/components/editor/toolbar/toolbar";
import { GlossaryDialog, type GlossaryDialogState } from "@/components/editor/toolbar/glossary-dialog";
import { insertImageFiles } from "@/components/editor/upload";
import { computeStats } from "@/lib/editor/stats";
import { editorText } from "@/lib/i18n/sr/editor";
import { EMPTY_DOC, type EditorStats, type PostEditorProps, type TiptapDoc } from "@/lib/types/editor";
import { cn } from "@/lib/utils";

const CHANGE_DEBOUNCE_MS = 300;

const statsOf = (editor: Editor): EditorStats => {
  const { words, characters, readingTimeMin } = computeStats(editor.getJSON());
  return { words, characters, readingTimeMin };
};

export function PostEditor({
  value,
  onChange,
  onUploadImage,
  onPickImage,
  placeholder = editorText.placeholder,
  editable = true,
  className,
  id,
  "aria-label": ariaLabel = editorText.editorLabel,
}: PostEditorProps) {
  const [stats, setStats] = useState<EditorStats>({ words: 0, characters: 0, readingTimeMin: 1 });
  const [uploading, setUploading] = useState(0);
  const [linkOpen, setLinkOpen] = useState(false);
  const [glossary, setGlossary] = useState<GlossaryDialogState>({ open: false });

  // Najnoviji callback-ovi bez ponovnog kreiranja editora.
  const callbacks = useRef({ onChange, onUploadImage });
  useEffect(() => {
    callbacks.current = { onChange, onUploadImage };
  }, [onChange, onUploadImage]);

  const editorRef = useRef<Editor | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pending = useRef<Editor | null>(null);

  const flush = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    const editor = pending.current;
    pending.current = null;
    if (!editor || editor.isDestroyed) return;
    // ProseMirror pravi attrs objekte bez prototipa; React server akcije ih ne prihvataju kao
    // obične objekte, pa admin dobija čist JSON (bezbedan za server akciju i za bazu).
    const doc = JSON.parse(JSON.stringify(editor.getJSON())) as TiptapDoc;
    const { words, characters, readingTimeMin } = computeStats(doc);
    const next = { words, characters, readingTimeMin };
    setStats(next);
    callbacks.current.onChange(doc, next);
  }, []);

  const reportError = useCallback((message: string) => {
    toast.error(message);
  }, []);

  const extensions = useMemo(() => createEditorExtensions({ placeholder }), [placeholder]);

  const editor = useEditor({
    extensions,
    content: value ?? EMPTY_DOC,
    editable,
    immediatelyRender: false,
    shouldRerenderOnTransaction: false,
    editorProps: {
      attributes: {
        ...(id ? { id } : {}),
        class: "prose-nordic tiptap-editor",
        "aria-label": ariaLabel,
        "aria-multiline": "true",
        role: "textbox",
        lang: "sr-Latn",
        spellcheck: "true",
      },
      handlePaste: (view, event) => {
        const files = Array.from(event.clipboardData?.files ?? []).filter((f) => f.type.startsWith("image/"));
        if (!files.length || !editorRef.current) return false;
        event.preventDefault();
        insertImageFiles(editorRef.current, files);
        return true;
      },
      handleDrop: (view, event, _slice, moved) => {
        if (moved || !editorRef.current) return false;
        const files = Array.from(event.dataTransfer?.files ?? []);
        if (!files.length) return false;
        event.preventDefault();
        const pos = view.posAtCoords({ left: event.clientX, top: event.clientY })?.pos;
        insertImageFiles(editorRef.current, files, pos);
        return true;
      },
    },
    onCreate: ({ editor: e }) => setStats(statsOf(e)),
    onUpdate: ({ editor: e }) => {
      pending.current = e;
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(flush, CHANGE_DEBOUNCE_MS);
    },
    onBlur: () => {
      if (pending.current) flush();
    },
  });

  useEffect(() => {
    editorRef.current = editor;
  }, [editor]);

  // Veza za ekstenzije i node view-ove (upload, dijalozi, greške).
  useEffect(() => {
    if (!editor) return;
    setBridge(editor, {
      uploadImage: (file) => callbacks.current.onUploadImage(file),
      openLink: () => setLinkOpen(true),
      openGlossary: (edit) => setGlossary({ open: true, edit }),
      onUploadStateChange: (delta) => setUploading((n) => Math.max(0, n + delta)),
      onError: reportError,
    });
  }, [editor, reportError]);

  useEffect(() => {
    if (editor && editor.isEditable !== editable) editor.setEditable(editable);
  }, [editor, editable]);

  // Ne gubi poslednju izmenu pri napuštanju strane.
  useEffect(() => flush, [flush]);

  return (
    <div
      className={cn(
        "editor-shell relative rounded-xl border bg-card text-card-foreground shadow-soft focus-within:border-ring/60",
        !editable && "opacity-90",
        className,
      )}
      data-editable={editable || undefined}
    >
      {editor ? (
        <>
          <EditorToolbar
            editor={editor}
            linkOpen={linkOpen}
            onLinkOpenChange={setLinkOpen}
            onOpenGlossary={() => setGlossary({ open: true })}
            onPickImage={onPickImage}
            onError={reportError}
            className="rounded-t-xl"
          />
          <div className="px-4 py-6 sm:px-8 sm:py-8">
            <EditorContent editor={editor} />
          </div>
          <StatusBar stats={stats} uploading={uploading} />
          <GlossaryDialog
            editor={editor}
            state={glossary}
            onOpenChange={(open) => setGlossary((g) => (open ? { ...g, open } : { open: false }))}
          />
        </>
      ) : (
        <EditorSkeleton />
      )}
    </div>
  );
}
