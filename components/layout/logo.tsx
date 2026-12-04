import Link from "next/link";
import { MountainMark } from "@/components/nordic";
import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn(
        "group inline-flex items-center gap-2 rounded-md font-heading text-lg font-semibold text-fjord",
        className,
      )}
    >
      <MountainMark className="size-7 transition-transform duration-300 ease-(--ease-nordic) group-hover:-translate-y-0.5" />
      <span>{siteConfig.name}</span>
    </Link>
  );
}
