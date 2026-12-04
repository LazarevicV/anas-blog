/** Upiti medijske biblioteke (server). Pozivaoci MORAJU prethodno da pozovu requireAdmin(). */
import "server-only";
import { db, type Prisma } from "@/lib/db";
import type { Paginated } from "@/lib/types";
import type { MediaListItem } from "./media-types";

export const mediaSelect = {
  id: true,
  url: true,
  width: true,
  height: true,
  alt: true,
  caption: true,
  blurDataUrl: true,
  format: true,
  bytes: true,
  createdAt: true,
} satisfies Prisma.MediaAssetSelect;

type MediaRow = Prisma.MediaAssetGetPayload<{ select: typeof mediaSelect }>;
export const toMediaItem = (m: MediaRow): MediaListItem => ({ ...m, createdAt: m.createdAt.toISOString() });

export async function queryMedia({
  q,
  page,
  pageSize,
}: {
  q: string;
  page: number;
  pageSize: number;
}): Promise<Paginated<MediaListItem>> {
  const where: Prisma.MediaAssetWhereInput = q
    ? {
        OR: [
          { alt: { contains: q, mode: "insensitive" } },
          { caption: { contains: q, mode: "insensitive" } },
          { url: { contains: q, mode: "insensitive" } },
        ],
      }
    : {};
  const [total, rows] = await Promise.all([
    db.mediaAsset.count({ where }),
    db.mediaAsset.findMany({
      where,
      select: mediaSelect,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);
  return { items: rows.map(toMediaItem), page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) };
}

