# Tiket Frontend Runutera

Acuan: [SPEC.md](./SPEC.md), [PRD.md](./PRD.md). Setiap tiket berdiri sendiri dan dikerjakan setelah semua tiket yang memblokirnya selesai. Urutan: fondasi → **Warga** dan **Publik** → **Petugas** → **Pendamping** → latihan demo.

Setiap tiket selesai bila: tampil benar di 360px, bisa dioperasikan dengan papan ketik, berjalan dengan AI hidup dan mati (bila relevan), dan `npm run lint` serta `npm run build` lolos.

---

## Fondasi

### T1 — Kontrak tipe dan data rekaan
Tulis `lib/types.ts` (SPEC §4) dan data Semarang di `lib/mock/` (SPEC §7). Buka PR khusus agar rekan Backend dan AI meninjau tipe sebelum API asli dibuat.
- **Diblokir oleh:** tidak ada
- **Selesai bila:** tipe dikompilasi; 6 Kasus rekaan terisi; PR ditinjau kedua rekan.

### T2 — Store demo dan aturan turunan
`lib/store.ts` (localStorage, `mockNow`, pengguna aktif, sakelar AI, reset) serta fungsi murni `sla.ts` dan `akses.ts` (termasuk `berlakuSampai` vs `mockNow`) dengan uji kecil (mis. 09.16 → "Lewat 1 menit"; `n=4` tersembunyi).
- **Diblokir oleh:** T1
- **Selesai bila:** uji lolos; perubahan di satu tab terbaca tab lain.

### T3 — Komponen dasar dan ikon
`components/icons/` (SVG inline) dan `components/ui/`: StatusBadge (peta status di usulan token), SlaCountdown, Timeline, AccessDenied, kerangka halaman 360px.
- **Diblokir oleh:** T1
- **Selesai bila:** setiap status punya ikon + teks; kontras sesuai token.

### T4 — Demo bar dan rute peran
Rute `/warga`, `/pendamping`, `/petugas`, `/publik`; DemoBar (pengalih peran, `mockNow` + lompat +16 menit dan +1 hari, sakelar AI, Reset), tampil hanya jika `NEXT_PUBLIC_DEMO=1`.
- **Diblokir oleh:** T2, T3
- **Selesai bila:** berpindah peran satu ketukan; build tanpa variabel itu tidak menampilkan bar.

---

## Warga

### T5 — Halaman Resi
Tahap sekarang, tenggat (SlaCountdown), timeline Tahapan, Status keutuhan, pembeda "Diterima di Runutera" vs "Diterima oleh instansi", tindakan berikutnya, tampilan Ditutup beralasan (alasan + jalur tindak lanjut), Akses Ditolak untuk non-pemilik.
- **Diblokir oleh:** T4

### T6 — Mulai Kasus baru
Pilih jalur (wilayah + kebutuhan → syarat, berkas, tautan SOP), kemungkinan di luar cakupan → bantuan manual, kirim → Resi. Kirim ulang tidak menggandakan Kasus. TanyaSOP (AI) dengan sumber, atau daftar panduan/FAQ/syarat statis saat AI mati.
- **Diblokir oleh:** T4

### T7 — Panel Izin Pendamping
Beri dan cabut izin untuk satu Kasus; pencabutan langsung terbaca layar Pendamping.
- **Diblokir oleh:** T5

---

## Publik

### T8 — Dasbor publik
Metrik F06 dari data agregat rekaan; kelompok `< 5` disembunyikan dengan penjelasan; tanpa login.
- **Diblokir oleh:** T4 (dapat dikerjakan paralel dengan T5–T7)

---

## Petugas

### T9 — Antrean dan perubahan Tahapan
Antrean unit; minta perbaikan, catat penerusan (waktu, tujuan, bukti), catat hasil (wajib referensi bukti); koreksi sebagai peristiwa baru; tampil di Resi Warga.
- **Diblokir oleh:** T5

### T10 — Tinjau berkas (Pre-Check Berkas)
Salinan tersensor (NIK/No. HP), hasil cek kelengkapan; saat AI mati: salinan ditahan, checklist manual, buka berkas asli secara sengaja.
- **Diblokir oleh:** T9

### T11 — Detektor Duplikasi
Kartu pasangan mirip dengan alasan, tandai Berkaitan/Berbeda tanpa memblokir pemohon; saat AI mati: pencarian manual di antrean.
- **Diblokir oleh:** T9

### T12 — Smart Escalation
Saat SLA terlewati (mis. 09.16 WIB), satu draf per kejadian keterlambatan; peninjauan dan persetujuan Petugas; saat AI mati: templat baku terisi dari riwayat terverifikasi; cetak via browser.
- **Diblokir oleh:** T9

---

## Pendamping

### T13 — Tampilan Pendamping terbatas
Hanya status Kasus saat ini dan daftar berkas yang perlu diperbaiki, unggah ulang (Kasus kembali ke pemeriksaan); tanpa riwayat dan data pribadi lain; izin dicabut → "Akses Ditolak / Izin Dicabut" seketika.
- **Diblokir oleh:** T7, T9

---

## Penutup

### T14 — Latihan demo 4 menit
Jalankan skenario PRD §7 empat kali dari Reset; periksa 360px, papan ketik, sakelar AI mati; perbaiki yang macet. Uji kegunaan dengan 5 orang (target 4 dari 5 menyebut tahap, tenggat, dan tindakan berikutnya).
- **Diblokir oleh:** T5–T13

