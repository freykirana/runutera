import { createHash } from "node:crypto";
import type { Prisma, Stage } from "../generated/prisma/client";
import { simNow } from "./clock";

export const GENESIS_HASH = "0".repeat(64);

export type EventInput = {
  actorRole: string;
  actorId: string;
  stage: Stage;
  reasonCode: string;
  destinationCode?: string | null;
  evidenceSha256?: string | null;
};
type HashedFields = EventInput & { caseId: string; seq: number; occurredAt: Date; prevHash: string };

// Array berurutan tetap, bukan objek jsonb (README bagian 3)
export function eventHash(e: HashedFields): string {
  return createHash("sha256").update(JSON.stringify(["runutera.event.v1", e.caseId, e.seq, e.occurredAt.toISOString(),
    e.actorRole, e.actorId, e.stage, e.reasonCode, e.destinationCode ?? null, e.evidenceSha256 ?? null, e.prevHash])).digest("hex");
}

// Satu-satunya jalan menulis peristiwa. Wajib di dalam transaksi: mengunci baris Case,
// lalu menyimpan peristiwa dan tahap kasus bersama-sama.
export async function lockCase(tx: Prisma.TransactionClient, caseId: string) {
  await tx.$queryRaw`SELECT 1 FROM "Case" WHERE id = ${caseId} FOR UPDATE`;
}

export async function appendEvent(tx: Prisma.TransactionClient, caseId: string, input: EventInput) {
  await lockCase(tx, caseId);
  const last = await tx.caseEvent.findFirst({ where: { caseId }, orderBy: { seq: "desc" }, select: { seq: true, hash: true, stage: true } });
  const fields: HashedFields = {
    ...input,
    destinationCode: input.destinationCode ?? null,
    evidenceSha256: input.evidenceSha256 ?? null,
    caseId,
    seq: (last?.seq ?? 0) + 1,
    occurredAt: await simNow(tx),
    prevHash: last?.hash ?? GENESIS_HASH,
  };
  const event = await tx.caseEvent.create({ data: { ...fields, hash: eventHash(fields) } });
  if (last?.stage !== input.stage) await startStage(tx, caseId, input.stage, fields.occurredAt);
  await tx.case.update({ where: { id: caseId }, data: { stage: input.stage } });
  return event;
}

// Tahap berganti: tutup tenggat lama, buka tenggat baru jika ada aturan yang berlaku saat tahap dimulai
async function startStage(tx: Prisma.TransactionClient, caseId: string, stage: Stage, at: Date) {
  await tx.stageDeadline.updateMany({ where: { caseId, endedAt: null }, data: { endedAt: at } });
  const { serviceCode } = await tx.case.findUniqueOrThrow({ where: { id: caseId }, select: { serviceCode: true } });
  const rule = await tx.deadlineRule.findFirst({
    where: { serviceCode, stage, effectiveFrom: { lte: at } }, orderBy: { effectiveFrom: "desc" },
  });
  if (!rule) return;
  const calendar = await tx.holidayCalendar.findFirst({ orderBy: { version: "desc" }, select: { version: true } });
  // tanpa kalender: calendarVersion 0, tenggat tampil "Menunggu informasi tenggat instansi"
  await tx.stageDeadline.create({ data: { caseId, stage, ruleId: rule.id, calendarVersion: calendar?.version ?? 0, startedAt: at } });
}
