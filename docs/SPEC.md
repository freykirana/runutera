# SPEC Frontend Runutera (branch `frontend`)

Sumber kebutuhan: [PRD.md](./PRD.md). Istilah: [../CONTEXT.md](../CONTEXT.md). Dokumen ini hanya mencakup bagian frontend dengan data rekaan; backend (API/PostgreSQL) dan modul AI dikerjakan rekan tim secara paralel di repo yang sama.

## 1. Tujuan

Demo 4 menit (PRD §7) yang menampilkan keempat peran pada layar 360px, tanpa backend, dengan seluruh modul AI dapat dimatikan dan tetap berfungsi lewat jalur manual.

Di luar lingkup: autentikasi asli, API asli, model AI asli, layanan selain reaktivasi PBI JKN, mode gelap, i18n.

## 2. Keputusan yang sudah disepakati

| Topik | Keputusan |
| --- | --- |
| Layanan demo | Hanya reaktivasi PBI JKN Kota Semarang, struktur `Kasus` generik. |
| Rute | `/warga`, `/pendamping`, `/petugas`, `/publik`. |
| Peran saat demo | Tanpa autentikasi; objek `currentUser` dipilih lewat demo bar dan dapat diganti sesi asli nanti. |
| Demo bar | Tampil hanya bila `NEXT_PUBLIC_DEMO=1`. Isi: pengalih peran, `mockNow` + tombol lompat waktu, sakelar AI, Reset Demo Data. |
| Waktu | Satu `mockNow` terpusat; semua komponen SLA membacanya. |
| Penyimpanan | `localStorage`, dibagi antar tab peran; ada Reset Demo Data. |
| Gaya | Tailwind saja, mobile-first (nyaman di 360px), kontras tinggi, ikon SVG inline tanpa emoji, hanya mode terang, Bahasa Indonesia saja. Token di `app/globals.css`. |
| Kontrak data | Frontend mengusulkan tipe di `lib/types.ts`; rekan Backend dan AI meninjau lewat PR sebelum API asli dibuat. |
| Kegagalan AI | Setiap modul AI punya tampilan manual (PRD §6). |

## 3. Asumsi yang perlu dikonfirmasi

1. **Masa izin Pendamping (diputuskan).** `berlakuSampai` opsional (WIB) bersama status dicabut. Akses ditolak bila dicabut Warga, atau bila `mockNow` melewati `berlakuSampai`.
2. **Tenggat tahap lain.** Hanya tahap *Dalam pemeriksaan* yang diberi target demo (15 menit, label "Target internal demo"). Tahap lain menampilkan "Menunggu informasi tenggat instansi" (PRD §4).
3. **Hash-chain di frontend (diputuskan).** Data rekaan menyimpan `statusKeutuhan` serta string contoh `hash` dan `prevHash`; frontend tidak menghitung SHA-256. Field-nya siap menerima hasil verifikasi asli dari backend.
4. **PDF eskalasi.** Demo cukup menampilkan templat yang dapat dicetak dari browser (`window.print()` dengan gaya cetak); membuat file PDF sungguhan ditunda ke backend.
5. **Duplikasi idempoten.** Satu draf eskalasi per kejadian keterlambatan (kunci: kasus + tahap + titik mulai SLA); muat ulang halaman tidak menggandakan draf (F04).

## 4. Model data

Kontrak ada di [lib/types.ts](../lib/types.ts) (sumber kebenaran; jangan disalin ke dokumen ini). Data rekaan ada di [lib/mock/](../lib/mock/). Catatan desain: `Berkas` membawa status per berkas (daftar perbaikan diturunkan dari sana); `Peristiwa` membawa `hash`, `prevHash` dan `statusKeutuhan`; `Izin` punya `berlakuSampai` opsional.

Aturan turunan (fungsi murni di `lib/`, diuji):
- `statusSla(sla, mockNow)` → `tepat-waktu | hampir-jatuh-tempo | lewat` + menit lewat.
- `bolehMembuka(pengguna, kasus, izin[])` → pemilik, Petugas penugasan, atau Pendamping dengan izin aktif; selain itu `Akses Ditolak`.
- `jumlahKelompokAman(n)` → sembunyikan bila `n < 5`.

## 5. Struktur berkas (tanpa `src/`)

```
app/
  warga/            page (daftar Resi), baru/, resi/[resi]/
  pendamping/
  petugas/
  publik/
components/
  icons/            SVG inline
  ui/               StatusBadge, SlaCountdown, Timeline, AccessDenied, ...
  demo/             DemoBar
lib/
  types.ts
  mock/             data Semarang
  store.ts          localStorage + mockNow + pengguna aktif + sakelar AI
  sla.ts  akses.ts
docs/
```

Sebelum menulis kode Next.js, baca panduan yang sesuai di `node_modules/next/dist/docs/` (lihat `AGENTS.md`).

## 6. Layar per peran

**Warga.** Mulai Kasus baru (Pilih jalur: wilayah + kebutuhan → syarat, berkas, tautan SOP; TanyaSOP atau daftar panduan statis; kirim → Resi, kirim ulang tidak menggandakan). Halaman Resi: tahap sekarang, tenggat, timeline Tahapan, Status keutuhan, bedakan "Diterima di Runutera" dan "Diterima oleh instansi", tindakan berikutnya. Panel Izin Pendamping (beri/cabut).

**Publik.** Dasbor tanpa login: kasus aktif akhir bulan, kasus ditutup administratif (terpisah), rata-rata waktu selesai (jam kalender + jumlah kasus), tahap dengan tunggu terlama (+ jumlah pengamatan), kelompok `< 5` disembunyikan dengan penjelasan.

**Petugas.** Antrean unit; tinjau berkas (salinan tersensor, buka berkas asli secara sengaja, atau checklist manual saat AI mati); minta perbaikan, catat penerusan, catat hasil dengan referensi bukti; kartu Detektor Duplikasi (Berkaitan/Berbeda) atau pencarian manual; draf Smart Escalation atau templat terisi otomatis.

**Pendamping.** Hanya status Kasus saat ini dan daftar berkas yang perlu diperbaiki, dengan unggah ulang. Izin dicabut → layar langsung berubah menjadi "Akses Ditolak / Izin Dicabut".

## 7. Data rekaan (sekitar 6 Kasus Semarang)

1. Berjalan tepat waktu.
2. Perlu perbaikan berkas (untuk demo Pendamping).
3. Terlambat: SLA mulai 09.00 WIB, target 15 menit; pada 09.16 WIB tampil "Lewat 1 menit" dan memicu draf eskalasi.
4. Dua Kasus mirip (untuk Detektor Duplikasi).
5. Hasil terkonfirmasi dengan bukti sintetis dan riwayat ber-hash-chain.
6. Ditutup beralasan.

Ditambah data agregat Dasbor Publik, termasuk satu kelompok `< 5` yang harus tersembunyi. Semua identitas fiktif.

## 8. Penerimaan

- Seluruh skenario demo PRD §7 berjalan di 360px tanpa gulir horizontal.
- Navigasi penuh lewat papan ketik; fokus terlihat; target sentuh minimal 44px.
- Status tidak pernah hanya berupa warna (selalu ikon + teks).
- Dengan sakelar AI mati: resi, tahap, tenggat, riwayat, PDF templat, dan dasbor tetap berfungsi.
- Pengguna yang bukan pemilik, dan Pendamping dengan izin dicabut, melihat Akses Ditolak meski tahu nomor Resi.
- Tidak ada dependensi baru kecuali disetujui.

