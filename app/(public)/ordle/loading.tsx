import { Container } from "@/components/layout";
import { Skeleton } from "@/components/ui/skeleton";

export default function OrdleLoading() {
  return (
    <Container className="py-12 sm:py-16">
      <div className="mx-auto max-w-2xl space-y-6" aria-busy="true">
        <Skeleton className="h-10 w-40" />
        <Skeleton className="h-12 w-full rounded-2xl" />
        <div className="mx-auto grid max-w-[20rem] grid-cols-5 gap-2">
          {Array.from({ length: 30 }, (_, i) => (
            <Skeleton key={i} className="aspect-square rounded-xl" />
          ))}
        </div>
        <Skeleton className="mx-auto h-36 w-full max-w-xl rounded-2xl" />
      </div>
    </Container>
  );
}
