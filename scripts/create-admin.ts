/**
 * Pravi ili ažurira administratorski nalog (upsert po email-u, uloga ADMIN).
 *
 *   pnpm admin:create [email] [--name "Ime Prezime"]
 *
 * Email: prvi argument ili ADMIN_EMAIL. Lozinka: ADMIN_PASSWORD ili skriveni unos u terminalu
 * (dva puta). Najmanje 12 karaktera. Promena lozinke poništava sve postojeće sesije.
 * Radi kroz tsx, bez `server-only` (sopstveni PrismaClient, kao prisma/seed.ts).
 */
import "dotenv/config";
import { stdin, stdout } from "node:process";
import { PrismaPg } from "@prisma/adapter-pg";
import { z } from "zod";
import { PrismaClient } from "../lib/generated/prisma/client";
import { hashPassword, validateNewPassword } from "../lib/auth/password";

function parseArgs(argv: string[]) {
  let email: string | undefined;
  let name: string | undefined;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!;
    if (a === "--name") name = argv[++i];
    else if (a.startsWith("--name=")) name = a.slice("--name=".length);
    else if (!a.startsWith("-") && !email) email = a;
  }
  return { email, name };
}

/** Čita liniju iz terminala bez prikaza unetih karaktera. */
function promptHidden(question: string): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!stdin.isTTY) {
      reject(new Error("Nema terminala za unos lozinke. Postavite ADMIN_PASSWORD."));
      return;
    }
    stdout.write(question);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");
    let value = "";
    const onData = (chunk: string) => {
      for (const ch of chunk) {
        if (ch === "\r" || ch === "\n" || ch === "\u0004") {
          stdin.setRawMode(false);
          stdin.pause();
          stdin.off("data", onData);
          stdout.write("\n");
          resolve(value);
          return;
        }
        if (ch === "\u0003") {
          stdin.setRawMode(false);
          stdout.write("\n");
          process.exit(130);
        }
        if (ch === "\u007f" || ch === "\b") value = value.slice(0, -1);
        else value += ch;
      }
    };
    stdin.on("data", onData);
  });
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const emailParse = z
    .string()
    .trim()
    .toLowerCase()
    .email()
    .safeParse(args.email ?? process.env.ADMIN_EMAIL ?? "");
  if (!emailParse.success) {
    throw new Error("Navedite ispravan email: `pnpm admin:create ime@domen.rs` ili ADMIN_EMAIL.");
  }
  const email = emailParse.data;

  let password = process.env.ADMIN_PASSWORD ?? "";
  if (!password) {
    password = await promptHidden("Lozinka (najmanje 12 karaktera): ");
    const repeat = await promptHidden("Ponovite lozinku: ");
    if (password !== repeat) throw new Error("Lozinke se ne poklapaju.");
  }
  const problem = validateNewPassword(password);
  if (problem) throw new Error(problem);

  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
  try {
    const passwordHash = await hashPassword(password);
    const name = args.name?.trim() || undefined;
    const user = await db.user.upsert({
      where: { email },
      update: { passwordHash, role: "ADMIN", ...(name ? { name } : {}) },
      create: { email, passwordHash, role: "ADMIN", name: name ?? null },
    });
    console.log(`Administratorski nalog je spreman: ${user.email}`);
  } finally {
    await db.$disconnect();
  }
}

main().catch((e: unknown) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
