"use client";

import { NodeViewWrapper, type NodeViewProps } from "@tiptap/react";
import { AlertTriangle, AlignCenter, AlignLeft, AlignRight, Loader2, Maximize2, RotateCcw, Trash2 } from "lucide-react";
import { useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { type FigureImageAttrs, type ImageAlign } from "@/lib/editor/nodes/image";
import { editorText } from "@/lib/i18n/sr/editor";
import { cn } from "@/lib/utils";

const MIN_WIDTH = 80;
const t = editorText.image;

const ALIGN_OPTIONS: { value: ImageAlign; label: string; Icon: typeof AlignLeft }[] = [
  { value: "left", label: t.alignLeft, Icon: AlignLeft },
  { value: "center", label: t.alignCenter, Icon: AlignCenter },
  { value: "right", label: t.alignRight, Icon: AlignRight },
  { value: "full", label: t.alignFull, Icon: Maximize2 },
];

export function ImageView({ node, updateAttributes, deleteNode, selected, editor }: NodeViewProps) {
  const attrs = node.attrs as FigureImageAttrs;
  const align: ImageAlign = attrs.align ?? "center";
  const uploading = Boolean(attrs.uploadId);
  const editable = editor.isEditable;
  const missingAlt = !uploading && !attrs.alt?.trim();
  const frameRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [dragWidth, setDragWidth] = useState<number | null>(null);
  const [measured, setMeasured] = useState({ natural: 0, max: 1200 });
  const ids = useId();

  const maxWidth = () => frameRef.current?.closest(".ProseMirror")?.clientWidth ?? 1200;
  const ratio = () => {
    const img = imgRef.current;
    if (img?.naturalWidth) return img.naturalHeight / img.naturalWidth;
    if (attrs.width && attrs.height) return attrs.height / attrs.width;
    return null;
  };
  const currentWidth = () => dragWidth ?? imgRef.current?.getBoundingClientRect().width ?? attrs.width ?? 0;

  const commitWidth = (width: number) => {
    const clamped = Math.round(Math.min(Math.max(width, MIN_WIDTH), maxWidth()));
    const r = ratio();
    updateAttributes({ width: clamped, height: r ? Math.round(clamped * r) : null });
  };

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const startX = e.clientX;
    const startWidth = currentWidth();
    // Kod centrirane slike obe ivice se pomeraju, pa je promena dvostruka.
    const factor = align === "center" ? 2 : align === "right" ? -1 : 1;
    const target = e.currentTarget;
    target.setPointerCapture(e.pointerId);
    let latest = startWidth;
    const move = (ev: globalThis.PointerEvent) => {
      latest = Math.min(Math.max(startWidth + (ev.clientX - startX) * factor, MIN_WIDTH), maxWidth());
      setDragWidth(latest);
    };
    const up = () => {
      target.removeEventListener("pointermove", move);
      target.removeEventListener("pointerup", up);
      target.removeEventListener("pointercancel", up);
      setDragWidth(null);
      commitWidth(latest);
    };
    target.addEventListener("pointermove", move);
    target.addEventListener("pointerup", up);
    target.addEventListener("pointercancel", up);
  };

  const onResizeKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const step = e.shiftKey ? 50 : 10;
    if (e.key === "ArrowLeft" || e.key === "ArrowDown") commitWidth(currentWidth() - step);
    else if (e.key === "ArrowRight" || e.key === "ArrowUp") commitWidth(currentWidth() + step);
    else if (e.key === "Home") commitWidth(MIN_WIDTH);
    else if (e.key === "End") commitWidth(maxWidth());
    else return;
    e.preventDefault();
    e.stopPropagation();
  };

  const sliderValue = Math.round(Math.min(dragWidth ?? attrs.width ?? measured.natural, measured.max));
  const displayWidth = align === "full" ? undefined : (dragWidth ?? attrs.width ?? undefined);

  return (
    <NodeViewWrapper
      as="figure"
      className={cn("image-figure", `align-${align}`, selected && "is-selected")}
      data-align={align}
      data-drag-handle=""
    >
      <div ref={frameRef} className="image-frame" style={{ width: displayWidth ? `${displayWidth}px` : undefined }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- slika u editoru (blob/data/https), next/image nije primenljiv */}
        <img
          ref={imgRef}
          src={attrs.src ?? ""}
          alt={attrs.alt ?? ""}
          title={attrs.title ?? undefined}
          width={attrs.width ?? undefined}
          height={attrs.width ? (attrs.height ?? undefined) : undefined}
          draggable={false}
          onLoad={(e) => setMeasured({ natural: e.currentTarget.naturalWidth, max: Math.round(maxWidth()) })}
          className={cn(uploading && "opacity-60")}
        />
        {uploading && (
          <span className="image-uploading" role="status" contentEditable={false}>
            <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden />
            {t.uploading}
          </span>
        )}
        {editable && selected && !uploading && align !== "full" && (
          <button
            type="button"
            className="image-resize-handle"
            role="slider"
            aria-label={t.resize}
            aria-valuemin={MIN_WIDTH}
            aria-valuemax={measured.max}
            aria-valuenow={sliderValue}
            aria-valuetext={`${sliderValue} px`}
            onPointerDown={onPointerDown}
            onKeyDown={onResizeKey}
          />
        )}
      </div>
      {attrs.caption && !(editable && selected) && <figcaption>{attrs.caption}</figcaption>}
      {editable && missingAlt && !selected && (
        <p className="image-alt-warning" contentEditable={false}>
          <AlertTriangle className="size-3.5" aria-hidden />
          {t.altMissing}
        </p>
      )}

      {editable && selected && (
        <div
          className="not-prose mt-3 grid gap-3 rounded-lg border bg-card p-3 text-left font-sans text-sm text-card-foreground shadow-soft"
          contentEditable={false}
        >
          <div className="grid gap-1.5">
            <Label htmlFor={`${ids}-alt`}>{t.altLabel}</Label>
            <Input
              id={`${ids}-alt`}
              value={attrs.alt ?? ""}
              placeholder={t.altPlaceholder}
              aria-invalid={missingAlt || undefined}
              aria-describedby={missingAlt ? `${ids}-alt-warning` : undefined}
              onChange={(e) => updateAttributes({ alt: e.target.value })}
            />
            {missingAlt && (
              <p id={`${ids}-alt-warning`} className="flex items-center gap-1.5 text-xs text-warning">
                <AlertTriangle className="size-3.5" aria-hidden />
                {t.altMissing}
              </p>
            )}
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor={`${ids}-caption`}>{t.captionLabel}</Label>
            <Input
              id={`${ids}-caption`}
              value={attrs.caption ?? ""}
              placeholder={t.captionPlaceholder}
              onChange={(e) => updateAttributes({ caption: e.target.value || null })}
            />
          </div>
          <div className="flex flex-wrap items-center gap-1">
            {ALIGN_OPTIONS.map(({ value, label, Icon }) => (
              <Button
                key={value}
                type="button"
                variant={align === value ? "secondary" : "ghost"}
                size="icon"
                className="size-11 md:size-8"
                aria-label={label}
                title={label}
                aria-pressed={align === value}
                onClick={() => updateAttributes({ align: value })}
              >
                <Icon />
              </Button>
            ))}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-11 md:size-8"
              aria-label={t.resetSize}
              title={t.resetSize}
              onClick={() => {
                const img = imgRef.current;
                updateAttributes({ width: img?.naturalWidth || null, height: img?.naturalHeight || null });
              }}
            >
              <RotateCcw />
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="icon"
              className="ml-auto size-11 md:size-8"
              aria-label={t.remove}
              title={t.remove}
              onClick={() => deleteNode()}
            >
              <Trash2 />
            </Button>
          </div>
        </div>
      )}
    </NodeViewWrapper>
  );
}
