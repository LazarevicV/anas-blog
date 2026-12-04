/**
 * Ponovo generiše contentHtml/contentText/toc/wordCount/readingTimeMin za SVE tekstove
 * iz Tiptap JSON-a (posle izmene serializera/sanitizera). Pokretanje: `pnpm content:rebuild`.
 */
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../lib/generated/prisma/client";
import { renderPostContent } from "../lib/editor/serialize";
import type { TiptapDoc } from "../lib/types/editor";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });

async function main() {
  const all = await db.post.findMany({ select: { id: true, slug: true, content: true } });
  for (const p of all) {
    const r = renderPostContent(p.content as unknown as TiptapDoc);
    await db.post.update({
      where: { id: p.id },
      data: {
        contentHtml: r.html,
        contentText: r.text,
        toc: r.toc as unknown as object,
        wordCount: r.wordCount,
        readingTimeMin: r.readingTimeMin,
      },
    });
    console.log(`✓ ${p.slug}`);
  }
  console.log(`Gotovo: ${all.length} tekstova.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
