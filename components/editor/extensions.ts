"use client";

/** Klijentske ekstenzije: zajednička šema + React node view-ovi, placeholder i prečice editora. */
import { Extension, type AnyExtension } from "@tiptap/core";
import { Placeholder } from "@tiptap/extensions";
import { ReactNodeViewRenderer } from "@tiptap/react";
import { getBridge } from "@/components/editor/bridge";
import { GlossaryView } from "@/components/editor/node-views/glossary-view";
import { ImageView } from "@/components/editor/node-views/image-view";
import { YoutubeView } from "@/components/editor/node-views/youtube-view";
import { Glossary } from "@/lib/editor/nodes/glossary";
import { FigureImage } from "@/lib/editor/nodes/image";
import { Youtube } from "@/lib/editor/nodes/youtube";
import { createSchemaExtensions } from "@/lib/editor/schema";

const EditorShortcuts = Extension.create({
  name: "editorShortcuts",
  addKeyboardShortcuts() {
    return {
      "Mod-k": () => {
        getBridge(this.editor)?.openLink();
        return true;
      },
    };
  },
});

export function createEditorExtensions({ placeholder }: { placeholder: string }): AnyExtension[] {
  return [
    ...createSchemaExtensions({
      overrides: {
        image: FigureImage.extend({ addNodeView: () => ReactNodeViewRenderer(ImageView) }),
        glossary: Glossary.extend({ addNodeView: () => ReactNodeViewRenderer(GlossaryView) }),
        youtube: Youtube.extend({ addNodeView: () => ReactNodeViewRenderer(YoutubeView) }),
      },
    }),
    Placeholder.configure({ placeholder, showOnlyWhenEditable: true }),
    EditorShortcuts,
  ];
}
