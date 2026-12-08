import { getCase, withUser } from "@/lib/access";

type Ctx = { params: Promise<{ receipt: string }> };

// Tahap 2: bentuk minimal; isi lengkap (riwayat, tenggat, verifikasi) menyusul di tahap 3-5
export async function GET(req: Request, { params }: Ctx) {
  const { receipt } = await params;
  return withUser(req, async (user) => {
    const c = await getCase(user, receipt);
    return Response.json({ receipt: c.receipt, stage: c.stage, createdAt: c.createdAt });
  });
}
