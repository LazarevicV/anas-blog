import { ArrowLeft, EyeOff } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PostContent } from "@/components/editor/post-content";
import { renderPostContent } from "@/components/editor/server";
import { Container } from "@/components/layout";
import { Skeleton } from "@/components/ui/skeleton";
import { statusBadge } from "@/lib/admin/post-status";
import { getPendingRevision } from "@/lib/admin/posts";
import { requireAdmin } from "@/lib/auth";
import { isPostPublic } from "@/lib/data";
import { db } from "@/lib/db";
import { formatDate, toIsoString } from "@/lib/time";
import type { TiptapDoc } from "@/lib/types";

export const metadata: Metadata = { title: "Pregled teksta" };

async function Preview({ params }: { params: PageProps<"/admin/tekstovi/[id]/pregled">["params"] }) {
  await requireAdmin();
  const { id } = await params;
  if (id.length > 40) notFound();
  const post = await db.post.findUnique({
    where: { id },
    include: {
      coverImage: true,
      category: { select: { name: true } },
      tags: { select: { tag: { select: { id: true, name: true } } }, orderBy: { tag: { name: "asc" } } },
    },
  });
  if (!post) notFound();

  // Najnovija verzija: nepublikovana AUTOSAVE revizija (ako je novija) ili sam tekst.
  const revision = await getPendingRevision(post);
  const title = revision?.title ?? post.title;
  const excerpt = revision?.excerpt ?? post.excerpt;
  const rendered = revision
    ? renderPostContent(revision.content as unknown as TiptapDoc)
    : { html: post.contentHtml, readingTimeMin: post.readingTimeMin };
  const now = new Date();
  const isPublic = isPostPublic(post, now);
  const badge = statusBadge(post, (d) => formatDate(d, "dateTime"), now);
  const shownDate = post.publishedAt ?? post.updatedAt;

  return (
    <>
      <div className="sticky top-0 z-40 border-b border-warning/30 bg-warning/15 backdrop-blur-md" role="note">
        <Container className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
          <p className="flex items-center gap-2 font-medium">
            <EyeOff className="size-4 text-warning" aria-hidden />
            {isPublic && !revision
              ? "Pregled — ova verzija je javna"
              : `Pregled — nije objavljeno${revision ? " (automatski sačuvane izmene)" : ""}`}
            <span className="font-normal text-muted-foreground">· {badge.label}</span>
          </p>
          <Link
            href={`/admin/tekstovi/${post.id}`}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-md px-2 underline-offset-4 hover:underline"
          >
            <ArrowLeft className="size-4" /> Nazad na izmenu
          </Link>
        </Container>
      </div>
      <main id="sadrzaj" className="flex-1 py-10 sm:py-16">
        <article>
          <Container size="prose">
            <header className="mb-8">
              {post.category ? (
                <p className="mb-3 text-sm font-medium tracking-wide text-link uppercase">{post.category.name}</p>
              ) : null}
              <h1 className="font-heading text-4xl text-balance text-fjord sm:text-5xl">{title || "(bez naslova)"}</h1>
              {excerpt ? <p className="mt-4 text-lg text-muted-foreground">{excerpt}</p> : null}
              <p className="mt-5 text-sm text-muted-foreground">
                <time dateTime={toIsoString(shownDate)}>{formatDate(shownDate)}</time> · {rendered.readingTimeMin} min
                čitanja
              </p>
              {post.tags.length ? (
                <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Tagovi">
                  {post.tags.map(({ tag }) => (
                    <li key={tag.id} className="rounded-full border px-2.5 py-0.5 text-xs text-muted-foreground">
                      #{tag.name}
                    </li>
                  ))}
                </ul>
              ) : null}
            </header>
          </Container>
          {post.coverImage ? (
            <Container size="wide" className="mb-10">
              <figure>
                <Image
                  src={post.coverImage.url}
                  alt={post.coverImage.alt}
                  width={post.coverImage.width}
                  height={post.coverImage.height}
                  sizes="(min-width: 1280px) 1200px, 100vw"
                  priority
                  className="mx-auto max-h-[70vh] w-auto rounded-2xl object-cover shadow-soft"
                  placeholder={post.coverImage.blurDataUrl ? "blur" : "empty"}
                  blurDataURL={post.coverImage.blurDataUrl ?? undefined}
                />
                {post.coverImage.caption ? (
                  <figcaption className="mt-2 text-center text-sm text-muted-foreground">
                    {post.coverImage.caption}
                  </figcaption>
                ) : null}
              </figure>
            </Container>
          ) : null}
          <Container size="prose">
            <PostContent html={rendered.html} />
          </Container>
        </article>
      </main>
    </>
  );
}

export default function PostPreviewPage(props: PageProps<"/admin/tekstovi/[id]/pregled">) {
  return (
    <Suspense
      fallback={
        <Container size="prose" className="space-y-4 py-16" aria-busy="true">
          <Skeleton className="h-12 w-3/4" />
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="h-96 w-full" />
        </Container>
      }
    >
      <Preview params={props.params} />
    </Suspense>
  );
}
