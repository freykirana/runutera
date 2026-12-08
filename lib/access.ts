// Lapisan akses data: SEMUA pemeriksaan hak akses ada di sini.
// Dipakai halaman, Server Action, dan Route Handler. Masa izin memakai jam asli, bukan jam simulasi.
import type { Prisma } from "../generated/prisma/client";
import { auth } from "./auth";
import { prisma } from "./prisma";
import { parseReceipt } from "./receipt";

export type SessionUser = { id: string; role: string };

export class HttpError extends Error {
  constructor(public status: number, public code: string) {
    super(code);
  }
}
const notFound = () => new HttpError(404, "tidak_ditemukan");

export async function getUser(headers: Headers): Promise<SessionUser | null> {
  const s = await auth.api.getSession({ headers });
  return s ? { id: s.user.id, role: s.user.role ?? "" } : null;
}

// Route Handler: wajib login, HttpError menjadi respons JSON
export async function withUser(req: Request, fn: (user: SessionUser) => Promise<Response>) {
  const user = await getUser(req.headers);
  if (!user) return Response.json({ error: "belum_masuk" }, { status: 401 });
  try {
    return await fn(user);
  } catch (e) {
    if (e instanceof HttpError) return Response.json({ error: e.code }, { status: e.status });
    throw e;
  }
}

export function requireRole(user: SessionUser, role: string) {
  if (user.role !== role) throw new HttpError(403, "peran_tidak_berhak");
}

async function readableBy(user: SessionUser): Promise<Prisma.CaseWhereInput> {
  const or: Prisma.CaseWhereInput[] = [{ ownerId: user.id }];
  if (user.role === "pendamping")
    or.push({ grants: { some: { userId: user.id, revokedAt: null, expiresAt: { gt: new Date() } } } });
  if (user.role === "petugas") {
    const staff = await prisma.staffUnit.findUnique({ where: { userId: user.id } });
    if (staff) or.push({ unitCode: staff.unitCode });
  }
  return { OR: or };
}

// Resi tidak ada dan resi tanpa hak sama-sama "tidak ditemukan"
export async function getCase(user: SessionUser, receiptInput: string) {
  const receipt = parseReceipt(receiptInput);
  const found = receipt && (await prisma.case.findFirst({ where: { receipt, ...(await readableBy(user)) } }));
  if (!found) throw notFound();
  return found;
}

async function getOwnCase(user: SessionUser, receiptInput: string) {
  const c = await getCase(user, receiptInput);
  if (c.ownerId !== user.id) throw new HttpError(403, "bukan_pemilik");
  return c;
}

export async function grantCompanion(user: SessionUser, receipt: string, email: unknown, expiresAt: unknown) {
  const c = await getOwnCase(user, receipt);
  const until = new Date(typeof expiresAt === "string" ? expiresAt : NaN);
  if (typeof email !== "string" || isNaN(until.getTime()) || until <= new Date())
    throw new HttpError(400, "data_tidak_valid");
  const companion = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (companion?.role !== "pendamping") throw new HttpError(422, "bukan_pendamping");
  return prisma.caseGrant.create({
    data: { caseId: c.id, userId: companion.id, expiresAt: until, createdAt: new Date() },
  });
}

export async function revokeGrant(user: SessionUser, receipt: string, grantId: string) {
  const c = await getOwnCase(user, receipt);
  const { count } = await prisma.caseGrant.updateMany({
    where: { id: grantId, caseId: c.id, revokedAt: null },
    data: { revokedAt: new Date() },
  });
  if (!count && !(await prisma.caseGrant.findFirst({ where: { id: grantId, caseId: c.id } }))) throw notFound();
}

// Antrean petugas: aturan yang sama dengan membuka kasus (unit penugasan)
export async function listQueue(user: SessionUser) {
  requireRole(user, "petugas");
  return prisma.case.findMany({
    where: await readableBy(user), orderBy: { createdAt: "asc" },
    select: { id: true, receipt: true, stage: true, createdAt: true },
  });
}
