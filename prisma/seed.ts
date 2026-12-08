// guard
import "dotenv/config";
const remote = [process.env.DATABASE_URL, process.env.CHECKPOINT_URL]
  .some((u) => !["localhost", "127.0.0.1"].includes(new URL(u!).hostname));
if (remote && process.env.ALLOW_REMOTE_SEED !== "yes")
  throw new Error("Seed ke database online diblokir.");
if (remote && !process.env.SEED_PASSWORD)
  throw new Error("SEED_PASSWORD wajib diisi untuk seed ke database online.");

// Tahap 1: data acuan. Tahap 2: akun. Tahap 3-4: pengajuan dan perubahan tahap, lewat fungsi aplikasi yang sama.

const SERVICE = "REAKTIVASI_PBI_JKN";
const REGION = "3374"; // Kota Semarang (kode wilayah Kemendagri)
const UNIT = "DINSOS_SMG";
// Panduan PPID Kota Semarang
const REQUIREMENTS = ["Kartu Keluarga", "Surat keterangan dari fasilitas kesehatan tingkat pertama"];
const SOP_EFFECTIVE = new Date("2026-01-01T00:00:00+07:00"); // (usulan) cek tanggal berlaku panduan resmi
const DEMO_TARGET_MINUTES = 15; // (usulan) target simulasi demo, bukan standar instansi

// Semua rekaan. Default kata sandi hanya untuk localhost (lihat pengaman di atas).
const DEMO_PASSWORD = process.env.SEED_PASSWORD || "runutera-demo";
const ACCOUNTS = [
  { email: "warga1@runutera.test", name: "Sari Wulandari (rekaan)", role: "warga" },
  { email: "warga2@runutera.test", name: "Budi Santoso (rekaan)", role: "warga" },
  { email: "pendamping@runutera.test", name: "Rina Kusuma (rekaan)", role: "pendamping" },
  { email: "petugas.dinsos@runutera.test", name: "Petugas Dinsos (rekaan)", role: "petugas", unit: UNIT },
  { email: "petugas.dukcapil@runutera.test", name: "Petugas Dukcapil (rekaan)", role: "petugas", unit: "DUKCAPIL_SMG" },
];

// Kunci draf tetap agar seed bisa diulang tanpa menggandakan kasus. Isi contoh: usulan, sepakati dengan tim.
const SAMPLE_FORM = {
  nama: "Sari Wulandari (rekaan)", nik: "3374999999990001", noHp: "081299990001",
  alamat: "Kel. Contoh, Kota Semarang (rekaan)", keperluan: "Reaktivasi PBI JKN",
};
const SUBMISSIONS = [
  { email: "warga1@runutera.test", key: "00000000-0000-4000-8000-000000000001", formData: SAMPLE_FORM },
  // pasangan mirip untuk A04: dua draf berbeda dari warga yang sama untuk kejadian yang sama
  { email: "warga2@runutera.test", key: "00000000-0000-4000-8000-000000000002",
    formData: { ...SAMPLE_FORM, nama: "Budi Santoso (rekaan)", nik: "3374999999990002", noHp: "081299990002" } },
  { email: "warga2@runutera.test", key: "00000000-0000-4000-8000-000000000003",
    formData: { ...SAMPLE_FORM, nama: "Budi Santoso (rekaan)", nik: "3374999999990002", noHp: "0812-9999-0002" } },
];
// Kasus kedua: sampai hasil terkonfirmasi dengan bukti sintetis
const SECOND_CASE = { email: "warga1@runutera.test", key: "00000000-0000-4000-8000-000000000004",
  formData: { ...SAMPLE_FORM, keperluan: "Reaktivasi PBI JKN (kasus kedua, rekaan)" } };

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
  update: { requirements: REQUIREMENTS, effectiveFrom: SOP_EFFECTIVE },
  create: {
    serviceCode: SERVICE, regionCode: REGION, version: "2026-1", unitCode: UNIT, requirements: REQUIREMENTS,
    effectiveFrom: SOP_EFFECTIVE,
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

const { auth } = await import("../lib/auth");
for (const { unit, ...a } of ACCOUNTS) {
  const user = (await prisma.user.findUnique({ where: { email: a.email } }))
    // shortcut: tipe Better Auth hanya mengenal peran admin|user tanpa opsi `roles`; runtime menerima string apa pun. Ganti jika access control dipasang.
    ?? (await auth.api.createUser({ body: { ...a, role: a.role as "user", password: DEMO_PASSWORD } })).user;
  if (unit) await prisma.staffUnit.upsert({ where: { userId: user.id }, update: { unitCode: unit }, create: { userId: user.id, unitCode: unit } });
}

const { submitCase } = await import("../lib/cases");
for (const s of SUBMISSIONS) {
  const u = await prisma.user.findUniqueOrThrow({ where: { email: s.email } });
  await submitCase({ id: u.id, role: u.role ?? "" },
    { submissionKey: s.key, serviceCode: SERVICE, regionCode: REGION, formData: s.formData });
}

const { transitionCase, addEvidence } = await import("../lib/history");
const owner = await prisma.user.findUniqueOrThrow({ where: { email: SECOND_CASE.email } });
const { receipt } = await submitCase({ id: owner.id, role: "warga" },
  { submissionKey: SECOND_CASE.key, serviceCode: SERVICE, regionCode: REGION, formData: SECOND_CASE.formData });
const staffUser = await prisma.user.findUniqueOrThrow({ where: { email: "petugas.dinsos@runutera.test" } });
const staff = { id: staffUser.id, role: "petugas" };
if ((await prisma.case.findUniqueOrThrow({ where: { receipt } })).stage === "DIAJUKAN") {
  await transitionCase(staff, receipt, { toStage: "PEMERIKSAAN", reasonCode: "BERKAS_LENGKAP" });
  const handover = await addEvidence(staff, receipt, { kind: "penyerahan", reference: "Surat pengantar 400/REKAAN-001/2026" });
  await transitionCase(staff, receipt, { toStage: "DITERUSKAN", reasonCode: "DITERUSKAN_KE_INSTANSI",
    destinationCode: "BPJS_KESEHATAN", evidenceId: handover.id });
  const result = await addEvidence(staff, receipt, { kind: "hasil", reference: "Konfirmasi kepesertaan aktif REKAAN-0001" });
  await transitionCase(staff, receipt, { toStage: "HASIL_TERKONFIRMASI", reasonCode: "KEPESERTAAN_AKTIF", evidenceId: result.id });
}

await prisma.$disconnect();
console.log("Seed tahap 4 selesai.");
}

main().catch((e) => { console.error(e); process.exit(1); });
