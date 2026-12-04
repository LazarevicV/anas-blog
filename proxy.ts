/**
 * Dodatni sloj zaštite admin dela (optimistička provera JWT-a, bez baze).
 * NIJE dovoljan sam: svaka admin strana i akcija zove requireAdmin(), a route handleri getAdminSession().
 *
 * Usput održava kolačić-nagoveštaj (ADMIN_HINT_COOKIE) po kome javni deo sajta prikazuje prečicu ka
 * adminu. Nagoveštaj ne daje nikakav pristup.
 */
import NextAuth from "next-auth";
import { type NextRequest, NextResponse } from "next/server";
import { authConfig, SESSION_MAX_AGE } from "@/lib/auth/config";
import { ADMIN_HINT_COOKIE } from "@/lib/auth/hint";
import { isProtectedAdminPath, LOGIN_PATH } from "@/lib/auth/redirect";

const { auth } = NextAuth(authConfig);

function syncHint(req: NextRequest, res: NextResponse, signedIn: boolean): NextResponse {
  const has = req.cookies.has(ADMIN_HINT_COOKIE);
  if (signedIn && !has) {
    res.cookies.set(ADMIN_HINT_COOKIE, "1", {
      path: "/",
      sameSite: "lax",
      secure: req.nextUrl.protocol === "https:",
      maxAge: SESSION_MAX_AGE,
    });
  } else if (!signedIn && has) {
    res.cookies.delete(ADMIN_HINT_COOKIE);
  }
  return res;
}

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
    return syncHint(req, NextResponse.redirect(url), false);
  }

  // Prijavljen korisnik na /admin/prijava: strana sama proverava sesiju u bazi i preusmerava
  // (proxy to ne radi, da ne bi nastala petlja kad je JWT važeći, a nalog/lozinka promenjeni).

  const res = NextResponse.next();
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return syncHint(req, res, signedIn);
});

export const config = {
  matcher: ["/admin", "/admin/:path*", "/api/admin/:path*"],
};
