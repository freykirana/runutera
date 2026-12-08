import type {
  Berkas,
  Kasus,
  Peristiwa,
  StatusKeutuhan,
} from "../types";

// Semua data fiktif. Hash hanyalah string contoh; backend mengisi SHA-256 asli.

const PETUGAS = { peran: "petugas", nama: "Budi Santoso" } as const;

type Masukan = Omit<Peristiwa, "id" | "kasusId" | "hash" | "prevHash">;

/** Merangkai peristiwa dengan hash contoh dan prevHash berurutan. */
function rantai(kasusId: string, daftar: Masukan[]): Peristiwa[] {
  return daftar.map((m, i) => ({
    ...m,
    id: `${kasusId}-e${i + 1}`,
    kasusId,
    hash: `sha256:contoh-${kasusId}-e${i + 1}`,
    prevHash: i === 0 ? null : `sha256:contoh-${kasusId}-e${i}`,
  }));
}

/** Dua berkas bawaan; `n` membedakan nomor fiktif tiap Kasus. */
function berkas(
  n: number,
  status: Berkas["status"],
  perbaikan?: { jenis: Berkas["jenis"]; catatan: string },
): Berkas[] {
  const kk = `3374000000000${String(n).padStart(3, "0")}`;
  const hp = `0812000000${String(n).padStart(2, "0")}`;
  const buat = (jenis: Berkas["jenis"], id: string): Berkas => {
    const perlu = perbaikan?.jenis === jenis;
    return {
      id,
      jenis,
      status: perlu ? "perlu-perbaikan" : status,
      catatan: perlu ? perbaikan.catatan : undefined,
      salinanTersensor:
        jenis === "kartu-keluarga"
          ? `Kartu Keluarga No. ${kk.slice(0, 4)}••••••••${kk.slice(-4)}`
          : `Surat keterangan FKTP, kontak ${hp.slice(0, 4)}••••${hp.slice(-4)}`,
      isiAsli:
        jenis === "kartu-keluarga"
          ? `Kartu Keluarga No. ${kk}`
          : `Surat keterangan FKTP, kontak ${hp}`,
    };
  };
  return [
    buat("kartu-keluarga", `B-${n}-1`),
    buat("surat-keterangan-fktp", `B-${n}-2`),
  ];
}

const V: StatusKeutuhan = "VERIFIED";
const U: StatusKeutuhan = "UNVERIFIED";

const warga = (nama: string) => ({ peran: "warga", nama }) as const;

