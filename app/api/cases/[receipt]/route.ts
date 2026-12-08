import { getCase, withUser } from "@/lib/access";
import { prisma } from "@/lib/prisma";

type Ctx = { params: Promise<{ receipt: string }> };

// Tenggat (tahap 5), status verifikasi (tahap 4), dan ai_job menyusul
export async function GET(req: Request, { params }: Ctx) {
  const { receipt } = await params;
  return withUser(req, async (user) => {
    const c = await getCase(user, receipt);
    const events = await prisma.caseEvent.findMany({
      where: { caseId: c.id }, orderBy: { seq: "asc" },
      select: { seq: true, occurredAt: true, actorRole: true, stage: true, reasonCode: true },
    });
    return Response.json({ receipt: c.receipt, stage: c.stage, createdAt: c.createdAt, events });
  });
}
