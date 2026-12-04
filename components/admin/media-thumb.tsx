import Image from "next/image";
import { cn } from "@/lib/utils";

/** Kvadratna sličica slike iz biblioteke (next/image, blur placeholder kad postoji). */
export function MediaThumb({
  media,
  sizes = "(min-width: 1024px) 200px, 45vw",
  className,
}: {
  media: { url: string; alt: string; blurDataUrl: string | null };
  sizes?: string;
  className?: string;
}) {
  return (
    <div className={cn("relative aspect-square overflow-hidden rounded-lg bg-muted", className)}>
      <Image
        src={media.url}
        alt={media.alt}
        fill
        sizes={sizes}
        className="object-cover"
        placeholder={media.blurDataUrl ? "blur" : "empty"}
        blurDataURL={media.blurDataUrl ?? undefined}
      />
    </div>
  );
}
