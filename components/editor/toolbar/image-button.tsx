"use client";

import type { Editor } from "@tiptap/react";
import { ImagePlus } from "lucide-react";
import { useRef } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ToolButton } from "@/components/editor/toolbar/tool-button";
import { attrsFromUploaded, insertImageFiles } from "@/components/editor/upload";
import { editorText } from "@/lib/i18n/sr/editor";
import type { UploadedImage } from "@/lib/types/editor";

interface ImageButtonProps {
  editor: Editor;
  onPickImage?: () => Promise<UploadedImage | null>;
  onError: (message: string) => void;
  disabled?: boolean;
}

/** Ubacivanje slike: upload fajla, a ako postoji onPickImage i izbor iz medijske biblioteke. */
export function ImageButton({ editor, onPickImage, onError, disabled }: ImageButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const pickFromLibrary = async () => {
    if (!onPickImage) return;
    try {
      const picked = await onPickImage();
      if (picked) editor.chain().focus().insertImage(attrsFromUploaded(picked)).run();
      else editor.commands.focus();
    } catch (error) {
      onError(error instanceof Error ? error.message : editorText.image.uploadFailed);
    }
  };

  const fileInput = (
    <input
      ref={inputRef}
      type="file"
      accept="image/*"
      multiple
      hidden
      tabIndex={-1}
      onChange={(e) => {
        const files = e.target.files;
        if (files?.length) insertImageFiles(editor, Array.from(files));
        e.target.value = "";
      }}
    />
  );

  if (!onPickImage) {
    return (
      <>
        <ToolButton label={editorText.insert.uploadImage} disabled={disabled} onClick={() => inputRef.current?.click()}>
          <ImagePlus />
        </ToolButton>
        {fileInput}
      </>
    );
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild disabled={disabled}>
          <ToolButton label={editorText.insert.image}>
            <ImagePlus />
          </ToolButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-auto min-w-48" onCloseAutoFocus={(e) => e.preventDefault()}>
          <DropdownMenuItem onSelect={() => inputRef.current?.click()}>
            {editorText.insert.uploadImage}
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => void pickFromLibrary()}>{editorText.insert.pickImage}</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {fileInput}
    </>
  );
}
