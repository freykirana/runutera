# PRD Runutera — Pelacakan Pengurusan Layanan Publik
**Dokumen:** Product Requirements Document (Usulan MVP Lomba)  
**Versi:** 0.1  
**Nama Produk:** Runutera (gabungan *runut* dan *tera*; cadangan: Runtilas, Tilasigi)

## 1. Ringkasan & Masalah yang Diselesaikan
Bayangkan seorang warga sudah menyerahkan berkas reaktivasi PBI JKN. Dua hari kemudian ia ingin tahu di mana berkasnya, siapa yang sedang memeriksa, dan kapan ia perlu menindaklanjuti. **Runutera** menjawab tiga pertanyaan itu lewat satu resi pribadi.

- **Latar Belakang Masalah:** Dalam komposisi dugaan maladministrasi yang dilaporkan Ombudsman RI untuk 2025, penundaan berlarut mencapai 21,25% dan penyimpangan prosedur 18,79%. Di Jawa Tengah, Ombudsman juga mencatat kasus warga yang baru mengetahui kepesertaan PBI nonaktif ketika hendak menjalani cuci darah.
- **Hipotesis yang Diuji (Smart Governance & SDG 16):** Berbeda dengan pelacakan pengaduan umum seperti SP4N-LAPOR!, ketika satu layar menampilkan tahap, tenggat, dan bukti terakhir secara spesifik, warga dapat menentukan langkah berikutnya tanpa meminta petugas menjelaskan ulang.

### Keputusan Rilis Lomba
- **Masuk dalam demo:**
  - Satu contoh pengajuan reaktivasi peserta Jaminan Kesehatan Nasional (JKN) segmen Penerima Bantuan Iuran (PBI), memakai panduan PPID/Dinas Sosial Kota Semarang dan data warga rekaan.
  - Panduan jalur, resi pribadi, tenggat per tahap (SLA), riwayat yang dapat diperiksa keutuhannya, dasbor publik, dan empat asisten AI.
- **Dikembangkan setelah validasi (di luar lingkup demo):**
  - Alur koreksi data atau desil dalam Data Tunggal Sosial dan Ekonomi Nasional (DTSEN).
  - Pertukaran data langsung dengan sistem instansi dan pencatatan peristiwa langsung dari BPJS Kesehatan.

---

## 2. Empat Peran Pengguna & Batas Akses
Nomor resi berfungsi sebagai penunjuk kasus. Untuk membaca isinya, pengguna harus masuk dan memiliki hak atas kasus tersebut.

| Peran | Tugas dan Batas Akses |
| :--- | :--- |
| **Warga** | Memilih jalur layanan, mengirim berkas pengajuan, melihat resi sendiri, serta memberi atau mencabut izin pendamping untuk satu kasus secara langsung. |
| **Pendamping / Relawan** | Tampilan terbatas: hanya dapat melihat status kasus saat ini dan daftar berkas yang perlu dilengkapi/diperbaiki untuk kasus dan masa izin yang disetujui warga. Tidak dapat melihat riwayat kronologis penuh maupun data pribadi di luar kebutuhan unggah berkas. |
| **Petugas** | Membuka antrean unit sesuai penugasan, memeriksa berkas, meminta perbaikan, mencatat penerusan dan hasil akhir, serta meninjau saran AI. |
| **Publik** | Membuka dasbor tanpa akun untuk melihat ringkasan layanan. Halaman publik hanya menyajikan kelompok data agregat yang memenuhi ambang privasi (`>= 5` pemohon berbeda). |

---

## 3. Alur Tahapan Pengurusan (5 Tahapan + Status Akhir)
Sebagai contoh, panduan PPID Kota Semarang mengarahkan warga membawa Kartu Keluarga dan surat keterangan dari fasilitas kesehatan tingkat pertama ke Dinas Sosial, lalu memantau perkembangan di Mobile JKN. Di Runutera, status dan tindakan dicatat per tahap:

1. **Pilih jalur**
   - Warga memilih wilayah dan kebutuhan lewat pertanyaan singkat. Aplikasi menampilkan syarat, kanal, serta panduan resmi yang sesuai. Jika jalur belum jelas, warga mendapat pilihan bantuan manual.
2. **Diajukan di Runutera**
   - Warga mengirim pengajuan dan menerima satu resi acak. Layar wajib membedakan secara tegas antara status **"Diterima di Runutera"** dengan **"Diterima oleh instansi"**.
