"use client";

/**
 * STUB (Faza 1) — implementira podagent 2. Props su FIKSNI (PostEditorProps u lib/types/editor.ts).
 */
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import type { PostEditorProps, TiptapDoc } from "@/lib/types/editor";
import { EMPTY_DOC } from "@/lib/types/editor";
import { cn } from "@/lib/utils";

export function PostEditor({ value, onChange, editable = true, className, id, ...rest }: PostEditorProps) {
  const editor = useEditor({
    extensions: [StarterKit],
    content: value ?? EMPTY_DOC,
    editable,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: "prose-nordic min-h-64 focus:outline-none",
        "aria-label": rest["aria-label"] ?? "Sadržaj teksta",
      },
    },
    onUpdate: ({ editor: e }) => {
      const text = e.getText();
      const words = text.split(/\s+/).filter(Boolean).length;
      onChange(e.getJSON() as TiptapDoc, {
        words,
        characters: text.length,
        readingTimeMin: Math.max(1, Math.round(words / 200)),
      });
    },
  });
  return (
    <div id={id} className={cn("rounded-lg border bg-card p-4", className)}>
      <EditorContent editor={editor} />
    </div>
  );
}
