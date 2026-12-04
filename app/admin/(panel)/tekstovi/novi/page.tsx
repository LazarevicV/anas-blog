import type { Metadata } from "next";
import { Suspense } from "react";
import { emptyPostInitial, loadTaxonomyOptions } from "@/lib/admin/post-form-data";
import { requireAdmin } from "@/lib/auth";
import { NewPostForm } from "../_components/new-post-form";
import { PostFormSkeleton } from "../_components/post-form-skeleton";

export const metadata: Metadata = { title: "Novi tekst" };

async function NewPost() {
  await requireAdmin();
  const { categories, tags } = await loadTaxonomyOptions();
  return <NewPostForm initial={emptyPostInitial()} categories={categories} tags={tags} />;
}

export default function NewPostPage() {
  return (
    <>
      <h1 className="sr-only">Novi tekst</h1>
      <Suspense fallback={<PostFormSkeleton />}>
        <NewPost />
      </Suspense>
    </>
  );
}