3. **Dalam pemeriksaan**
   - Petugas memeriksa berkas. Jika perlu perbaikan, warga (atau pendamping berizin) melihat bagian yang perlu dilengkapi. Sesudah berkas diunggah ulang, kasus kembali ke pemeriksaan.
4. **Diteruskan**
   - Petugas merekam waktu, tujuan instansi, dan bukti penyerahan. Resi menampilkan status **"Menunggu jawaban instansi"** beserta tindakan yang tersedia untuk menindaklanjuti.
5. **Hasil terkonfirmasi** *(Terminal State 1 — Selesai Normal)*
   - Petugas merekam hasil dan referensi bukti dari instansi. Keterangan **"Aktif"** hanya tampil bila bukti mengonfirmasinya.

**Status Akhir Alternatif — Ditutup beralasan** *(Terminal State 2 — Penghentian Administratif)*
- Digunakan apabila pengurusan dihentikan secara administratif di tengah proses. Wajib menampilkan alasan penutupan dan jalur tindak lanjut yang dapat ditempuh warga.

---

## 4. Aturan Tenggat per Tahap (SLA)
- Standar waktu layanan (SLA) mengikuti SOP yang berlaku dengan menyimpan versi aturan, titik mulai, kalender kerja, dan zona waktu **WIB** bersama tenggat.
- Gunakan standar instansi jika sumbernya menyebut tahap tersebut. Jika belum ada, tampilkan label **"Target internal demo"** atau **"Menunggu informasi tenggat instansi"**.
- Jeda waktu (*paused*) hanya berlaku bila aturan tahap mengizinkan; saat dijeda dan dilanjutkan, tampilkan alasan serta waktu kejadian.
- **Acuan & Contoh Jam Demo:**
  - Lampiran IV Standar Dinas Sosial Semarang menyebut **30 menit** pada hari kerja setelah berkas dinyatakan lengkap untuk layanan administratif keluaran surat.
  - **Simulasi Demo:** Berkas lengkap pukul **09.00 WIB** dengan target simulasi **15 menit**. Saat jam digeser ke **09.16 WIB**, resi menampilkan **"Lewat 1 menit"**, tahap tetap **"Dalam pemeriksaan"**, dan petugas menerima satu draf tindak lanjut dari AI.

---

## 5. Kriteria Penerimaan Fitur Inti (F01 – F06)
- **F01 — Panduan:** Pilihan wilayah dan kebutuhan yang cocok menghasilkan jalur, daftar berkas, dan tautan SOP. Jawaban di luar cakupan menawarkan bantuan manual serta menjelaskan informasi yang masih diperlukan.
- **F02 — Resi dan Akses:** Pengiriman ulang yang sama bersifat idempoten (menghasilkan satu pengajuan dengan resi acak). Pemilik dapat membukanya; pengguna lain dan pendamping yang izinnya sudah dicabut langsung ditolak (`Akses Ditolak`) meskipun mengetahui nomor resi.
- **F03 — Perubahan Tahap:** Petugas berwenang dapat meminta perbaikan dan mencatat penerusan. Warga melihat waktu, peran pelaku, dan tindakan berikutnya. Status hasil membutuhkan referensi bukti. Koreksi dicatat sebagai peristiwa baru.
- **F04 — Tenggat:** Perhitungan mengikuti versi aturan saat tahap dimulai, termasuk hari libur atau jeda yang sah. Saat batas terlewati, penanda terlambat muncul satu kali per kejadian keterlambatan; penyegaran halaman tidak menggandakan draf.
- **F05 — Riwayat Terverifikasi:** Setiap kasus memiliki urutan peristiwa *append-only* dengan sidik digital berantai (*hash-chain*). Mengubah satu kejadian atau menghapus ujung riwayat menghasilkan peringatan manipulasi (`TAMPER_ALERT`). Kejadian setelah titik verifikasi terakhir ditandai `UNVERIFIED` (*Belum diverifikasi*).
- **F06 — Dasbor Publik:** Menampilkan jumlah kasus aktif pada akhir bulan, kasus ditutup administratif secara terpisah, rata-rata waktu layanan selesai (dalam jam kalender beserta jumlah kasus pembaginya), serta tahap dengan waktu tunggu terlama (*bottleneck* beserta jumlah pengamatan). Kelompok dengan `< 5` pemohon berbeda disembunyikan demi menjaga privasi.

