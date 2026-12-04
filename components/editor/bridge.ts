"use client";

/**
 * Veza između Tiptap editora (ekstenzije, node view-ovi) i React stanja PostEditor-a:
 * upload slika, otvaranje dijaloga, prijava grešaka. Čuva se po instanci editora.
 */
import type { Editor } from "@tiptap/core";
import type { GlossaryAttrs, UploadedImage } from "@/lib/types/editor";

export interface EditorBridge {
  uploadImage: (file: File) => Promise<UploadedImage>;
  openLink: () => void;
  openGlossary: (edit?: { pos: number; attrs: GlossaryAttrs }) => void;
  onUploadStateChange: (delta: number) => void;
  onError: (message: string) => void;
}

const bridges = new WeakMap<Editor, EditorBridge>();

export const setBridge = (editor: Editor, bridge: EditorBridge) => bridges.set(editor, bridge);
export const getBridge = (editor: Editor): EditorBridge | undefined => bridges.get(editor);
