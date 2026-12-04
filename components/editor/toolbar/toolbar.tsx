"use client";

import { useEditorState, type Editor } from "@tiptap/react";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  BookOpenText,
  Code,
  Italic,
  List,
  ListOrdered,
  ListTodo,
  Minus,
  Quote,
  Redo2,
  SquareCode,
  Strikethrough,
  Subscript,
  Superscript,
  Underline,
  Undo2,
} from "lucide-react";
import { Toolbar as ToolbarPrimitive } from "radix-ui";
import { BlockMenu } from "@/components/editor/toolbar/block-menu";
import { ColorMenu } from "@/components/editor/toolbar/color-menu";
import { ImageButton } from "@/components/editor/toolbar/image-button";
import { LinkPopover } from "@/components/editor/toolbar/link-popover";
import { TableMenu } from "@/components/editor/toolbar/table-menu";
import { ToolbarDivider, ToolbarGroup, ToolButton } from "@/components/editor/toolbar/tool-button";
import { YoutubeDialog } from "@/components/editor/toolbar/youtube-dialog";
import type { ShortcutKey } from "@/components/editor/shortcuts";
import { HEADING_LEVELS, type TextAlignment } from "@/lib/editor/schema";
import { editorText } from "@/lib/i18n/sr/editor";
import type { UploadedImage } from "@/lib/types/editor";
import { cn } from "@/lib/utils";

const SPECIAL_CHARS = ["æ", "ø", "å", "Æ", "Ø", "Å"] as const;

type MarkName = "bold" | "italic" | "underline" | "strike" | "superscript" | "subscript" | "code";
const MARKS: { name: MarkName; label: string; shortcut: ShortcutKey; Icon: typeof Bold }[] = [
  { name: "bold", label: editorText.marks.bold, shortcut: "bold", Icon: Bold },
  { name: "italic", label: editorText.marks.italic, shortcut: "italic", Icon: Italic },
  { name: "underline", label: editorText.marks.underline, shortcut: "underline", Icon: Underline },
  { name: "strike", label: editorText.marks.strike, shortcut: "strike", Icon: Strikethrough },
  { name: "superscript", label: editorText.marks.superscript, shortcut: "superscript", Icon: Superscript },
  { name: "subscript", label: editorText.marks.subscript, shortcut: "subscript", Icon: Subscript },
  { name: "code", label: editorText.marks.code, shortcut: "code", Icon: Code },
];

const ALIGNS: { value: TextAlignment; label: string; shortcut: ShortcutKey; Icon: typeof AlignLeft }[] = [
  { value: "left", label: editorText.align.left, shortcut: "alignLeft", Icon: AlignLeft },
  { value: "center", label: editorText.align.center, shortcut: "alignCenter", Icon: AlignCenter },
  { value: "right", label: editorText.align.right, shortcut: "alignRight", Icon: AlignRight },
  { value: "justify", label: editorText.align.justify, shortcut: "alignJustify", Icon: AlignJustify },
];

const toggleMark = (editor: Editor, name: MarkName) => {
  const chain = editor.chain().focus();
  const commands = {
    bold: () => chain.toggleBold(),
    italic: () => chain.toggleItalic(),
    underline: () => chain.toggleUnderline(),
    strike: () => chain.toggleStrike(),
    superscript: () => chain.toggleSuperscript(),
    subscript: () => chain.toggleSubscript(),
    code: () => chain.toggleCode(),
  };
  commands[name]().run();
};

export interface EditorToolbarProps {
  editor: Editor;
  linkOpen: boolean;
  onLinkOpenChange: (open: boolean) => void;
  onOpenGlossary: () => void;
  onPickImage?: () => Promise<UploadedImage | null>;
  onError: (message: string) => void;
  className?: string;
}

