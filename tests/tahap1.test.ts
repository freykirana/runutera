import "./setup";
import { test, after } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, execSync, spawnSync } from "node:child_process";
import { Client } from "pg";
import { prisma } from "../lib/prisma";

after(() => prisma.$disconnect());

const psql = (db: string, sql: string) =>
  execFileSync("docker", ["compose", "exec", "-T", "db", "psql", "-U", "owner", "-d", db, "-Atc", sql]).toString().trim();
const dbName = (k: string) => new URL(process.env[k]!).pathname.slice(1);

test("pengaman tes menolak database tanpa akhiran _test", () => {
  const r = spawnSync(process.execPath, ["--import", "tsx", "tests/setup.ts"], {
    env: { ...process.env, DATABASE_URL: "postgresql://app:app@localhost:5433/runutera" },
    encoding: "utf8",
  });
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /Tes diblokir/);
});

test("pengaman seed menolak database online", () => {
  const r = spawnSync(process.execPath, ["--import", "tsx", "prisma/seed.ts"], {
    env: { ...process.env, DATABASE_URL: "postgresql://app:app@db.example.com:5432/runutera" },
    encoding: "utf8",
  });
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /Seed ke database online diblokir/);
});

test("db seed jalan dan bisa diulang", () => {
  for (let i = 0; i < 2; i++) execSync("npx prisma db seed", { stdio: "ignore" });
  assert.equal(psql(dbName("DATABASE_URL"), 'SELECT count(*) FROM "Holiday"'), "51");
  assert.equal(psql(dbName("DATABASE_URL"), `SELECT minutes FROM "DeadlineRule" WHERE "serviceCode" = 'REAKTIVASI_PBI_JKN'`), "15");
});

test("waktu tersimpan benar di database ber-zona Asia/Jakarta", async () => {
  const db = dbName("DATABASE_URL");
  assert.equal(psql(db, "SHOW timezone"), "Asia/Jakarta");
  const written = new Date("2026-12-08T02:00:00.123Z"); // 09.00 WIB
  const job = await prisma.aiJob.create({
    data: { module: "A03", subjectId: `uji-waktu-${Date.now()}`, inputVersion: 1, status: "antre",
      deadlineAt: written, createdAt: written, updatedAt: written },
  });
  try {
    assert.equal(Number(psql(db, `SELECT extract(epoch from "deadlineAt") FROM ai_job WHERE id='${job.id}'`)), written.getTime() / 1000);
    const read = await prisma.aiJob.findUniqueOrThrow({ where: { id: job.id } });
    assert.equal(read.deadlineAt!.getTime(), written.getTime());
  } finally {
    await prisma.aiJob.delete({ where: { id: job.id } });
  }
});

async function assertDenied(url: string, sqls: string[]) {
  const c = new Client({ connectionString: url });
  await c.connect();
  try {
    for (const sql of sqls) await assert.rejects(c.query(sql), { code: "42501" }, sql);
  } finally {
    await c.end();
  }
}

test("peran app tidak bisa mengubah atau menghapus peristiwa", () =>
  assertDenied(process.env.DATABASE_URL!, [
    'UPDATE "CaseEvent" SET "reasonCode" = \'x\' WHERE false',
    'DELETE FROM "CaseEvent" WHERE false',
    'TRUNCATE "CaseEvent"',
  ]));

test("peran cp tidak bisa mengubah atau menghapus checkpoint", () =>
  assertDenied(process.env.CHECKPOINT_URL!, [
    "UPDATE checkpoint SET body = 'x' WHERE false",
    "DELETE FROM checkpoint WHERE false",
    "TRUNCATE checkpoint",
  ]));