---

## 6. Empat Asisten AI & Mode Manual (Fallback)
Keempat modul berjalan di sisi server setelah pencatatan kasus berhasil, dan masing-masing harus memiliki antarmuka manual ketika layanan AI dimatikan atau *timeout*:

- **A01 — TanyaSOP:**
  - *Mode AI:* Warga bertanya dengan bahasa sehari-hari; sistem menjawab berbasis sumber SOP resmi (RAG) dan menautkan pasal/halaman pendukung. Jika tidak ada dasar atau konflik sumber, sistem menampilkan alasan dan kanal konfirmasi.
  - *Fallback AI Mati:* Menampilkan daftar panduan statis, FAQ, dan daftar syarat resmi tanpa kolom chat.
- **A02 — Pre-Check Berkas & Sensor Privasi:**
  - *Mode AI:* Pemeriksaan otomatis jenis & kelengkapan berkas serta pembuatan salinan gambar/teks yang menyamarkan NIK dan nomor HP. Berkas asli disimpan privat untuk petugas berizin.
  - *Fallback AI Mati:* Salinan otomatis ditahan (tetap tersensor secara bawaan); petugas berizin menggunakan checklist verifikasi manual dan tombol buka berkas asli secara sengaja (*deliberate reveal*).
- **A03 — Smart Escalation:**
  - *Mode AI:* Mendeteksi keterlambatan SLA lalu menyusun draf PDF tindak lanjut berisi kronologi terverifikasi (tanpa identitas sensitif), tahap tertunda, dan tujuan instansi untuk ditinjau/disetujui petugas.
  - *Fallback AI Mati:* Menyediakan templat PDF baku yang sudah terisi otomatis (*pre-filled*) dari log riwayat terverifikasi untuk ditinjau dan dicetak petugas.
- **A04 — Detektor Duplikasi Kasus:**
  - *Mode AI:* Menyarankan pasangan pengajuan yang mirip di antrean petugas beserta alasannya; petugas menandai **"Berkaitan"** atau **"Berbeda"** tanpa memblokir hak pemohon.
  - *Fallback AI Mati:* Petugas menggunakan kolom pencarian manual di antrean kasus.

---

## 7. Target Uji & Skenario Demo Empat Menit
- **Target Kegunaan Seluler:** Minimal 4 dari 5 penguji dapat menyebut tahap saat ini, tenggat, dan tindakan berikutnya tanpa petunjuk pada layar lebar **360 piksel**, serta mendukung navigasi penuh via papan ketik (*keyboard*).
- **Target Ketahanan AI Mati:** Dengan seluruh modul AI dimatikan, resi, perubahan tahap, tenggat, riwayat, PDF manual, dan dasbor publik tetap berfungsi normal (waktu buka resi P95 maksimal 2 detik).

### Skenario Demo 4 Menit
1. **0–1 menit:** Warga memilih pengurusan reaktivasi PBI Kota Semarang, membuka sumber jawaban TanyaSOP, dan menerima resi. Pendamping yang diberi izin membantu memperbaiki berkas (dan diuji pencabutan izinnya).
2. **1–2 menit:** Petugas melihat hasil cek kelengkapan dan salinan berkas tersensor. Dua pengajuan yang mirip ditinjau sebagai pasangan duplikasi. Petugas mengonfirmasi kelengkapan dan memulai tenggat tahap.
3. **2–3 menit:** Jam simulasi digeser melewati tenggat (`09.00` ke `09.16 WIB`). Warga melihat label `"Lewat 1 menit"`. Petugas memeriksa kronologi lalu menyetujui draf PDF eskalasi. Resi menunjukkan `"Menunggu jawaban instansi"` setelah bukti penerusan dicatat.
4. **3–4 menit:** Buka contoh kasus kedua dengan bukti hasil sintetis (`Hasil terkonfirmasi`) dan verifikasi riwayatnya. Buka Dasbor Publik untuk melihat tahap dengan waktu tunggu terlama serta penyembunyian kelompok kecil (`< 5` pemohon). Matikan layanan AI lewat sakelar demo lalu buka kembali resi dan workspace petugas untuk menunjukkan alur manual.
