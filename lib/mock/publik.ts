import type { RingkasanPublik, SaranDuplikasi } from "../types";

/** Angka rekaan. Kelompok dengan jumlahPemohon < 5 harus disembunyikan saat tampil. */
export const ringkasanPublik: RingkasanPublik = {
  periode: "2026-11",
  kasusAktifAkhirBulan: 42,
  ditutupAdministratif: 6,
  rataWaktuSelesai: { jam: 31.5, jumlahKasus: 18 },
  perTahapan: [
    { tahapan: "diajukan", rataTungguJam: 3.2, jumlahObservasi: 48, jumlahPemohon: 41 },
    { tahapan: "dalam-pemeriksaan", rataTungguJam: 11.8, jumlahObservasi: 44, jumlahPemohon: 40 },
    { tahapan: "diteruskan", rataTungguJam: 52.6, jumlahObservasi: 21, jumlahPemohon: 19 },
  ],
  perKecamatan: [
    { kecamatan: "Tembalang", kasusAktif: 11, jumlahPemohon: 10 },
    { kecamatan: "Banyumanik", kasusAktif: 9, jumlahPemohon: 8 },
    { kecamatan: "Pedurungan", kasusAktif: 14, jumlahPemohon: 13 },
    { kecamatan: "Semarang Utara", kasusAktif: 5, jumlahPemohon: 5 },
    { kecamatan: "Gunungpati", kasusAktif: 3, jumlahPemohon: 3 }, // < 5: disembunyikan
  ],
};

export const saranDuplikasi: SaranDuplikasi[] = [
  {
    id: "D-001",
    kasusIds: ["K-001", "K-004"],
    alasan:
      "Pemohon dan nomor Kartu Keluarga sama; pengajuan kedua masuk dua hari setelah yang pertama.",
  },
];
