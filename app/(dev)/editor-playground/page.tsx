import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Playground } from "./_components/playground";
import { sampleDoc } from "./_components/sample-doc";
import { renderPostContent } from "@/components/editor/server";
import { editorPlaygroundText } from "@/lib/i18n/sr/editor";

export const metadata: Metadata = {
  title: editorPlaygroundText.title,
  robots: { index: false, follow: false },
};

/** Početni pregled; keširan jer serializer (happy-dom) koristi Math.random pri prerenderovanju. */
async function renderInitialPreview() {
  "use cache";
  return renderPostContent(sampleDoc);
}

/** Razvojna strana za editor (/editor-playground). U produkciji ne postoji. */
export default async function EditorPlaygroundPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <Playground initial={await renderInitialPreview()} />;
}
