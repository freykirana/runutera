# Runutera

Aplikasi web mandiri tempat Warga melacak status pengurusan layanan publik (misalnya reaktivasi PBI JKN), tenggat waktunya, dan riwayat tahapan yang terverifikasi lewat satu Resi digital pribadi. Nama berasal dari *runut* (urutan/jejak) + *tera* (tanda/catatan resmi).

## Language

**Warga**:
Pengguna utama; orang yang mengajukan dan memantau permohonan layanan publik miliknya sendiri.
_Avoid_: User, pemohon, pelanggan

**Pendamping**:
Relawan yang diberi izin sementara oleh Warga untuk membantu pada satu Kasus saja.
_Avoid_: Wali, kuasa, helper

**Petugas**:
Pegawai instansi yang memeriksa antrean berkas dan memperbarui tahapan.
_Avoid_: Admin, staf, operator

**Publik**:
Pengunjung yang hanya melihat dasbor statistik agregat anonim.
_Avoid_: Tamu, guest

**Kasus**:
Proses pengurusan satu layanan publik; tempat Petugas dan Pendamping bekerja.
_Avoid_: Permohonan, tiket, case

**Resi**:
Nomor dan bukti pelacakan pribadi yang dipegang Warga untuk memantau perkembangan satu Kasus; membuka isinya tetap memerlukan izin.
_Avoid_: Tiket, receipt, tracking ID

**Tahapan**:
Satu langkah dalam riwayat Kasus, disahkan oleh Petugas dengan referensi bukti, dan membawa status keutuhan.
_Avoid_: Step, status, milestone

**Pilih jalur** / **Diajukan di Runutera** / **Dalam pemeriksaan** / **Diteruskan**:
Empat dari lima Tahapan sebuah Kasus (yang kelima adalah Hasil terkonfirmasi). "Diterima di Runutera" tidak sama dengan "Diterima oleh instansi"; keduanya harus tampil sebagai status berbeda.

**Hasil terkonfirmasi**:
Status akhir normal sebuah Kasus: layanan selesai dan hasilnya disahkan.
_Avoid_: Selesai, sukses

**Ditutup beralasan**:
Status akhir Kasus berupa penghentian administratif; wajib menyimpan alasan penutupan dan jalur tindak lanjut bagi Warga.
_Avoid_: Ditolak, dibatalkan, expired

**Status keutuhan**:
Penanda apakah catatan Tahapan masih utuh: VERIFIED, UNVERIFIED, atau TAMPER_ALERT.
_Avoid_: Validitas, integritas

**SLA**:
Tenggat waktu yang berlaku bagi instansi untuk menyelesaikan suatu Tahapan.
_Avoid_: Deadline, batas waktu

**Izin Pendamping**:
Hak sementara yang diberikan Warga kepada Pendamping untuk satu Kasus, dan dapat dicabut kapan saja.
_Avoid_: Akses, delegasi

## Modul AI

**TanyaSOP**:
Asisten tanya-jawab untuk Warga yang menjawab berdasarkan sumber SOP resmi.

**Pre-Check Berkas**:
Pemeriksaan kelengkapan dokumen, dengan tampilan salinan berkas yang menyamarkan NIK dan nomor HP bagi Petugas.
_Avoid_: Validasi berkas

**Smart Escalation**:
Deteksi keterlambatan SLA yang menyusun draf PDF tindak lanjut untuk ditinjau Petugas.
_Avoid_: Auto-eskalasi

**Detektor Duplikasi**:
Saran pasangan Kasus yang mirip di antrean Petugas, dinilai Berkaitan atau Berbeda.
_Avoid_: Deduplikasi
