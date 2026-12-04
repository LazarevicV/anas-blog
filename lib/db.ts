import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/lib/generated/prisma/client";

/**
 * Jedinstveni Prisma klijent (Prisma 7 + driver adapter `pg`).
 * Radi i sa lokalnim Postgresom i sa Neon pooled konekcijom.
 * ZAJEDNIČKI FAJL (Faza 1).
 */
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createClient() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL nije podešen.");
  return new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
}

export const db = globalForPrisma.prisma ?? createClient();
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;

export * from "@/lib/generated/prisma/client";
