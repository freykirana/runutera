import { getCase, withUser } from "@/lib/access";
import { simNow } from "@/lib/clock";
import { deadlineView } from "@/lib/deadlines";
import { ensureOverdue } from "@/lib/history";
import { prisma } from "@/lib/prisma";

type Ctx = { params: Promise<{ receipt: string }> };

// Status verifikasi = hasil tersimpan terakhir; verifikasi sungguhan lewat POST .../verify. ai_job menyusul.
export async function GET(req: Request, { params }: Ctx) {
  const { receipt } = await params;
  return withUser(req, async (user) => {
    const c = await getCase(user, receipt);
    await ensureOverdue(c.id);
    const [stage, events, v, deadline] = await Promise.all([
      prisma.case.findUniqueOrThrow({ where: { id: c.id }, select: { stage: true } }).then((x) => x.stage),
      prisma.caseEvent.findMany({
        where: { caseId: c.id }, orderBy: { seq: "asc" },
        select: { seq: true, occurredAt: true, actorRole: true, stage: true, reasonCode: true, destinationCode: true, evidenceSha256: true },
      }),
      prisma.verificationResult.findUnique({ where: { caseId: c.id } }),
      deadlineView(c.id, await simNow(prisma)),
    ]);
    const covered = v?.status === "utuh" ? v.checkedSeq : 0;
    return Response.json({
      receipt: c.receipt, stage, createdAt: c.createdAt,
      outcome: await outcomeOf(c.id, stage, events),
      deadline,
      events: events.map((e) => ({
        seq: e.seq, occurredAt: e.occurredAt, actorRole: e.actorRole, stage: e.stage,
        reasonCode: e.reasonCode, destinationCode: e.destinationCode, verified: e.seq <= covered,
      })),
      verification: v
        ? { status: v.status, reason: v.reason, verifiedAt: v.verifiedAt, coveredSeq: v.checkedSeq }
        : { status: "belum_diverifikasi", reason: null, verifiedAt: null, coveredSeq: 0 },
    });
  });
}

// "AKTIF" hanya jika bukti hasil yang dipakai saat masuk HASIL_TERKONFIRMASI dicatat petugas mengonfirmasi aktif
async function outcomeOf(caseId: string, stage: string, events: { stage: string; evidenceSha256: string | null }[]) {
  if (stage !== "HASIL_TERKONFIRMASI") return null;
  const entered = events.findLast((e, i) => e.stage === stage && events[i - 1]?.stage !== stage);
  if (!entered?.evidenceSha256) return null;
  const ev = await prisma.evidence.findFirst({ where: { caseId, sha256: entered.evidenceSha256, kind: "hasil", confirmsActive: true } });
  return ev ? "AKTIF" : null;
}
