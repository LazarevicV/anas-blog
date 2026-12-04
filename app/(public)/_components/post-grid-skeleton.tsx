import { Skeleton } from "@/components/ui/skeleton";
import { t } from "@/lib/i18n";

/** Skelet mreže kartica (Suspense fallback i loading.tsx). */
export function PostGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div role="status" aria-live="polite" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <span className="sr-only">{t.common.common.loading}</span>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} aria-hidden="true" className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
          <Skeleton className="h-14 rounded-none" />
          <div className="space-y-3 p-6">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-6 w-4/5" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="mt-4 h-4 w-40" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Skelet pune strane sa zaglavljem (loading.tsx). */
export function PageSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="mx-auto w-full max-w-page px-5 pt-14 pb-10 sm:px-6 sm:pt-20 lg:px-8">
      <Skeleton className="h-4 w-28" />
      <Skeleton className="mt-4 h-12 w-2/3 max-w-xl" />
      <Skeleton className="mt-4 h-5 w-full max-w-prose" />
      <div className="mt-12">
        <PostGridSkeleton count={count} />
      </div>
    </div>
  );
}
