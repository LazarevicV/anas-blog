"use server";

import { renderPostContent } from "@/components/editor/server";
import type { ActionResult } from "@/lib/types";
import type { RenderedContent, TiptapDoc } from "@/lib/types/editor";

const MAX_BYTES = 2_000_000;

/** Razvojna akcija: renderuje Tiptap JSON kroz isti serializer koji koristi admin. */
export async function renderPreview(doc: TiptapDoc): Promise<ActionResult<RenderedContent>> {
  if (process.env.NODE_ENV === "production") return { ok: false, error: "Nije dostupno." };
  if (!doc || typeof doc !== "object" || doc.type !== "doc") return { ok: false, error: "Neispravan dokument." };
  if (JSON.stringify(doc).length > MAX_BYTES) return { ok: false, error: "Dokument je prevelik." };
  try {
    return { ok: true, data: renderPostContent(doc) };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Greška pri renderovanju." };
  }
}
