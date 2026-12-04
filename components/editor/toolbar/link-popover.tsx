"use client";

import type { Editor } from "@tiptap/react";
import { ExternalLink, Link2, Unlink } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ToolButton } from "@/components/editor/toolbar/tool-button";
import { normalizeLinkInput } from "@/lib/editor/links";
import { editorText } from "@/lib/i18n/sr/editor";

const t = editorText.link;

interface LinkPopoverProps {
  editor: Editor;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  active: boolean;
  disabled?: boolean;
}

export function LinkPopover({ editor, open, onOpenChange, active, disabled }: LinkPopoverProps) {
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild disabled={disabled}>
        <ToolButton label={editorText.insert.link} shortcut="link" active={active}>
          <Link2 />
        </ToolButton>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-[min(22rem,calc(100vw-2rem))]"
        onCloseAutoFocus={(e) => {
          e.preventDefault();
          editor.commands.focus();
        }}
      >
        {open && <LinkForm editor={editor} onDone={() => onOpenChange(false)} />}
      </PopoverContent>
    </Popover>
  );
}

function LinkForm({ editor, onDone }: { editor: Editor; onDone: () => void }) {
  const id = useId();
  const currentHref = (editor.getAttributes("link").href as string | undefined) ?? "";
  const [value, setValue] = useState(currentHref);
  const [error, setError] = useState<string | null>(null);
  const hasSelection = !editor.state.selection.empty;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const href = normalizeLinkInput(value);
    if (!href) {
      setError(t.invalid);
      return;
    }
    const chain = editor.chain().focus();
    if (editor.isActive("link")) chain.extendMarkRange("link").setLink({ href });
    else if (hasSelection) chain.setLink({ href });
    else
      chain
        .insertContent({ type: "text", text: value.trim(), marks: [{ type: "link", attrs: { href } }] })
        .unsetMark("link");
    chain.run();
    onDone();
  };

  const remove = () => {
    editor.chain().focus().extendMarkRange("link").unsetLink().run();
    onDone();
  };

  return (
    <form onSubmit={submit} className="grid gap-2" noValidate>
      <Label htmlFor={`${id}-url`}>{t.urlLabel}</Label>
      <Input
        id={`${id}-url`}
        type="url"
        inputMode="url"
        autoComplete="url"
        autoFocus
        value={value}
        placeholder={t.urlPlaceholder}
        aria-invalid={error ? true : undefined}
        aria-describedby={`${id}-hint`}
        onChange={(e) => {
          setValue(e.target.value);
          setError(null);
        }}
      />
      <p
        id={`${id}-hint`}
        className={error ? "text-xs text-destructive" : "text-xs text-muted-foreground"}
        role={error ? "alert" : undefined}
      >
        {error ?? (hasSelection || currentHref ? "" : t.selectTextFirst)}
      </p>
      <div className="flex flex-wrap items-center gap-1.5">
        <Button type="submit" size="sm">
          {t.save}
        </Button>
        {currentHref && (
          <>
            <Button type="button" size="sm" variant="ghost" onClick={remove}>
              <Unlink aria-hidden />
              {t.remove}
            </Button>
            <Button asChild size="icon-sm" variant="ghost" className="ml-auto">
              <a href={currentHref} target="_blank" rel="noopener noreferrer" aria-label={t.open} title={t.open}>
                <ExternalLink />
              </a>
            </Button>
          </>
        )}
      </div>
    </form>
  );
}
