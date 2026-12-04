/**
 * Dodatni sloj zaštite admin dela (optimistička provera JWT-a, bez baze).
 * NIJE dovoljan sam: svaka admin strana i akcija zove requireAdmin(), a route handleri getAdminSession().
 */
import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/lib/auth/config";
import { isProtectedAdminPath, LOGIN_PATH } from "@/lib/auth/redirect";

const { auth } = NextAuth(authConfig);

export const proxy = auth((req) => {
  const { pathname, search } = req.nextUrl;
  const signedIn = Boolean(req.auth?.user);

  if (pathname.startsWith("/api/admin")) {
    if (!signedIn) return NextResponse.json({ error: "Neovlašćen pristup." }, { status: 401 });
    return NextResponse.next();
  }

  if (!signedIn && isProtectedAdminPath(pathname)) {
    const url = req.nextUrl.clone();
    url.pathname = LOGIN_PATH;
    url.search = "";
    url.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(url);
  }

  // Prijavljen korisnik na /admin/prijava: strana sama proverava sesiju u bazi i preusmerava
  // (proxy to ne radi, da ne bi nastala petlja kad je JWT važeći, a nalog/lozinka promenjeni).

  const res = NextResponse.next();
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
});

export const config = {
  matcher: ["/admin", "/admin/:path*", "/api/admin/:path*"],
};
