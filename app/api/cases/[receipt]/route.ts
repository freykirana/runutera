import { getCase, withUser } from "@/lib/access";
import { prisma } from "@/lib/prisma";

type Ctx = { params: Promise<{ receipt: string }> };

// Status verifikasi = hasil tersimpan terakhir; verifikasi sungguhan lewat POST .../verify.
// Tenggat (tahap 5) dan ai_job menyusul.
export async function GET(req: Request, { params }: Ctx) {
  const { receipt } = await params;
  return withUser(req, async (user) => {
    const c = await getCase(user, receipt);
    const [events, v] = await Promise.all([
      prisma.caseEvent.findMany({
        where: { caseId: c.id }, orderBy: { seq: "asc" },
        select: { seq: true, occurredAt: true, actorRole: true, stage: true, reasonCode: true, destinationCode: true },
      }),
      prisma.verificationResult.findUnique({ where: { caseId: c.id } }),
    ]);
    const covered = v?.status === "utuh" ? v.checkedSeq : 0;
    return Response.json({
      receipt: c.receipt, stage: c.stage, createdAt: c.createdAt,
      events: events.map((e) => ({ ...e, verified: e.seq <= covered })),
      verification: v
        ? { status: v.status, reason: v.reason, verifiedAt: v.verifiedAt, coveredSeq: v.checkedSeq }
        : { status: "belum_diverifikasi", reason: null, verifiedAt: null, coveredSeq: 0 },
    });
  });
}
