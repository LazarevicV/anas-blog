"use client";

import type { Editor } from "@tiptap/react";
import { Table } from "lucide-react";
import { Fragment } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ToolButton } from "@/components/editor/toolbar/tool-button";
import { editorText } from "@/lib/i18n/sr/editor";

const t = editorText.table;
type Chain = ReturnType<Editor["chain"]>;

export function TableMenu({ editor, inTable, disabled }: { editor: Editor; inTable: boolean; disabled?: boolean }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild disabled={disabled}>
        <ToolButton label={editorText.insert.table} active={inTable}>
          <Table />
        </ToolButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-auto min-w-56" onCloseAutoFocus={(e) => e.preventDefault()}>
        {/* Sadržaj se renderuje tek kad je meni otvoren, pa editor.can() odgovara trenutnoj selekciji. */}
        <TableActions editor={editor} inTable={inTable} />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function TableActions({ editor, inTable }: { editor: Editor; inTable: boolean }) {
  const run = (fn: (c: Chain) => Chain) => () => fn(editor.chain().focus()).run();
  const can = editor.can();
  const items: {
    label: string;
    action: () => void;
    enabled: boolean;
    destructive?: boolean;
    separatorBefore?: boolean;
  }[] = [
    { label: t.addRowBefore, action: run((c) => c.addRowBefore()), enabled: can.addRowBefore() },
    { label: t.addRowAfter, action: run((c) => c.addRowAfter()), enabled: can.addRowAfter() },
    { label: t.deleteRow, action: run((c) => c.deleteRow()), enabled: can.deleteRow() },
    {
      label: t.addColumnBefore,
      action: run((c) => c.addColumnBefore()),
      enabled: can.addColumnBefore(),
      separatorBefore: true,
    },
    { label: t.addColumnAfter, action: run((c) => c.addColumnAfter()), enabled: can.addColumnAfter() },
    { label: t.deleteColumn, action: run((c) => c.deleteColumn()), enabled: can.deleteColumn() },
    {
      label: t.toggleHeaderRow,
      action: run((c) => c.toggleHeaderRow()),
      enabled: can.toggleHeaderRow(),
      separatorBefore: true,
    },
    { label: t.toggleHeaderColumn, action: run((c) => c.toggleHeaderColumn()), enabled: can.toggleHeaderColumn() },
    { label: t.mergeCells, action: run((c) => c.mergeCells()), enabled: can.mergeCells(), separatorBefore: true },
    { label: t.splitCell, action: run((c) => c.splitCell()), enabled: can.splitCell() },
    {
      label: t.deleteTable,
      action: run((c) => c.deleteTable()),
      enabled: can.deleteTable(),
      destructive: true,
      separatorBefore: true,
    },
  ];

  return (
    <>
      <DropdownMenuItem
        disabled={inTable}
        onSelect={run((c) => c.insertTable({ rows: 3, cols: 3, withHeaderRow: true }))}
      >
        {t.insert}
      </DropdownMenuItem>
      {items.map((item) => (
        <Fragment key={item.label}>
          {item.separatorBefore && <DropdownMenuSeparator />}
          <DropdownMenuItem
            disabled={!inTable || !item.enabled}
            variant={item.destructive ? "destructive" : "default"}
            onSelect={item.action}
          >
            {item.label}
          </DropdownMenuItem>
        </Fragment>
      ))}
    </>
  );
}
