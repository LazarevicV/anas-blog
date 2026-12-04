"use client";

import type { Editor } from "@tiptap/core";
import { NodeSelection } from "@tiptap/pm/state";
import { getBridge } from "@/components/editor/bridge";
import { editorText } from "@/lib/i18n/sr/editor";
import type { UploadedImage } from "@/lib/types/editor";

const newId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

function findUploadPos(editor: Editor, uploadId: string): number | null {
  let found: number | null = null;
  editor.state.doc.descendants((node, pos) => {
    if (found !== null) return false;
    if (node.type.name === "image" && node.attrs.uploadId === uploadId) found = pos;
    return found === null;
  });
  return found;
}

/** Atributi slike iz rezultata upload-a / medijske biblioteke. */
export const attrsFromUploaded = (img: UploadedImage) => ({
  src: img.src,
  mediaId: img.mediaId,
  width: img.width || null,
  height: img.height || null,
  alt: img.alt ?? "",
});

/**
 * Ubacuje slike: odmah prikazuje lokalni pregled sa stanjem učitavanja, zove onUploadImage(file),
 * pa zamenjuje src rezultatom. Pri grešci uklanja čvor i prijavljuje poruku.
 */
export function insertImageFiles(editor: Editor, files: File[] | FileList, at?: number) {
  const bridge = getBridge(editor);
  if (!bridge) return;
  // Izabran blok (npr. druga slika) se ne zamenjuje: nova slika ide posle njega.
  const { selection } = editor.state;
  let pos = at ?? (selection instanceof NodeSelection ? selection.to : undefined);

  for (const file of Array.from(files)) {
    if (!file.type.startsWith("image/")) {
      bridge.onError(editorText.image.notAnImage);
      continue;
    }
    const uploadId = newId();
    const preview = URL.createObjectURL(file);
    const content = { type: "image", attrs: { src: preview, alt: "", uploadId } };
    const chain = editor.chain().focus();
    if (pos !== undefined) chain.insertContentAt(pos, content);
    else chain.insertContent(content);
    chain.run();
    pos = undefined;
    bridge.onUploadStateChange(1);

    bridge
      .uploadImage(file)
      .then((uploaded) => {
        const at = findUploadPos(editor, uploadId);
        if (at === null || editor.isDestroyed) return;
        const node = editor.state.doc.nodeAt(at);
        if (!node) return;
        const next = attrsFromUploaded(uploaded);
        const tr = editor.state.tr.setNodeMarkup(at, undefined, {
          ...node.attrs,
          ...next,
          // ako je korisnica u međuvremenu upisala alt, on ima prednost
          alt: node.attrs.alt || next.alt,
          uploadId: null,
        });
        tr.setMeta("addToHistory", false);
        editor.view.dispatch(tr);
        if (uploaded.src !== preview) URL.revokeObjectURL(preview);
      })
      .catch((error: unknown) => {
        const at = findUploadPos(editor, uploadId);
        if (at !== null && !editor.isDestroyed) {
          const node = editor.state.doc.nodeAt(at);
          if (node) editor.view.dispatch(editor.state.tr.delete(at, at + node.nodeSize).setMeta("addToHistory", false));
        }
        URL.revokeObjectURL(preview);
        const detail = error instanceof Error && error.message ? ` ${error.message}` : "";
        bridge.onError(`${editorText.image.uploadFailed}${detail}`);
      })
      .finally(() => bridge.onUploadStateChange(-1));
  }
}
