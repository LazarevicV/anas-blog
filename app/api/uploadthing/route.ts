/**
 * UploadThing route handler. Zahtevi browsera traže admin sesiju (401 bez nje);
 * callback od UploadThing servera (`uploadthing-hook` zaglavlje) prolazi jer ga UploadThing
 * sam verifikuje potpisom (x-uploadthing-signature) pre poziva onUploadComplete.
 */
import type { NextRequest } from "next/server";
import { createRouteHandler } from "uploadthing/next";
import { getAdminSession } from "@/lib/auth";
import { isStorageConfigured, STORAGE_NOT_CONFIGURED } from "@/lib/storage";
import { uploadRouter } from "./core";

let handlers: ReturnType<typeof createRouteHandler> | null = null;
function getHandlers() {
  handlers ??= createRouteHandler({ router: uploadRouter });
  return handlers;
}

const unauthorized = () => Response.json({ error: "Neovlašćen pristup." }, { status: 401 });
const notConfigured = () => Response.json({ error: STORAGE_NOT_CONFIGURED }, { status: 503 });

export async function GET(req: NextRequest) {
  if (!(await getAdminSession())) return unauthorized();
  // Bez tokena: prazna konfiguracija ruta (klijent ionako prikazuje poruku da storage nije podešen).
  if (!isStorageConfigured()) return Response.json([]);
  return getHandlers().GET(req);
}

export async function POST(req: NextRequest) {
  const isUploadThingCallback = req.headers.has("uploadthing-hook");
  if (!isUploadThingCallback && !(await getAdminSession())) return unauthorized();
  if (!isStorageConfigured()) return notConfigured();
  return getHandlers().POST(req);
}
