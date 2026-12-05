/** Zod šeme za admin forme i akcije (podagent 3). Svaka server akcija validira ulaz ovde. */
import { z } from "zod";
import { isValidNorwegianWord, normalizeNorwegianWord, ORDLE_MAX_LENGTH, ORDLE_MIN_LENGTH } from "@/lib/ordle/game";
import { idSchema, slugSchema } from "@/lib/validation/common";

export const POST_STATUSES = ["DRAFT", "PUBLISHED", "SCHEDULED", "ARCHIVED"] as const;
export const postStatusSchema = z.enum(POST_STATUSES);

export const SEO_TITLE_RECOMMENDED = 60;
export const SEO_DESCRIPTION_RECOMMENDED = 160;
/** Najveća veličina Tiptap JSON-a (bajtova) koju server prihvata. */
export const MAX_CONTENT_BYTES = 2_000_000;

const optionalText = (max: number, message?: string) =>
  z
    .string()
    .trim()
    .max(max, message ?? `Najviše ${max} karaktera.`)
    .transform((v) => (v === "" ? null : v))
    .nullable()
    .optional()
    .transform((v) => v ?? null);

const optionalId = z
  .string()
  .trim()
  .max(40)
  .nullable()
  .optional()
  .transform((v) => (v ? v : null));

export const httpUrlSchema = z
  .string()
  .trim()
  .max(2000)
  .url("Unesite ispravan URL.")
  .refine((v) => /^https?:\/\//i.test(v), "URL mora počinjati sa http:// ili https://.");

/** Tiptap dokument: samo struktura se proverava; HTML se uvek generiše na serveru. */
export const tiptapDocSchema = z
  .object({ type: z.literal("doc"), content: z.array(z.record(z.string(), z.unknown())).optional() })
  .passthrough()
  .refine((d) => JSON.stringify(d).length <= MAX_CONTENT_BYTES, "Sadržaj je prevelik.");

/** "YYYY-MM-DDTHH:mm" iz <input type="datetime-local"> (beogradsko vreme). */
export const localDateTimeSchema = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/, "Unesite datum i vreme.");

const postFields = {
  title: z.string().trim().min(1, "Naslov je obavezan.").max(200, "Naslov je predugačak (najviše 200)."),
  slug: slugSchema,
  excerpt: z.string().trim().max(500, "Kratak opis može imati najviše 500 karaktera.").default(""),
  content: tiptapDocSchema,
  coverImageId: optionalId,
  categoryId: optionalId,
  tagIds: z.array(idSchema).max(30, "Najviše 30 tagova.").default([]),
  seoTitle: optionalText(120, "SEO naslov može imati najviše 120 karaktera."),
  seoDescription: optionalText(320, "SEO opis može imati najviše 320 karaktera."),
  canonicalUrl: z
    .union([z.literal(""), httpUrlSchema])
    .nullable()
    .optional()
    .transform((v) => (v ? v : null)),
  noIndex: z.boolean().default(false),
  featured: z.boolean().default(false),
};

/** Puno čuvanje (dugme „Sačuvaj" / „Objavi" / „Ažuriraj"). */
export const savePostSchema = z.object({
  id: idSchema.optional(),
  ...postFields,
  status: postStatusSchema,
  /** Samo za SCHEDULED. */
  scheduledAt: z.string().trim().optional().nullable(),
});
export type SavePostInput = z.input<typeof savePostSchema>;
export type SavePostData = z.output<typeof savePostSchema>;

/**
 * Autosave: blaža pravila (naslov sme biti prazan, slug se proverava posebno).
 * Za NACRT/ARHIVU se upisuje u Post, za OBJAVLJEN/ZAKAZAN tekst u PostRevision.
 */
export const autosavePostSchema = z.object({
  id: idSchema.optional(),
  title: z.string().trim().max(200, "Naslov je predugačak (najviše 200)."),
  slug: z.string().trim().max(100).default(""),
  excerpt: z.string().trim().max(500).default(""),
  content: tiptapDocSchema,
  coverImageId: optionalId,
  categoryId: optionalId,
  tagIds: z.array(idSchema).max(30).default([]),
  seoTitle: optionalText(120),
  seoDescription: optionalText(320),
  canonicalUrl: z
    .union([z.literal(""), httpUrlSchema])
    .nullable()
    .optional()
    .catch(null)
    .transform((v) => (v ? v : null)),
  noIndex: z.boolean().default(false),
  featured: z.boolean().default(false),
});
export type AutosavePostInput = z.input<typeof autosavePostSchema>;

