import Image from "next/image";
import Link from "next/link";
import { HoverLift } from "@/components/motion";
import { MountainRidge } from "@/components/nordic";
import type { PostSummary } from "@/lib/types";
import { cn } from "@/lib/utils";
import { PostMeta } from "./post-meta";
import { CategoryLink } from "./taxonomy-links";

interface PostCardProps {
  post: PostSummary;
  /** Nivo naslova kartice (h2 na listama bez naslova sekcija, h3 ispod h2). */
  headingLevel?: "h2" | "h3";
  /** Veća kartica (prvi izdvojeni tekst). */
  size?: "default" | "large";
  /** Slika iznad prevoja: učitava se odmah. */
  priority?: boolean;
  className?: string;
}

/**
 * Kartica teksta. Ceo prostor kartice je klikabilan (rastegnut link iz naslova),
 * a link kategorije ostaje zaseban (z-10). Bez slike: diskretni planinski motiv.
 */
export function PostCard({ post, headingLevel = "h3", size = "default", priority = false, className }: PostCardProps) {
  const Heading = headingLevel;
  const large = size === "large";
  return (
    <HoverLift className={cn("h-full", className)}>
      <article
        className={cn(
          "group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-soft transition-shadow duration-300 ease-(--ease-nordic) hover:shadow-lift",
          "focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background",
        )}
      >
        {post.coverImage ? (
          <div className={cn("relative overflow-hidden bg-muted", large ? "aspect-[16/9]" : "aspect-[3/2]")}>
            <Image
              src={post.coverImage.url}
              alt={post.coverImage.alt}
              fill
              priority={priority}
              sizes={large ? "(min-width: 1024px) 66vw, 100vw" : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"}
              placeholder={post.coverImage.blurDataUrl ? "blur" : "empty"}
              blurDataURL={post.coverImage.blurDataUrl ?? undefined}
              className="object-cover transition-transform duration-500 ease-(--ease-nordic) group-hover:scale-[1.03]"
            />
          </div>
        ) : (
          <div
            className={cn(
              "relative overflow-hidden bg-mist/40 dark:bg-mist/50",
              // Velika kartica bez slike: motiv popunjava visinu, bez praznog prostora ispod teksta
              large ? "min-h-32 flex-1 sm:min-h-44" : "h-14",
            )}
            aria-hidden="true"
          >
            <div className="absolute inset-x-0 top-0 h-0.5 bg-aurora opacity-70 transition-opacity duration-300 group-hover:opacity-100" />
            {large ? <div className="absolute inset-0 bg-aurora opacity-[0.12] dark:opacity-[0.18]" /> : null}
            <MountainRidge
              className={cn(
                "absolute inset-x-0 bottom-0 text-mist dark:text-secondary",
                large ? "h-24 text-background/70 dark:text-background/60" : "h-10",
              )}
            />
          </div>
        )}

        <div
          className={cn(
            "flex flex-col gap-3",
            large ? "p-6 sm:p-8" : "p-5 sm:p-6",
            (!large || post.coverImage) && "flex-1",
          )}
        >
          {post.category ? <CategoryLink category={post.category} className="self-start" /> : null}
          <Heading className={cn("leading-snug text-fjord", large ? "text-2xl sm:text-3xl" : "text-xl")}>
            <Link
              href={`/blog/${post.slug}`}
              className="rounded-sm outline-none after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
            >
              <span className="bg-linear-to-r from-aurora-teal to-aurora-violet bg-size-[0%_1px] bg-left-bottom bg-no-repeat transition-[background-size] duration-300 ease-(--ease-nordic) group-hover:bg-size-[100%_1px]">
                {post.title}
              </span>
            </Link>
          </Heading>
          {post.excerpt ? (
            <p className={cn("text-muted-foreground", large ? "line-clamp-4 text-body/relaxed" : "line-clamp-3")}>
              {post.excerpt}
            </p>
          ) : null}
          <PostMeta publishedAt={post.publishedAt} readingTimeMin={post.readingTimeMin} className="mt-auto pt-2" />
        </div>
      </article>
    </HoverLift>
  );
}
