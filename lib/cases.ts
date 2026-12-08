import { createHash } from "node:crypto";
import { Prisma } from "../generated/prisma/client";
import { HttpError, requireRole, type SessionUser } from "./access";
import { simNow } from "./clock";
import { appendEvent } from "./events";
import { prisma } from "./prisma";
import { newReceipt } from "./receipt";

const MAX_FORM_CHARS = 16_000; // (usulan) batas isian formulir
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

// Urutan kunci objek tidak memengaruhi hash; urutan isi array tetap
function canonical(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(canonical);
  if (v && typeof v === "object")
    return Object.fromEntries(Object.keys(v).sort().map((k) => [k, canonical((v as Record<string, unknown>)[k])]));
  return v;
}

// Hash berkas (tahap 6) diurutkan; kasus tanpa berkas memakai [] sejak awal, jadi hashnya tidak berubah
export function contentHash(serviceCode: string, regionCode: string, formData: unknown, fileSha256: string[] = []) {
  return createHash("sha256").update(JSON.stringify(
    ["runutera.submission.v1", serviceCode, regionCode, canonical(formData), [...fileSha256].sort()])).digest("hex");
}

// Versi yang sedang berlaku: tanggal berlaku paling akhir yang sudah lewat
export function findSop(serviceCode: string, regionCode: string) {
  return prisma.sopVersion.findFirst({
    where: { serviceCode, regionCode, effectiveFrom: { lte: new Date() } },
    orderBy: { effectiveFrom: "desc" },
  });
}

// Pemilik sama + kunci draf sama + hash isi sama = resi lama
export async function submitCase(user: SessionUser, body: unknown): Promise<{ receipt: string; created: boolean }> {
  requireRole(user, "warga");
  const { submissionKey, serviceCode, regionCode, formData } = (body ?? {}) as Record<string, unknown>;
  if (typeof submissionKey !== "string" || !UUID.test(submissionKey)
    || typeof serviceCode !== "string" || typeof regionCode !== "string"
    || !formData || typeof formData !== "object" || Array.isArray(formData)
    || JSON.stringify(formData).length > MAX_FORM_CHARS)
    throw new HttpError(400, "data_tidak_valid");

  const hash = contentHash(serviceCode, regionCode, formData);
  const key = { ownerId: user.id, submissionKey: submissionKey.toLowerCase() };

  for (let attempt = 0; attempt < 3; attempt++) {
    const existing = await prisma.case.findUnique({
      where: { ownerId_submissionKey: key }, select: { receipt: true, contentHash: true },
    });
    if (existing) {
      if (existing.contentHash !== hash) throw new HttpError(422, "kunci_dipakai_isi_berbeda");
      return { receipt: existing.receipt, created: false };
    }
    const sop = await findSop(serviceCode, regionCode);
    if (!sop) throw new HttpError(422, "layanan_tidak_tersedia");
    try {
      const receipt = await prisma.$transaction(async (tx) => {
        const c = await tx.case.create({
          data: { ...key, receipt: newReceipt(), contentHash: hash, serviceCode, regionCode, sopVersionId: sop.id,
            unitCode: sop.unitCode, stage: "DIAJUKAN", createdAt: await simNow(tx) },
        });
        await tx.caseDetail.create({ data: { caseId: c.id, formData: formData as Prisma.InputJsonValue } });
        await appendEvent(tx, c.id, { actorRole: "warga", actorId: user.id, stage: "DIAJUKAN", reasonCode: "DITERIMA_APLIKASI" });
        // Tahap 8: ai_job (A02, A04) WAJIB disisipkan di sini, dalam transaksi yang sama dengan kasus,
        // unik (module, subjectId, inputVersion); dijalankan dengan after() setelah transaksi selesai.
        return c.receipt;
      });
      return { receipt, created: true };
    } catch (e) {
      // kiriman serentak dengan kunci sama (atau resi bentrok): ulangi dari pengecekan
      if (!(e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002")) throw e;
    }
  }
  throw new Error("Gagal membuat kasus setelah 3 percobaan");
}
