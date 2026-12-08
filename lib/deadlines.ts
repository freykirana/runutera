// Tenggat per instans tahap: dihitung saat dibaca (tanpa cron), memakai versi aturan dan kalender saat tahap dimulai.
import { deadlineState, type Calendar } from "./business-time";
import { prisma } from "./prisma";

export const NO_DEADLINE_LABEL = "Menunggu informasi tenggat instansi";

export async function loadCalendar(version: number): Promise<Calendar> {
  const rows = await prisma.holiday.findMany({ where: { calendarVersion: version }, select: { date: true } });
  const days = rows.map((r) => r.date.toISOString().slice(0, 10));
  return { holidays: new Set(days), years: new Set(days.map((d) => Number(d.slice(0, 4)))) };
}

export function openDeadline(caseId: string) {
  return prisma.stageDeadline.findFirst({
    where: { caseId, endedAt: null },
    include: { rule: true, pauses: { orderBy: { pausedAt: "asc" } }, overdue: true },
  });
}
export type OpenDeadline = NonNullable<Awaited<ReturnType<typeof openDeadline>>>;

export async function stateOf(d: OpenDeadline, now: Date) {
  return deadlineState(d.startedAt.getTime(), d.rule.minutes, await loadCalendar(d.calendarVersion),
    d.pauses.map((p) => ({ from: p.pausedAt.getTime(), to: p.resumedAt?.getTime() ?? null })), now.getTime());
}

export async function deadlineView(caseId: string, now: Date) {
  const d = await openDeadline(caseId);
  if (!d) return { label: NO_DEADLINE_LABEL, status: "menunggu_informasi" as const };
  const s = await stateOf(d, now);
  return {
    label: s.status === "menunggu_informasi" ? NO_DEADLINE_LABEL : d.rule.label,
    ruleVersion: d.rule.version, minutes: d.rule.minutes, startedAt: d.startedAt,
    timezone: d.timezone, calendarVersion: d.calendarVersion, ...s,
    pauses: d.pauses.map((p) => ({ reason: p.reason, pausedAt: p.pausedAt, resumedAt: p.resumedAt })),
  };
}
