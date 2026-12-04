import { Stagger, StaggerItem } from "@/components/motion";
import type { PostSummary } from "@/lib/types";
import { cn } from "@/lib/utils";
import { PostCard } from "./post-card";

/** Mreža kartica; kartice se pojavljuju jedna za drugom pri skrolovanju. */
export function PostGrid({
  posts,
  headingLevel = "h3",
  className,
  priorityCount = 0,
}: {
  posts: PostSummary[];
  headingLevel?: "h2" | "h3";
  className?: string;
  /** Koliko prvih kartica učitava sliku odmah (iznad prevoja). */
  priorityCount?: number;
}) {
  return (
    <Stagger as="ul" className={cn("grid gap-6 sm:grid-cols-2 lg:grid-cols-3", className)}>
      {posts.map((post, i) => (
        <StaggerItem as="li" key={post.id} className="h-full">
          <PostCard post={post} headingLevel={headingLevel} priority={i < priorityCount} />
        </StaggerItem>
      ))}
    </Stagger>
  );
}
