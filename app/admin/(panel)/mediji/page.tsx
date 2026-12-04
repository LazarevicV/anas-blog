import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminPageHeader } from "@/components/admin";
import { AdminPagination } from "@/components/admin/admin-pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { queryMedia } from "@/lib/admin/media";
import { mediaListQuerySchema } from "@/lib/admin/validation";
import { requireAdmin } from "@/lib/auth";
import { MediaLibrary } from "./_components/media-library";

export const metadata: Metadata = { title: "Mediji" };

const PAGE_SIZE = 24;

async function Library({ searchParams }: { searchParams: PageProps<"/admin/mediji">["searchParams"] }) {
  await requireAdmin();
  const { q, page } = mediaListQuerySchema.parse(await searchParams);
  const data = await queryMedia({ q, page, pageSize: PAGE_SIZE });
  return (
    <>
      <MediaLibrary items={data.items} total={data.total} q={q} />
      <AdminPagination
        page={data.page}
        totalPages={data.totalPages}
        basePath="/admin/mediji"
        params={{ q: q || undefined }}
      />
    </>
  );
}

export default function MediaPage(props: PageProps<"/admin/mediji">) {
  return (
    <>
      <AdminPageHeader
        title="Mediji"
        description="Slike za naslovne strane i sadržaj tekstova. Pre otpremanja se automatski smanjuju (najviše 2000 px, WebP)."
      />
      <Suspense
        fallback={
          <div className="space-y-4" aria-busy="true">
            <Skeleton className="h-28 w-full" />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {Array.from({ length: 8 }, (_, i) => (
                <Skeleton key={i} className="aspect-square w-full" />
              ))}
            </div>
          </div>
        }
      >
        <Library searchParams={props.searchParams} />
      </Suspense>
    </>
  );
}