export const postListQuerySchema = z.object({
  status: z
    .union([postStatusSchema, z.literal("ALL")])
    .catch("ALL")
    .default("ALL"),
  q: z.string().trim().max(100).catch("").default(""),
  page: z.coerce.number().int().min(1).max(10_000).catch(1).default(1),
});

export const categorySchema = z.object({
  id: idSchema.optional(),
  name: z.string().trim().min(1, "Naziv je obavezan.").max(80, "Naziv je predugačak."),
  slug: slugSchema,
  description: optionalText(500, "Opis može imati najviše 500 karaktera."),
  sortOrder: z.coerce.number().int("Redosled mora biti ceo broj.").min(-1000).max(1000).default(0),
});

export const tagSchema = z.object({
  id: idSchema.optional(),
  name: z.string().trim().min(1, "Naziv je obavezan.").max(60, "Naziv je predugačak."),
  slug: slugSchema,
});

export const quickTagSchema = z.object({
  name: z.string().trim().min(1, "Naziv je obavezan.").max(60, "Naziv je predugačak."),
});

export const GENDERS = ["en", "ei", "et"] as const;

export const wordSchema = z.object({
  id: idSchema.optional(),
  word: z.string().trim().min(1, "Reč je obavezna.").max(80),
  pronunciation: z.string().trim().min(1, "Izgovor je obavezan.").max(120),
  partOfSpeech: optionalText(40),
  gender: z
    .union([z.enum(GENDERS), z.literal("")])
    .optional()
    .nullable()
    .transform((v) => (v ? v : null)),
  translation: z.string().trim().min(1, "Prevod je obavezan.").max(200),
  exampleNo: z.string().trim().min(1, "Primer je obavezan.").max(500),
  exampleSr: z.string().trim().min(1, "Prevod primera je obavezan.").max(500),
  note: optionalText(1000),
  audioUrl: z
    .union([z.literal(""), httpUrlSchema])
    .nullable()
    .optional()
    .transform((v) => (v ? v : null)),
  /** "YYYY-MM-DD" (beogradski dan) ili prazno = rotacija. */
  featuredOn: z
    .union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Neispravan datum.")])
    .nullable()
    .optional()
    .transform((v) => (v ? v : null)),
});

export const ordlePuzzleSchema = z.object({
  id: idSchema.optional(),
  word: z
    .string()
    .transform(normalizeNorwegianWord)
    .refine(
      (v) => isValidNorwegianWord(v, ORDLE_MIN_LENGTH, ORDLE_MAX_LENGTH),
      `Reč mora imati ${ORDLE_MIN_LENGTH}–${ORDLE_MAX_LENGTH} norveških slova (a–z, æ, ø, å), bez razmaka.`,
    ),
  pronunciation: optionalText(120),
  partOfSpeech: optionalText(40),
  gender: z
    .union([z.enum(GENDERS), z.literal("")])
    .optional()
    .nullable()
    .transform((v) => (v ? v : null)),
  translation: z.string().trim().min(1, "Prevod je obavezan.").max(200),
  hint: optionalText(240),
  exampleNo: optionalText(500),
  exampleSr: optionalText(500),
  note: optionalText(1000),
  audioUrl: z
    .union([z.literal(""), httpUrlSchema])
    .nullable()
    .optional()
    .transform((v) => (v ? v : null)),
  /** "YYYY-MM-DD" (beogradski dan) ili prazno = rotacija. */
  featuredOn: z
    .union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Neispravan datum.")])
    .nullable()
    .optional()
    .transform((v) => (v ? v : null)),
});

export const mediaUpdateSchema = z.object({
  id: idSchema,
  alt: z.string().trim().max(300, "Alt tekst može imati najviše 300 karaktera."),
  caption: optionalText(500),
});

export const mediaListQuerySchema = z.object({
  q: z.string().trim().max(100).catch("").default(""),
  page: z.coerce.number().int().min(1).max(10_000).catch(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(60).catch(24).default(24),
});

export const newsletterSchema = z
  .object({
    subject: z.string().trim().min(3, "Naslov pisma je obavezan.").max(150, "Naslov može imati najviše 150 karaktera."),
    intro: optionalText(3000, "Uvod može imati najviše 3000 karaktera."),
    postId: z
      .union([idSchema, z.literal("")])
      .nullable()
      .optional()
      .transform((v) => (v ? v : null)),
    includeWords: z.boolean(),
  })
  .refine((v) => v.postId || v.includeWords || v.intro, {
    message: "Pismo je prazno: izaberite tekst, uključite Reči nedelje ili napišite uvod.",
    path: ["postId"],
  });
export type NewsletterInput = z.infer<typeof newsletterSchema>;
