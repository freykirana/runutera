// guard
import "dotenv/config";
const remote = [process.env.DATABASE_URL, process.env.CHECKPOINT_URL]
  .some((u) => !["localhost", "127.0.0.1"].includes(new URL(u!).hostname));
if (remote && process.env.ALLOW_REMOTE_SEED !== "yes")
  throw new Error("Seed ke database online diblokir.");

// Tahap 1: data acuan saja. Akun (tahap 2) dan kasus (tahap 3+) ditambah lewat fungsi aplikasi.

const SERVICE = "REAKTIVASI_PBI_JKN";
const REGION = "3374"; // Kota Semarang (kode wilayah Kemendagri)
const UNIT = "DINSOS_SMG";
const DEMO_TARGET_MINUTES = 15; // (usulan) target simulasi demo, bukan standar instansi

// SKB 3 Menteri, format bulan-tanggal
const HOLIDAYS: Record<number, { libur: string[]; cuti_bersama: string[] }> = {
  2026: {
    libur: ["01-01", "01-16", "02-17", "03-19", "03-21", "03-22", "04-03", "04-05", "05-01", "05-14", "05-27", "05-31", "06-01", "06-16", "08-17", "08-25", "12-25"],
    cuti_bersama: ["02-16", "03-18", "03-20", "03-23", "03-24", "05-15", "05-28", "12-24"],
  },
  2027: {
    libur: ["01-01", "01-05", "02-06", "03-08", "03-10", "03-11", "03-26", "03-28", "05-01", "05-06", "05-17", "05-20", "06-01", "06-06", "08-15", "08-17", "12-25", "12-26"],
    cuti_bersama: ["02-05", "03-09", "03-12", "03-15", "03-25", "05-18", "05-19", "12-24"],
  },
};

async function main() {
const { prisma } = await import("../lib/prisma");

await prisma.sopVersion.upsert({
  where: { serviceCode_regionCode_version: { serviceCode: SERVICE, regionCode: REGION, version: "2026-1" } },
  update: {},
  create: {
    serviceCode: SERVICE, regionCode: REGION, version: "2026-1", unitCode: UNIT,
    url: "https://ppid.semarangkota.go.id/cara-reaktivasi-kepesertaan-bpjs-kesehatan-pbi-yang-tidak-aktif/",
  },
});

await prisma.deadlineRule.upsert({
  where: { serviceCode_stage_version: { serviceCode: SERVICE, stage: "PEMERIKSAAN", version: "demo-1" } },
  update: {},
  create: { serviceCode: SERVICE, stage: "PEMERIKSAAN", version: "demo-1", minutes: DEMO_TARGET_MINUTES, label: "Target internal demo" },
});

await prisma.holidayCalendar.upsert({
  where: { version: 1 },
  update: {},
  create: { version: 1, source: "SKB 3 Menteri 2026 dan 2027 (setneg.go.id)" },
});
await prisma.holiday.createMany({
  skipDuplicates: true,
  data: Object.entries(HOLIDAYS).flatMap(([year, kinds]) =>
    Object.entries(kinds).flatMap(([kind, days]) =>
      days.map((md) => ({ calendarVersion: 1, date: new Date(`${year}-${md}T00:00:00Z`), kind })))),
});

await prisma.simClock.upsert({ where: { id: 1 }, update: {}, create: { id: 1 } });

await prisma.aiModule.createMany({
  skipDuplicates: true,
  data: ["A01", "A02", "A03", "A04"].map((module) => ({ module, enabled: false })),
});

await prisma.$disconnect();
console.log("Seed tahap 1 selesai.");
}

main().catch((e) => { console.error(e); process.exit(1); });
