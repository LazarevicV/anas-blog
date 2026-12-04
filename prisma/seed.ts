/**
 * Seed za razvoj: kategorije, tagovi, 5 tekstova, 10 reči dana, demo komentari/pretplatnici/poruka.
 * Idempotentan (upsert po jedinstvenim poljima). Pokretanje: `pnpm db:seed`.
 * Admin nalog se NE pravi sa lozinkom ovde — koristi `pnpm admin:create`.
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../lib/generated/prisma/client";
import { renderPostContent } from "../lib/editor/serialize";
import { belgradeDateKey, dateKeyToDbDate } from "../lib/time";
import { categories, ordlePuzzles, posts, tags, words } from "./seed-content";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
const DAY = 86_400_000;

async function main() {
  // Autorka: placeholder nalog bez lozinke (lozinku postavlja `pnpm admin:create`).
  const authorEmail = (process.env.ADMIN_EMAIL ?? "autorka@example.com").toLowerCase();
  const author = await db.user.upsert({
    where: { email: authorEmail },
    update: {},
    create: { email: authorEmail, name: "[IME]", role: "ADMIN" },
  });

  const cats = new Map<string, string>();
  for (const c of categories) {
    const row = await db.category.upsert({ where: { slug: c.slug }, update: c, create: c });
    cats.set(c.slug, row.id);
  }
  const tagIds = new Map<string, string>();
  for (const t of tags) {
    const row = await db.tag.upsert({ where: { slug: t.slug }, update: t, create: t });
    tagIds.set(t.slug, row.id);
  }

  const now = Date.now();
  const postIds = new Map<string, string>();
  for (const sp of posts) {
    const rendered = renderPostContent(sp.content);
    const data = {
      title: sp.title,
      excerpt: sp.excerpt,
      content: sp.content as object,
      contentHtml: rendered.html,
      contentText: rendered.text,
      toc: rendered.toc as unknown as object,
      wordCount: rendered.wordCount,
      readingTimeMin: rendered.readingTimeMin,
      status: sp.status,
      featured: sp.featured,
      publishedAt: sp.publishedOffsetDays === null ? null : new Date(now + sp.publishedOffsetDays * DAY),
      categoryId: cats.get(sp.category) ?? null,
      authorId: author.id,
    };
    const post = await db.post.upsert({
      where: { locale_slug: { locale: "sr", slug: sp.slug } },
      update: data,
      create: { ...data, slug: sp.slug, locale: "sr" },
    });
    postIds.set(sp.slug, post.id);
    await db.postTag.deleteMany({ where: { postId: post.id } });
    await db.postTag.createMany({
      data: sp.tags.map((slug) => ({ postId: post.id, tagId: tagIds.get(slug)! })),
    });
  }

  // Reči dana: prvih 5 zakazano za dane oko današnjeg (Europe/Belgrade), ostale u rotaciji.
  for (const [idx, w] of words.entries()) {
    const desiredDate = idx < 5 ? dateKeyToDbDate(belgradeDateKey(new Date(now + (idx - 3) * DAY))) : null;
    const existing = await db.wordOfTheDay.findFirst({ where: { word: w.word } });
    if (existing) {
      await db.wordOfTheDay.update({ where: { id: existing.id }, data: w });
    } else {
      const dateTaken = desiredDate
        ? await db.wordOfTheDay.findUnique({ where: { featuredOn: desiredDate }, select: { id: true } })
        : null;
      await db.wordOfTheDay.create({ data: { ...w, featuredOn: dateTaken ? null : desiredDate } });
    }
  }

  // Ordle zagonetke: prvih 4 zakazano oko današnjeg dana (indeks 0 = danas), ostale u rotaciji.
  for (const [idx, p] of ordlePuzzles.entries()) {
    const desiredDate = idx < 4 ? dateKeyToDbDate(belgradeDateKey(new Date(now + idx * DAY))) : null;
    const existing = await db.ordlePuzzle.findFirst({ where: { word: p.word } });
    if (existing) {
      await db.ordlePuzzle.update({ where: { id: existing.id }, data: p });
    } else {
      const dateTaken = desiredDate
        ? await db.ordlePuzzle.findUnique({ where: { featuredOn: desiredDate }, select: { id: true } })
        : null;
      await db.ordlePuzzle.create({ data: { ...p, featuredOn: dateTaken ? null : desiredDate } });
    }
  }

  // Demo komentari (izmišljeni posetioci, jasno označeni) na tekstu o koselig.
  const koseligId = postIds.get("koselig-rec-koju-je-tesko-prevesti")!;
  if ((await db.comment.count({ where: { postId: koseligId } })) === 0) {
    const approved = await db.comment.create({
      data: {
        postId: koseligId,
        authorName: "Demo posetilac",
        authorEmail: "demo1@example.com",
        body: "[DEMO KOMENTAR] Odličan tekst! Da li se koselig koristi i za ljude?",
        status: "APPROVED",
        moderatedAt: new Date(),
      },
    });
    await db.comment.create({
      data: {
        postId: koseligId,
        parentId: approved.id,
        authorName: "[IME]",
        authorEmail: authorEmail,
        body: "[DEMO ODGOVOR] Može — za osobu se kaže da je koselig kad je prijatna za druženje.",
        status: "APPROVED",
        isAuthor: true,
        moderatedAt: new Date(),
      },
    });
    await db.comment.create({
      data: {
        postId: koseligId,
        authorName: "Demo posetilac 2",
        authorEmail: "demo2@example.com",
        body: "[DEMO KOMENTAR] Ovaj komentar čeka odobrenje.",
        status: "PENDING",
      },
    });
  }

  for (const [email, status] of [
    ["demo.pretplatnik@example.com", "ACTIVE"],
    ["demo.ceka@example.com", "PENDING"],
  ] as const) {
    await db.subscriber.upsert({
      where: { email },
      update: {},
      create: { email, status, source: "seed", confirmedAt: status === "ACTIVE" ? new Date() : null },
    });
  }

  if ((await db.contactMessage.count()) === 0) {
    await db.contactMessage.create({
      data: {
        name: "Demo posetilac",
        email: "demo1@example.com",
        subject: "[DEMO] Pitanje o kursu",
        message: "[DEMO PORUKA] Ovo je primer poruke iz kontakt forme.",
      },
    });
  }

  console.log(
    `Seed gotov: ${posts.length} tekstova, ${categories.length} kategorija, ${tags.length} tagova, ${words.length} reči, ${ordlePuzzles.length} Ordle zagonetki.`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
