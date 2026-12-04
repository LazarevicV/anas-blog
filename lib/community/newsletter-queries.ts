import "server-only";
import { db } from "@/lib/db";

/** Za potvrdu/odjavu: stanje tokena bez otkrivanja podataka. */
export async function getConfirmTokenState(token: string): Promise<"pending" | "active" | "invalid"> {
  if (token.length < 10 || token.length > 100) return "invalid";
  const sub = await db.subscriber.findUnique({ where: { confirmToken: token }, select: { status: true } });
  if (!sub || sub.status === "UNSUBSCRIBED") return "invalid";
  return sub.status === "ACTIVE" ? "active" : "pending";
}

export async function getUnsubscribeTokenState(token: string): Promise<"subscribed" | "unsubscribed" | "invalid"> {
  if (token.length < 10 || token.length > 100) return "invalid";
  const sub = await db.subscriber.findUnique({ where: { unsubscribeToken: token }, select: { status: true } });
  if (!sub) return "invalid";
  return sub.status === "UNSUBSCRIBED" ? "unsubscribed" : "subscribed";
}
