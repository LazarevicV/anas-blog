import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/lib/db";

/**
 * Odjava jednim klikom (RFC 8058): email klijenti (Gmail, Apple Mail…) šalju POST na adresu iz
 * zaglavlja List-Unsubscribe. Token je lični unsubscribeToken pretplatnika; odgovor ne otkriva
 * da li token postoji. Ručna odjava iz pisma ide preko strane /newsletter/odjava (sa potvrdom).
 */
export async function POST(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token") ?? "";
  if (token.length >= 10 && token.length <= 100) {
    await db.subscriber.updateMany({
      where: { unsubscribeToken: token, status: { not: "UNSUBSCRIBED" } },
      data: { status: "UNSUBSCRIBED", unsubscribedAt: new Date(), confirmToken: null },
    });
  }
  return new NextResponse(null, { status: 204, headers: { "Cache-Control": "no-store" } });
}

/** GET (npr. otvaranje linka u browseru) vodi na stranu sa potvrdom odjave. */
export function GET(request: NextRequest) {
  const url = request.nextUrl.clone();
  url.pathname = "/newsletter/odjava";
  return NextResponse.redirect(url, 303);
}
