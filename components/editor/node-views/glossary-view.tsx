"use client";

import { NodeViewWrapper, type NodeViewProps } from "@tiptap/react";
import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getBridge } from "@/components/editor/bridge";
import { editorText } from "@/lib/i18n/sr/editor";
import type { GlossaryAttrs } from "@/lib/types/editor";
import { cn } from "@/lib/utils";

const t = editorText.glossary;

export function GlossaryView({ node, editor, getPos, selected, deleteNode }: NodeViewProps) {
  const attrs = node.attrs as GlossaryAttrs;
  const editable = editor.isEditable;

  const edit = () => {
    const pos = getPos();
    if (typeof pos === "number") getBridge(editor)?.openGlossary({ pos, attrs });
  };

  return (
    <NodeViewWrapper
      as="aside"
      className={cn("glossary", selected && "is-selected")}
      data-type="glossary"
      aria-label={`${t.label}: ${attrs.word}`}
      data-drag-handle=""
      onDoubleClick={editable ? edit : undefined}
    >
      <p className="glossary-label" aria-hidden>
        {t.label}
      </p>
      <dl className="glossary-body">
        <dt className="glossary-word" lang="nb">
          {attrs.word}
        </dt>
        <dd className="glossary-translation">{attrs.translation}</dd>
        {attrs.note && <dd className="glossary-note">{attrs.note}</dd>}
      </dl>
      {editable && (
        <div className="glossary-actions" contentEditable={false}>
          <Button type="button" variant="ghost" size="icon-sm" aria-label={t.edit} title={t.edit} onClick={edit}>
            <Pencil />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={t.remove}
            title={t.remove}
            onClick={() => deleteNode()}
          >
            <Trash2 />
          </Button>
        </div>
      )}
    </NodeViewWrapper>
  );
}
