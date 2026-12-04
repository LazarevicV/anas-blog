"use client";

import type { Editor } from "@tiptap/react";
import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { editorText } from "@/lib/i18n/sr/editor";
import type { GlossaryAttrs } from "@/lib/types/editor";

const t = editorText.glossary;

export interface GlossaryDialogState {
  open: boolean;
  /** Pozicija postojećeg bloka koji se menja; bez nje se ubacuje novi. */
  edit?: { pos: number; attrs: GlossaryAttrs };
}

export function GlossaryDialog({
  editor,
  state,
  onOpenChange,
}: {
  editor: Editor;
  state: GlossaryDialogState;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={state.open} onOpenChange={onOpenChange}>
      <DialogContent
        className="sm:max-w-md"
        onCloseAutoFocus={(e) => {
          e.preventDefault();
          editor.commands.focus();
        }}
      >
        {state.open && <GlossaryForm editor={editor} edit={state.edit} onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  );
}

function GlossaryForm({
  editor,
  edit,
  onDone,
}: {
  editor: Editor;
  edit?: GlossaryDialogState["edit"];
  onDone: () => void;
}) {
  const id = useId();
  const [word, setWord] = useState(edit?.attrs.word ?? "");
  const [translation, setTranslation] = useState(edit?.attrs.translation ?? "");
  const [note, setNote] = useState(edit?.attrs.note ?? "");
  const [error, setError] = useState<string | null>(null);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const attrs: GlossaryAttrs = { word: word.trim(), translation: translation.trim(), note: note.trim() || null };
    if (!attrs.word || !attrs.translation) {
      setError(t.required);
      return;
    }
    if (edit) {
      const node = editor.state.doc.nodeAt(edit.pos);
      if (node?.type.name === "glossary") {
        editor.view.dispatch(editor.state.tr.setNodeMarkup(edit.pos, undefined, attrs));
      }
    } else {
      editor.chain().focus().insertGlossary(attrs).run();
    }
    onDone();
  };

  return (
    <form onSubmit={submit} className="grid gap-4" noValidate>
      <DialogHeader>
        <DialogTitle>{edit ? t.edit : t.heading}</DialogTitle>
        <DialogDescription>{t.description}</DialogDescription>
      </DialogHeader>
      <div className="grid gap-1.5">
        <Label htmlFor={`${id}-word`}>{t.wordLabel}</Label>
        <Input
          id={`${id}-word`}
          lang="nb"
          autoFocus
          required
          value={word}
          placeholder={t.wordPlaceholder}
          aria-invalid={error && !word.trim() ? true : undefined}
          onChange={(e) => {
            setWord(e.target.value);
            setError(null);
          }}
          className="font-heading text-base"
        />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor={`${id}-translation`}>{t.translationLabel}</Label>
        <Input
          id={`${id}-translation`}
          required
          value={translation}
          placeholder={t.translationPlaceholder}
          aria-invalid={error && !translation.trim() ? true : undefined}
          onChange={(e) => {
            setTranslation(e.target.value);
            setError(null);
          }}
        />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor={`${id}-note`}>{t.noteLabel}</Label>
        <Textarea
          id={`${id}-note`}
          rows={3}
          value={note}
          placeholder={t.notePlaceholder}
          onChange={(e) => setNote(e.target.value)}
        />
      </div>
      {error && (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
      <DialogFooter>
        <DialogClose asChild>
          <Button type="button" variant="ghost">
            {editorText.dialog.cancel}
          </Button>
        </DialogClose>
        <Button type="submit">{edit ? t.save : t.insert}</Button>
      </DialogFooter>
    </form>
  );
}
