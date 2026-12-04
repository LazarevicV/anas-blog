import { z } from "zod";
import { emailSchema, honeypotSchema, idSchema, nameSchema } from "@/lib/validation/common";

/** Uklanja kontrolne znakove (osim novog reda i tab-a) i normalizuje prelome redova. */
export function cleanText(input: string): string {
  return input
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim();
}

const plainText = (min: number, max: number, tooShort: string, tooLong: string) =>
  z.string().transform(cleanText).pipe(z.string().min(min, tooShort).max(max, tooLong));

/** Javni komentar. Honeypot polje se zove `website`. */
export const commentSchema = z.object({
  postId: idSchema,
  postSlug: z.string().trim().min(1).max(200),
  authorName: nameSchema,
  authorEmail: emailSchema,
  body: plainText(3, 2000, "Komentar je prekratak.", "Komentar je predugačak (najviše 2000 znakova)."),
  website: honeypotSchema,
});
export type CommentInput = z.infer<typeof commentSchema>;

export const subscribeSchema = z.object({
  email: emailSchema,
  source: z.string().trim().max(40).optional(),
  website: honeypotSchema,
});

export const contactSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  subject: z
    .string()
    .transform((v) => cleanText(v).replace(/\s+/g, " "))
    .pipe(z.string().max(150, "Tema je predugačka."))
    .optional(),
  message: plainText(
    10,
    5000,
    "Poruka je prekratka (najmanje 10 znakova).",
    "Poruka je predugačka (najviše 5000 znakova).",
  ),
  website: honeypotSchema,
});

export const tokenSchema = z.string().trim().min(10).max(100);

// ─── Admin ────────────────────────────────────────────────────────────────

export const commentStatusSchema = z.enum(["PENDING", "APPROVED", "REJECTED", "SPAM"]);
export const subscriberStatusSchema = z.enum(["PENDING", "ACTIVE", "UNSUBSCRIBED"]);

export const idsSchema = z.array(idSchema).min(1, "Izaberite bar jednu stavku.").max(200);

export const moderateSchema = z.object({
  ids: idsSchema,
  status: commentStatusSchema,
});

export const replySchema = z.object({
  parentId: idSchema,
  body: plainText(1, 2000, "Odgovor je prazan.", "Odgovor je predugačak (najviše 2000 znakova)."),
});

export const messageReadSchema = z.object({ id: idSchema, isRead: z.boolean() });

export const subscriberFilterSchema = z.object({
  status: subscriberStatusSchema.optional().catch(undefined),
  q: z.string().trim().max(100).optional().catch(undefined),
});
