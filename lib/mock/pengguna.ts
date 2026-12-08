import type { IzinPendamping, Pengguna } from "../types";

// Semua identitas fiktif.
export const pengguna: Pengguna[] = [
  { id: "u-warga-1", nama: "Sri Wahyuni", peran: "warga" },
  { id: "u-warga-2", nama: "Ahmad Fauzi", peran: "warga" },
  { id: "u-warga-3", nama: "Siti Rahmawati", peran: "warga" },
  { id: "u-warga-4", nama: "Bambang Hartono", peran: "warga" },
  { id: "u-warga-5", nama: "Lestari Wulandari", peran: "warga" },
  { id: "u-pendamping-1", nama: "Dewi Lestari", peran: "pendamping" },
  { id: "u-petugas-1", nama: "Budi Santoso", peran: "petugas" },
  { id: "u-publik", nama: "Pengunjung", peran: "publik" },
];

export const izinPendamping: IzinPendamping[] = [
  {
    kasusId: "K-002",
    pendampingId: "u-pendamping-1",
    berlakuSampai: "2026-12-10T17:00:00+07:00",
    dicabut: false,
  },
];
