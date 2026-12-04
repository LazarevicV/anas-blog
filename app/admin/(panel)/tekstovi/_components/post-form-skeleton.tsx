import { Skeleton } from "@/components/ui/skeleton";

export function PostFormSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Učitavanje">
      <Skeleton className="h-12 w-full" />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-4">
          <Skeleton className="h-12 w-3/4" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-96 w-full" />
        </div>
        <Skeleton className="h-[32rem] w-full" />
      </div>
    </div>
  );
}
