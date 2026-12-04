"use client";

import { NodeViewWrapper, type NodeViewProps } from "@tiptap/react";
import { normalizeYoutubeSrc } from "@/lib/editor/youtube";
import { YOUTUBE_IFRAME_ALLOW } from "@/lib/editor/nodes/youtube";
import { editorText } from "@/lib/i18n/sr/editor";
import { cn } from "@/lib/utils";

export function YoutubeView({ node, selected, editor }: NodeViewProps) {
  const src = normalizeYoutubeSrc(node.attrs.src, node.attrs.start);
  return (
    <NodeViewWrapper className={cn("video-embed", selected && "is-selected")} data-type="youtube" data-drag-handle="">
      {src ? (
        <iframe
          src={src}
          title={editorText.youtube.iframeTitle}
          loading="lazy"
          allow={YOUTUBE_IFRAME_ALLOW}
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      ) : (
        <p className="video-embed-invalid">{editorText.youtube.invalid}</p>
      )}
      {/* U editoru klik bira blok (a ne pokreće video); kada je blok izabran, video se može pustiti. */}
      {editor.isEditable && !selected && <span className="video-embed-shield" aria-hidden />}
    </NodeViewWrapper>
  );
}
