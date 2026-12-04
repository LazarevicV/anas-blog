import Link from "next/link";
import { Container } from "@/components/layout";
import { AuroraBackground } from "@/components/nordic";
import { getLatestPosts, getWordOfToday } from "@/lib/data";
import { siteConfig } from "@/lib/site-config";
import { formatDate } from "@/lib/time";

/** PRIVREMENA početna (Faza 1, provera data sloja). Zamenjuje podagent 1. */
export default async function HomePage() {
  const [posts, word] = await Promise.all([getLatestPosts(6), getWordOfToday()]);
  return (
    <>
      <section className="relative isolate overflow-hidden py-28">
        <AuroraBackground />
        <Container>
          <h1 className="text-5xl text-fjord sm:text-6xl">{siteConfig.name}</h1>
          <p className="mt-4 max-w-prose text-lg text-muted-foreground">{siteConfig.tagline}</p>
          <p className="mt-6 font-heading text-2xl">Æ æ · Ø ø · Å å — Č ć Š ž Đ</p>
        </Container>
      </section>
      <Container className="space-y-6">
        {word ? (
          <p lang="nb" className="font-heading text-xl">
            {word.word} <span className="text-muted-foreground">{word.pronunciation}</span>
          </p>
        ) : null}
        <ul className="space-y-2">
          {posts.map((p) => (
            <li key={p.id}>
              <Link href={`/blog/${p.slug}`} className="text-link underline">
                {p.title}
              </Link>{" "}
              <span className="text-sm text-muted-foreground">{formatDate(p.publishedAt)}</span>
            </li>
          ))}
        </ul>
      </Container>
    </>
  );
}
