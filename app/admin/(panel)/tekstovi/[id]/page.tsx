import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { loadPostInitial, loadTaxonomyOptions } from "@/lib/admin/post-form-data";
import { requireAdmin } from "@/lib/auth";
import { PostForm } from "../_components/post-form";
import { PostFormSkeleton } from "../_components/post-form-skeleton";

export const metadata: Metadata = { title: "Izmena teksta" };

async function EditPost({ params }: { params: PageProps<"/admin/tekstovi/[id]">["params"] }) {
  await requireAdmin();
  const { id } = await params;
  const [initial, { categories, tags }] = await Promise.all([
    id.length <= 40 ? loadPostInitial(id) : null,
    loadTaxonomyOptions(),
  ]);
  if (!initial) notFound();
  return <PostForm initial={initial} categories={categories} tags={tags} />;
}

export default function EditPostPage(props: PageProps<"/admin/tekstovi/[id]">) {
  return (
    <>
      <h1 className="sr-only">Izmena teksta</h1>
      <Suspense fallback={<PostFormSkeleton />}>
        <EditPost params={props.params} />
      </Suspense>
    </>
  );
}
