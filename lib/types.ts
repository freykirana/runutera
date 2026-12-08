/**
 * Kontrak data Runutera (usulan frontend, T1). Istilah mengikuti CONTEXT.md.
 * Untuk ditinjau rekan Backend dan AI lewat PR sebelum API asli dibuat.
 * Semua waktu berupa string ISO 8601 dengan offset WIB (+07:00).
 */

export type Peran = "warga" | "pendamping" | "petugas" | "publik";

/** Juga bentuk `currentUser`: diganti sesi asli dari backend nanti. */
export interface Pengguna {
  id: string;
  nama: string;
  peran: Peran;
}

export type KunciTahapan =
  | "pilih-jalur"
  | "diajukan"
  | "dalam-pemeriksaan"
  | "diteruskan"
  | "hasil-terkonfirmasi";

export type StatusKasus = KunciTahapan | "ditutup-beralasan";

export type StatusKeutuhan = "VERIFIED" | "UNVERIFIED" | "TAMPER_ALERT";

export type JenisPeristiwa =
  | "jalur-dipilih"
  | "diajukan"
  | "berkas-lengkap"
  | "perbaikan-diminta"
  | "berkas-diunggah-ulang"
  | "diteruskan"
  | "hasil-dicatat"
  | "ditutup"
  | "koreksi";

/** Satu catatan riwayat; urutannya append-only. */
export interface Peristiwa {
  id: string;
  kasusId: string;
  tahapan: KunciTahapan;
  jenis: JenisPeristiwa;
  pelaku: { peran: Peran; nama: string };
  waktu: string;
  catatan?: string;
  /** Wajib untuk jenis "diteruskan" dan "hasil-dicatat". */
  buktiReferensi?: string;
  /** Diisi backend (SHA-256). Di data rekaan hanya string contoh. */
  hash: string;
  /** `hash` peristiwa sebelumnya; null untuk peristiwa pertama. */
  prevHash: string | null;
  /** Hasil verifikasi rantai. Di data rekaan disimpan langsung. */
  statusKeutuhan: StatusKeutuhan;
}

export interface Sla {
  mulai: string;
  /** Kosong bila instansi belum menyebut tenggat. */
  targetMenit?: number;
  versiAturan: string;
  label:
    | "Target internal demo"
    | "Standar instansi"
    | "Menunggu informasi tenggat instansi";
  dijeda?: { alasan: string; sejak: string };
}

export type JenisBerkas = "kartu-keluarga" | "surat-keterangan-fktp";

export interface Berkas {
  id: string;
  jenis: JenisBerkas;
  status: "belum-diperiksa" | "lengkap" | "perlu-perbaikan";
  catatan?: string;
  /** Salinan dengan NIK dan No. HP disamarkan; bawaan untuk semua peran. */
  salinanTersensor: string;
  /** Hanya untuk Petugas berizin, lewat tindakan buka yang disengaja. */
  isiAsli: string;
}

export interface Kasus {
  id: string;
  /** Nomor acak yang dipegang Warga. */
  resi: string;
  layanan: "reaktivasi-pbi-jkn";
  wilayah: "Kota Semarang";
  pemilikId: string;
  status: StatusKasus;
  berkas: Berkas[];
  sla?: Sla;
  riwayat: Peristiwa[];
  /** Wajib bila status "ditutup-beralasan". */
  penutupan?: { alasan: string; jalurTindakLanjut: string };
}

export interface IzinPendamping {
  kasusId: string;
  pendampingId: string;
  /** Kosong berarti tanpa batas waktu; ditolak bila mockNow melewatinya. */
  berlakuSampai?: string;
  dicabut: boolean;
}

/** Keluaran modul AI; frontend menampilkan jalur manual saat "mati" atau "gagal". */
export type StatusAi<T> =
  | { status: "mati" }
  | { status: "memuat" }
  | { status: "siap"; data: T }
  | { status: "gagal"; alasan: string };

export interface SaranDuplikasi {
  id: string;
  kasusIds: [string, string];
  alasan: string;
  keputusan?: "berkaitan" | "berbeda";
}

/** Satu draf per kejadian keterlambatan; kunci = kasus + tahap + `sla.mulai`. */
export interface DrafEskalasi {
  kunci: string;
  kasusId: string;
  tahapan: KunciTahapan;
  dibuatPada: string;
  tahapTertunda: string;
  tujuanInstansi: string;
  /** Kronologi terverifikasi, tanpa identitas sensitif. */
  kronologi: string[];
  status: "menunggu-tinjauan" | "disetujui";
}

export interface JawabanTanyaSop {
  jawaban: string;
  sumber: { judul: string; rujukan: string }[];
}

export interface PreCheckBerkas {
  lengkap: boolean;
  temuan: string[];
}

/** Data agregat Dasbor Publik. Kelompok dengan jumlahPemohon < 5 disembunyikan saat tampil. */
export interface RingkasanPublik {
  periode: string;
  kasusAktifAkhirBulan: number;
  ditutupAdministratif: number;
  rataWaktuSelesai: { jam: number; jumlahKasus: number };
  perTahapan: {
    tahapan: KunciTahapan;
    rataTungguJam: number;
    jumlahObservasi: number;
    jumlahPemohon: number;
  }[];
  perKecamatan: {
    kecamatan: string;
    kasusAktif: number;
    jumlahPemohon: number;
  }[];
}