export const kasus: Kasus[] = [
  // 1. Berjalan tepat waktu. Mirip K-004 (Detektor Duplikasi).
  {
    id: "K-001",
    resi: "RN-4F7K-92QX",
    layanan: "reaktivasi-pbi-jkn",
    wilayah: "Kota Semarang",
    pemilikId: "u-warga-3",
    status: "dalam-pemeriksaan",
    berkas: berkas(1, "lengkap"),
    sla: {
      mulai: "2026-12-09T08:55:00+07:00",
      targetMenit: 120,
      versiAturan: "demo-2026.1",
      label: "Target internal demo",
    },
    riwayat: rantai("K-001", [
      { tahapan: "pilih-jalur", jenis: "jalur-dipilih", pelaku: warga("Siti Rahmawati"), waktu: "2026-12-07T10:10:00+07:00", statusKeutuhan: V },
      { tahapan: "diajukan", jenis: "diajukan", pelaku: warga("Siti Rahmawati"), waktu: "2026-12-07T10:15:00+07:00", statusKeutuhan: V },
      { tahapan: "dalam-pemeriksaan", jenis: "berkas-lengkap", pelaku: PETUGAS, waktu: "2026-12-09T08:55:00+07:00", statusKeutuhan: U },
    ]),
  },

  // 2. Perlu perbaikan berkas (demo Izin Pendamping).
  {
    id: "K-002",
    resi: "RN-8M3D-17TB",
    layanan: "reaktivasi-pbi-jkn",
    wilayah: "Kota Semarang",
    pemilikId: "u-warga-2",
    status: "dalam-pemeriksaan",
    berkas: berkas(2, "lengkap", {
      jenis: "surat-keterangan-fktp",
      catatan: "Surat keterangan FKTP tidak terbaca; unggah ulang foto yang jelas.",
    }),
    riwayat: rantai("K-002", [
      { tahapan: "pilih-jalur", jenis: "jalur-dipilih", pelaku: warga("Ahmad Fauzi"), waktu: "2026-12-08T13:00:00+07:00", statusKeutuhan: V },
      { tahapan: "diajukan", jenis: "diajukan", pelaku: warga("Ahmad Fauzi"), waktu: "2026-12-08T13:05:00+07:00", statusKeutuhan: V },
      { tahapan: "dalam-pemeriksaan", jenis: "perbaikan-diminta", pelaku: PETUGAS, waktu: "2026-12-09T07:50:00+07:00", catatan: "Surat keterangan FKTP tidak terbaca.", statusKeutuhan: U },
    ]),
  },

  // 3. Terlambat: SLA mulai 09.00 WIB, target 15 menit. Pada 09.16 "Lewat 1 menit".
  {
    id: "K-003",
    resi: "RN-2P9H-60WC",
    layanan: "reaktivasi-pbi-jkn",
    wilayah: "Kota Semarang",
    pemilikId: "u-warga-1",
    status: "dalam-pemeriksaan",
    berkas: berkas(3, "lengkap"),
    sla: {
      mulai: "2026-12-09T09:00:00+07:00",
      targetMenit: 15,
      versiAturan: "demo-2026.1",
      label: "Target internal demo",
    },
    riwayat: rantai("K-003", [
      { tahapan: "pilih-jalur", jenis: "jalur-dipilih", pelaku: warga("Sri Wahyuni"), waktu: "2026-12-08T09:20:00+07:00", statusKeutuhan: V },
      { tahapan: "diajukan", jenis: "diajukan", pelaku: warga("Sri Wahyuni"), waktu: "2026-12-08T09:25:00+07:00", statusKeutuhan: V },
      { tahapan: "dalam-pemeriksaan", jenis: "berkas-lengkap", pelaku: PETUGAS, waktu: "2026-12-09T09:00:00+07:00", statusKeutuhan: U },
    ]),
  },

  // 4. Pengajuan ulang oleh pemohon yang sama dua hari setelah K-001.
  {
    id: "K-004",
    resi: "RN-5T1V-38LE",
    layanan: "reaktivasi-pbi-jkn",
    wilayah: "Kota Semarang",
    pemilikId: "u-warga-3",
    status: "diajukan",
    berkas: berkas(1, "belum-diperiksa"),
    riwayat: rantai("K-004", [
      { tahapan: "pilih-jalur", jenis: "jalur-dipilih", pelaku: warga("Siti Rahmawati"), waktu: "2026-12-09T08:40:00+07:00", statusKeutuhan: V },
      { tahapan: "diajukan", jenis: "diajukan", pelaku: warga("Siti Rahmawati"), waktu: "2026-12-09T08:45:00+07:00", statusKeutuhan: U },
    ]),
  },

  // 5. Hasil terkonfirmasi, dengan bukti sintetis dan riwayat terverifikasi penuh.
  {
    id: "K-005",
    resi: "RN-9C6N-04AZ",
    layanan: "reaktivasi-pbi-jkn",
    wilayah: "Kota Semarang",
    pemilikId: "u-warga-4",
    status: "hasil-terkonfirmasi",
    berkas: berkas(5, "lengkap"),
    riwayat: rantai("K-005", [
      { tahapan: "pilih-jalur", jenis: "jalur-dipilih", pelaku: warga("Bambang Hartono"), waktu: "2026-12-01T08:00:00+07:00", statusKeutuhan: V },
      { tahapan: "diajukan", jenis: "diajukan", pelaku: warga("Bambang Hartono"), waktu: "2026-12-01T08:05:00+07:00", statusKeutuhan: V },
      { tahapan: "dalam-pemeriksaan", jenis: "berkas-lengkap", pelaku: PETUGAS, waktu: "2026-12-01T09:10:00+07:00", statusKeutuhan: V },
      { tahapan: "diteruskan", jenis: "diteruskan", pelaku: PETUGAS, waktu: "2026-12-02T10:00:00+07:00", buktiReferensi: "BA-PENYERAHAN-0005 (sintetis)", statusKeutuhan: V },
      { tahapan: "hasil-terkonfirmasi", jenis: "hasil-dicatat", pelaku: PETUGAS, waktu: "2026-12-04T14:00:00+07:00", buktiReferensi: "SURAT-HASIL-0005 (sintetis)", statusKeutuhan: V },
    ]),
  },

  // 6. Ditutup beralasan.
  {
    id: "K-006",
    resi: "RN-3W8R-71KY",
    layanan: "reaktivasi-pbi-jkn",
    wilayah: "Kota Semarang",
    pemilikId: "u-warga-5",
    status: "ditutup-beralasan",
    berkas: berkas(6, "lengkap", {
      jenis: "kartu-keluarga",
      catatan: "Perbaikan Kartu Keluarga tidak diterima dalam batas waktu.",
    }),
    penutupan: {
      alasan: "Perbaikan berkas tidak diterima dalam batas waktu yang ditetapkan.",
      jalurTindakLanjut:
        "Ajukan kembali lewat Runutera dengan berkas yang sudah dilengkapi, atau datang ke Dinas Sosial Kota Semarang.",
    },
    riwayat: rantai("K-006", [
      { tahapan: "pilih-jalur", jenis: "jalur-dipilih", pelaku: warga("Lestari Wulandari"), waktu: "2026-12-03T11:00:00+07:00", statusKeutuhan: V },
      { tahapan: "diajukan", jenis: "diajukan", pelaku: warga("Lestari Wulandari"), waktu: "2026-12-03T11:05:00+07:00", statusKeutuhan: V },
      { tahapan: "dalam-pemeriksaan", jenis: "perbaikan-diminta", pelaku: PETUGAS, waktu: "2026-12-04T10:00:00+07:00", catatan: "Kartu Keluarga perlu diperbaiki.", statusKeutuhan: V },
      { tahapan: "dalam-pemeriksaan", jenis: "ditutup", pelaku: PETUGAS, waktu: "2026-12-08T15:00:00+07:00", catatan: "Ditutup beralasan.", statusKeutuhan: V },
    ]),
  },
];
