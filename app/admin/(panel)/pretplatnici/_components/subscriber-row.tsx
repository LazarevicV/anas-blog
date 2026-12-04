"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { deleteSubscriber } from "@/lib/community/admin-inbox-actions";
import { communityText } from "@/lib/i18n/sr/community";
import { cn } from "@/lib/utils";

const t = communityText.admin.subscribers;

export function SubscriberRow(props: {
  id: string;
  email: string;
  status: "PENDING" | "ACTIVE" | "UNSUBSCRIBED";
  statusLabel: string;
  source: string | null;
  createdAt: string;
  confirmedAt: string | null;
}) {
  const [pending, startTransition] = useTransition();

  function remove() {
    if (!window.confirm(t.confirmDelete)) return;
    startTransition(async () => {
      const res = await deleteSubscriber({ id: props.id });
      if (res.ok) toast.success("Obrisano.");
      else toast.error(res.error);
    });
  }

  return (
    <tr className={cn(pending && "opacity-50")}>
      <td className="px-4 py-3 break-all">{props.email}</td>
      <td className="px-4 py-3">
        <span
          className={cn(
            "inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
            props.status === "ACTIVE" && "bg-success/15 text-success",
            props.status === "PENDING" && "bg-warning/15 text-warning",
            props.status === "UNSUBSCRIBED" && "bg-muted text-muted-foreground",
          )}
        >
          {props.statusLabel}
        </span>
      </td>
      <td className="hidden px-4 py-3 text-muted-foreground sm:table-cell">{props.source ?? "—"}</td>
      <td className="hidden px-4 py-3 whitespace-nowrap text-muted-foreground md:table-cell">{props.createdAt}</td>
      <td className="hidden px-4 py-3 whitespace-nowrap text-muted-foreground lg:table-cell">
        {props.confirmedAt ?? "—"}
      </td>
      <td className="px-4 py-3 text-right">
        <Button
          size="sm"
          variant="destructive"
          className="h-9"
          disabled={pending}
          onClick={remove}
          aria-label={`${t.delete}: ${props.email}`}
        >
          {t.delete}
        </Button>
      </td>
    </tr>
  );
}
