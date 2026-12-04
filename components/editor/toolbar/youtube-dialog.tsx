"use client";

import type { Editor } from "@tiptap/react";
import { SquarePlay } from "lucide-react";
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
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ToolButton } from "@/components/editor/toolbar/tool-button";
import { parseYoutubeUrl } from "@/lib/editor/youtube";
import { editorText } from "@/lib/i18n/sr/editor";

const t = editorText.youtube;

export function YoutubeDialog({ editor, disabled }: { editor: Editor; disabled?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild disabled={disabled}>
        <ToolButton label={editorText.insert.youtube}>
          <SquarePlay />
        </ToolButton>
      </DialogTrigger>
      <DialogContent
        className="sm:max-w-md"
        onCloseAutoFocus={(e) => {
          e.preventDefault();
          editor.commands.focus();
        }}
      >
        {open && <YoutubeForm editor={editor} onDone={() => setOpen(false)} />}
      </DialogContent>
    </Dialog>
  );
}

function YoutubeForm({ editor, onDone }: { editor: Editor; onDone: () => void }) {
  const id = useId();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = parseYoutubeUrl(value);
    if (!parsed) {
      setError(t.invalid);
      return;
    }
    editor.chain().focus().setYoutube({ src: value, start: parsed.start }).run();
    onDone();
  };

  return (
    <form onSubmit={submit} className="grid gap-4" noValidate>
      <DialogHeader>
        <DialogTitle>{t.heading}</DialogTitle>
        <DialogDescription>{t.hint}</DialogDescription>
      </DialogHeader>
      <div className="grid gap-1.5">
        <Label htmlFor={`${id}-url`}>{t.urlLabel}</Label>
        <Input
          id={`${id}-url`}
          type="url"
          inputMode="url"
          autoFocus
          value={value}
          placeholder={t.urlPlaceholder}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(e) => {
            setValue(e.target.value);
            setError(null);
          }}
        />
        {error && (
          <p id={`${id}-error`} role="alert" className="text-xs text-destructive">
            {error}
          </p>
        )}
      </div>
      <DialogFooter>
        <DialogClose asChild>
          <Button type="button" variant="ghost">
            {editorText.dialog.cancel}
          </Button>
        </DialogClose>
        <Button type="submit">{t.insert}</Button>
      </DialogFooter>
    </form>
  );
}
