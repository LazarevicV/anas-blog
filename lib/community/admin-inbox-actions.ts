"use server";

import { refresh } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import type { ActionResult } from "@/lib/types";
import { idSchema } from "@/lib/validation/common";
import { failValidation } from "./action-helpers";
import { messageReadSchema } from "./validation";

/** Označi poruku kao pročitanu/nepročitanu. */
export async function setMessageRead(input: { id: string; isRead: boolean }): Promise<ActionResult> {
  await requireAdmin();
  const parsed = messageReadSchema.safeParse(input);
  if (!parsed.success) return failValidation(parsed.error);
  await db.contactMessage.updateMany({ where: { id: parsed.data.id }, data: { isRead: parsed.data.isRead } });
  refresh();
  return { ok: true, data: undefined };
}

export async function deleteMessage(input: { id: string }): Promise<ActionResult> {
  await requireAdmin();
  const parsed = idSchema.safeParse(input.id);
  if (!parsed.success) return failValidation(parsed.error);
  await db.contactMessage.deleteMany({ where: { id: parsed.data } });
  refresh();
  return { ok: true, data: undefined };
}

export async function deleteSubscriber(input: { id: string }): Promise<ActionResult> {
  await requireAdmin();
  const parsed = idSchema.safeParse(input.id);
  if (!parsed.success) return failValidation(parsed.error);
  await db.subscriber.deleteMany({ where: { id: parsed.data } });
  refresh();
  return { ok: true, data: undefined };
}