export function EditorToolbar({
  editor,
  linkOpen,
  onLinkOpenChange,
  onOpenGlossary,
  onPickImage,
  onError,
  className,
}: EditorToolbarProps) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => {
      const level = HEADING_LEVELS.find((l) => e.isActive("heading", { level: l }));
      return {
        editable: e.isEditable,
        canUndo: e.can().undo(),
        canRedo: e.can().redo(),
        block: level ? `h${level}` : "paragraph",
        marks: Object.fromEntries(MARKS.map((m) => [m.name, e.isActive(m.name)])) as Record<MarkName, boolean>,
        align: (ALIGNS.find((a) => e.isActive({ textAlign: a.value }))?.value ?? null) as TextAlignment | null,
        color: (e.getAttributes("textStyle").color as string | undefined) ?? null,
        highlight: e.isActive("highlight") ? ((e.getAttributes("highlight").color as string | undefined) ?? "") : null,
        bulletList: e.isActive("bulletList"),
        orderedList: e.isActive("orderedList"),
        taskList: e.isActive("taskList"),
        link: e.isActive("link"),
        blockquote: e.isActive("blockquote"),
        codeBlock: e.isActive("codeBlock"),
        inTable: e.isActive("table"),
      };
    },
  });

  const disabled = !s.editable;
  const run = (fn: (c: ReturnType<Editor["chain"]>) => ReturnType<Editor["chain"]>) => () =>
    fn(editor.chain().focus()).run();

  return (
    <ToolbarPrimitive.Root
      aria-label={editorText.toolbarLabel}
      aria-controls={editor.view.dom.id || undefined}
      loop
      className={cn(
        "sticky top-(--editor-sticky-top,0px) z-20 flex [scrollbar-width:thin] items-center gap-0.5 overflow-x-auto overscroll-x-contain border-b bg-card/95 px-1.5 py-1 supports-backdrop-filter:bg-card/80 supports-backdrop-filter:backdrop-blur-md md:flex-wrap md:overflow-visible",
        className,
      )}
    >
      <ToolbarGroup label={editorText.groups.history}>
        <ToolButton
          label={editorText.history.undo}
          shortcut="undo"
          disabled={disabled || !s.canUndo}
          onClick={run((c) => c.undo())}
        >
          <Undo2 />
        </ToolButton>
        <ToolButton
          label={editorText.history.redo}
          shortcut="redo"
          disabled={disabled || !s.canRedo}
          onClick={run((c) => c.redo())}
        >
          <Redo2 />
        </ToolButton>
      </ToolbarGroup>
      <ToolbarDivider />

      <ToolbarGroup label={editorText.groups.block}>
        <BlockMenu editor={editor} current={s.block} disabled={disabled} />
      </ToolbarGroup>
      <ToolbarDivider />

      <ToolbarGroup label={editorText.groups.marks}>
        {MARKS.map(({ name, label, shortcut, Icon }) => (
          <ToolButton
            key={name}
            label={label}
            shortcut={shortcut}
            active={s.marks[name]}
            disabled={disabled}
            onClick={() => toggleMark(editor, name)}
          >
            <Icon />
          </ToolButton>
        ))}
      </ToolbarGroup>
      <ToolbarDivider />

      <ToolbarGroup label={editorText.groups.colors}>
        <ColorMenu editor={editor} kind="text" current={s.color} disabled={disabled} />
        <ColorMenu editor={editor} kind="highlight" current={s.highlight} disabled={disabled} />
      </ToolbarGroup>
      <ToolbarDivider />

      <ToolbarGroup label={editorText.groups.align}>
        {ALIGNS.map(({ value, label, shortcut, Icon }) => (
          <ToolButton
            key={value}
            label={label}
            shortcut={shortcut}
            active={s.align === value}
            disabled={disabled}
            onClick={run((c) => (s.align === value && value !== "left" ? c.unsetTextAlign() : c.setTextAlign(value)))}
          >
            <Icon />
          </ToolButton>
        ))}
      </ToolbarGroup>
      <ToolbarDivider />

      <ToolbarGroup label={editorText.groups.lists}>
        <ToolButton
          label={editorText.lists.bullet}
          shortcut="bulletList"
          active={s.bulletList}
          disabled={disabled}
          onClick={run((c) => c.toggleBulletList())}
        >
          <List />
        </ToolButton>
        <ToolButton
          label={editorText.lists.ordered}
          shortcut="orderedList"
          active={s.orderedList}
          disabled={disabled}
          onClick={run((c) => c.toggleOrderedList())}
        >
          <ListOrdered />
        </ToolButton>
        <ToolButton
          label={editorText.lists.task}
          shortcut="taskList"
          active={s.taskList}
          disabled={disabled}
          onClick={run((c) => c.toggleTaskList())}
        >
          <ListTodo />
        </ToolButton>
      </ToolbarGroup>
      <ToolbarDivider />

      <ToolbarGroup label={editorText.groups.insert}>
        <LinkPopover
          editor={editor}
          open={linkOpen}
          onOpenChange={onLinkOpenChange}
          active={s.link}
          disabled={disabled}
        />
        <ToolButton
          label={editorText.insert.blockquote}
          shortcut="blockquote"
          active={s.blockquote}
          disabled={disabled}
          onClick={run((c) => c.toggleBlockquote())}
        >
          <Quote />
        </ToolButton>
        <ToolButton
          label={editorText.insert.codeBlock}
          shortcut="codeBlock"
          active={s.codeBlock}
          disabled={disabled}
          onClick={run((c) => c.toggleCodeBlock())}
        >
          <SquareCode />
        </ToolButton>
        <ToolButton
          label={editorText.insert.horizontalRule}
          disabled={disabled}
          onClick={run((c) => c.setHorizontalRule())}
        >
          <Minus />
        </ToolButton>
        <ImageButton editor={editor} onPickImage={onPickImage} onError={onError} disabled={disabled} />
        <YoutubeDialog editor={editor} disabled={disabled} />
        <ToolButton label={editorText.insert.glossary} disabled={disabled} onClick={onOpenGlossary}>
          <BookOpenText />
        </ToolButton>
        <TableMenu editor={editor} inTable={s.inTable} disabled={disabled} />
      </ToolbarGroup>
      <ToolbarDivider />

      <ToolbarGroup label={editorText.groups.special} className="pr-1">
        {SPECIAL_CHARS.map((ch) => (
          <ToolButton
            key={ch}
            label={editorText.special.insert(ch)}
            disabled={disabled}
            lang="nb"
            className="font-heading text-base text-foreground md:w-7"
            onClick={run((c) => c.insertContent(ch))}
          >
            {ch}
          </ToolButton>
        ))}
      </ToolbarGroup>
    </ToolbarPrimitive.Root>
  );
}
