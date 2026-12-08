import type { Prisma } from "../generated/prisma/client";

// Jam simulasi: hanya untuk peristiwa dan tenggat. Sesi, masa izin, dan batas waktu AI memakai jam asli.
export async function simNow(db: Prisma.TransactionClient): Promise<Date> {
  const clock = await db.simClock.findUnique({ where: { id: 1 } });
  return new Date(Date.now() + Number(clock?.offsetMs ?? 0));
}
