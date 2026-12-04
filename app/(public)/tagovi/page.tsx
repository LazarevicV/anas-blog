import type { Metadata } from "next";
import { Container } from "@/components/layout";
import { Reveal } from "@/components/motion";
import { getTags } from "@/lib/data";
import { publicText } from "@/lib/i18n/sr/public";
import { EmptyState } from "../_components/empty-state";
import { PageHeader } from "../_components/page-header";
import { TagList } from "../_components/taxonomy-links";

export const metadata: Metadata = {
  title: publicText.blog.tagsTitle,
  description: publicText.blog.description,
  alternates: { canonical: "/tagovi" },
};

export default async function TagsPage() {
  const tags = await getTags();
  return (
    <>
      <PageHeader title={publicText.blog.tagsTitle} />
      <Container>
        {tags.length === 0 ? (
          <EmptyState title={publicText.blog.emptyNoPosts} />
        ) : (
          <Reveal>
            <TagList tags={tags} label={publicText.blog.tagsTitle} className="gap-3 text-base" />
          </Reveal>
        )}
      </Container>
    </>
  );
}
