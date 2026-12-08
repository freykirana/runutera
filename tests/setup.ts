// Diimpor pertama oleh setiap tes. .env.test dimuat lewat --env-file; dotenv tidak menimpanya.
import "dotenv/config";
import { execSync } from "node:child_process";

for (const k of ["DATABASE_URL", "MIGRATE_URL", "CHECKPOINT_URL"]) {
  const u = new URL(process.env[k]!);
  if (!["localhost", "127.0.0.1"].includes(u.hostname) || !u.pathname.endsWith("_test"))
    throw new Error(`Tes diblokir: ${k} harus database lokal berakhiran _test.`);
}

execSync("npx prisma migrate deploy", { stdio: "ignore" });
