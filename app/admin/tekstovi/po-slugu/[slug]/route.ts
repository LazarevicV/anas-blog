/**
 * Prečica sa javnog sajta: /admin/tekstovi/po-slugu/<slug> → forma za izmenu tog teksta.
 * Neprijavljen korisnik ide na prijavu (pa nazad ovde).
 */
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { LOGIN_PATH } from "@/lib/auth/redirect";
import { db } from "@/lib/db";
import { slugSchema } from "@/lib/validation/common";

export async function GET(request: Request, ctx: RouteContext<"/admin/tekstovi/po-slugu/[slug]">) {
  const { slug: raw } = await ctx.params;
  const self = new URL(request.url);

  if (!(await getAdminSession())) {
    const login = new URL(LOGIN_PATH, self);
    login.searchParams.set("next", self.pathname);
    return NextResponse.redirect(login);
  }

  const slug = slugSchema.safeParse(decodeURIComponent(raw));
  const post = slug.success
    ? await db.post.findUnique({ where: { locale_slug: { locale: "sr", slug: slug.data } }, select: { id: true } })
    : null;
  const target = post ? `/admin/tekstovi/${post.id}` : `/admin/tekstovi?q=${encodeURIComponent(raw)}`;
  return NextResponse.redirect(new URL(target, self));
}
