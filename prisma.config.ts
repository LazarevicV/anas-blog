import "dotenv/config";
import { defineConfig } from "prisma/config";

/**
 * Prisma 7 konfiguracija. Migracije koriste DIRECT_URL ako postoji (Neon: ne-pooled konekcija),
 * inače DATABASE_URL. Aplikacija u runtime-u uvek koristi DATABASE_URL (lib/db.ts).
 */
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: process.env.DIRECT_URL ?? process.env.DATABASE_URL ?? "",
  },
});
