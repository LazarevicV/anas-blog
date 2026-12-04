import { getAdminSession } from "@/lib/auth";
import { subscribersToCsv } from "@/lib/community/csv";
import { subscriberWhere } from "@/lib/community/admin-queries";
import { subscriberFilterSchema } from "@/lib/community/validation";
import { db } from "@/lib/db";
import { belgradeDateKey } from "@/lib/time";

/** Izvoz pretplatnika u CSV (UTF-8 sa BOM-om). Samo za prijavljenu administratorku. */
export async function GET(request: Request) {
  const session = await getAdminSession();
  if (!session) return new Response("Unauthorized", { status: 401, headers: { "Cache-Control": "no-store" } });

  const sp = new URL(request.url).searchParams;
  const filter = subscriberFilterSchema.parse({ status: sp.get("status") ?? undefined, q: sp.get("q") ?? undefined });

  const rows = await db.subscriber.findMany({
    where: subscriberWhere(filter),
    orderBy: { createdAt: "desc" },
    select: { email: true, status: true, locale: true, source: true, createdAt: true, confirmedAt: true },
  });

  const day = belgradeDateKey(new Date());
  return new Response(subscribersToCsv(rows), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="pretplatnici-${day}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
