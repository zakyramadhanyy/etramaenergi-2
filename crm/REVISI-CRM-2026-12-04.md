# Report Revisi UI CRM — Feedback Voice Note 04/12/2026

Sumber: `WhatsApp Audio 2026-12-04 at 10.50.15.mp4` (±5 menit, Bahasa Indonesia). Transkrip otomatis (Whisper, lokal) ada di [Lampiran](#lampiran--transkrip-voice-note).
Dibandingkan dengan: PRD CRM 1.0 & Super Admin 1.1 dan prototipe di folder `crm/`, `assets/js/crm.js`.

> **Catatan transkripsi.** Beberapa istilah salah dengar oleh mesin dan saya tafsirkan sebagai berikut:
> "dekapan" → **deadline** · "unwizzing" / "amazing" → **aanwijzing** · "sisa" / "sias" → **sales** · "polit" / "lech" → **Lead** · "chartet" / "chat-up" → **catat**.
> Tafsiran ini perlu Anda cek sekali dengan si pemberi feedback (lihat [Pertanyaan terbuka](#3-pertanyaan-terbuka-untuk-klien)).

---

## 1. Ringkasan

Voice note menjelaskan ulang alur tender → SPK dari sudut pandang user. Sebagian besar alur prototipe sudah sesuai. Revisi utamanya:

1. **Visibilitas data antar departemen tidak simetris.** Marketing hanya melihat datanya sendiri, sedangkan Sales melihat data Sales dan Marketing.
2. **Tiga tanggal kunci tender**: submission deadline, tanggal site survey, dan tanggal aanwijzing. Ketiganya bisa diisi saat membuat tender atau sesudahnya.
3. **Prioritas tender dihitung otomatis** dari data detail tender (skoring), bukan dipilih manual oleh Lead.
4. **Site survey disederhanakan**: opsional, cukup mencatat tanggal. Tidak ada undangan, tim surveyor, atau upload report. Pemberi feedback menyebut ini sebagai *perubahan dari PRD*.
5. Penyesuaian kecil di tahap klarifikasi/negosiasi dan label SPK (SPK berasal dari klien, bukan dari ETrama).

Proposal, review SPK/Lembar Review, dan serah terima ke Finance **sudah sesuai** dan tidak perlu diubah, cukup dicek ulang.

> **Keputusan 04/12/2026:** alur di voice note dijadikan acuan UI (permintaan pemilik proyek: "ubah semua UI UX sesuai dengan keputusan transkrip voice note"). R3, R4, R7, R8, dan R10 sudah dikerjakan tanpa menunggu jawaban klien. Yang masih contoh: kriteria, bobot, dan ambang skor prioritas (R3). Pertanyaan di bagian 3 tetap perlu dikirim untuk konfirmasi.

### Alur menurut voice note vs prototipe sekarang

| # | Menurut voice note | Prototipe sekarang | Selisih |
|---|---|---|---|
| 1 | Sales/Marketing dapat info tender | Staf mencatat info tender | Sesuai |
| 2 | Kumpulkan & input **detail tender + 3 tanggal** (bisa di awal atau belakangan) | Form tender berisi batas pendaftaran & batas pengiriman proposal | **Revisi R2** · ✅ selesai Phase 2 |
| 3 | Data detail → **perhitungan → prioritas** (tinggi/sedang/rendah) | Lead memilih prioritas manual + tanggal meeting | **Revisi R3** · ✅ skor otomatis (kriteria contoh) |
| 4 | Rapat Direksi: ikut / tidak ikut. Tidak ikut → tender ditutup | Lead mencatat keputusan Direksi | Sesuai |
| — | *(tidak disebut)* | Checklist dokumen pendaftaran → review kelengkapan → konfirmasi keikutsertaan | **R4** · ✅ dihapus, ikut voice note |
| 5 | Site survey **opsional, hanya catat tanggal** | Undangan (lokasi, kontak, file) + tim surveyor + upload report | **Revisi R5** · ✅ selesai Phase 2 |
| 6 | Klien beri TOR/RFP → cek dokumen yang perlu → input dokumen → review kelengkapan Lead → kirim proposal | Sama | Sesuai (R6) |
| 7 | Lolos / tidak. Tidak lolos → tutup. Lolos → tahap "verifikasi" (disebut mungkin = aanwijzing) | Lolos → status **Klarifikasi** | **R7** · ✅ status & tab **Verifikasi** |
| 8 | Meeting klarifikasi (Lead catat) → revisi proposal (Staf) → harga final (Lead) → **klien: lolos / tidak** → negosiasi (Lead) → menang / tidak | Meeting → revisi → harga final → review revisi → pengajuan final → negosiasi → hasil | **R8** · ✅ gerbang evaluasi harga; review revisi & pengajuan final dihapus |
| 9 | Menang → Staf input SPK; **SPK milik klien, bukan SPK ETrama** | Register SPK "Dokumen dari klien" | Penyesuaian label (R9) · ✅ selesai Phase 4 |
| 10 | SPK direview, TTD manual dari manager/reviewer → input hasil Lembar Review → semua poin sesuai → klien kirim SPK terbaru → disahkan | Review Awal → Reviewer → Lembar Review → Konfirmasi klien/Negosiasi → Persetujuan Direksi → Tanda tangan → Disahkan | **R10** · ✅ Review Awal & Persetujuan Direksi dihapus; diganti "minta SPK terbaru ke klien" |
| 11 | Disahkan → masuk Finance | Kotak Masuk SPK/PKS → Sales Order | Sesuai |

---

## 2. Daftar revisi

Kejelasan: **Jelas** = bisa langsung dikerjakan · **Sebagian** = arah jelas, detail perlu dipastikan · **Konfirmasi** = jangan dikerjakan sebelum dijawab klien.

| ID | Area | Feedback (menit di voice) | Kondisi sekarang | Perubahan yang dibutuhkan | Prioritas | Kejelasan |
|---|---|---|---|---|---|---|
| **R1** | Akses data per departemen | Marketing hanya melihat data kliennya sendiri; Sales melihat data Marketing dan Sales (00:23–00:34) | Staf hanya melihat departemennya sendiri, Lead melihat semua (`assets/js/crm.js:105` `canView`) | Staf Sales & Tender juga **melihat** tender/SPK Marketing (mode lihat; aksi tetap milik departemen pemilik). Staf Marketing tetap hanya departemennya. Berlaku di daftar, detail, dashboard, report, notifikasi, pencarian (semua lewat `CRM.visible`). Ini **mengubah PRD §3.4 d** (Monitoring Staf: "departemen sendiri") | Tinggi | Sebagian: apakah Lead Marketing juga dibatasi? |
| **R2** | Data & jadwal tender | 3 tanggal: submission deadline, site survey, aanwijzing. Bisa diisi di awal atau setelah tender dibuat (00:51–01:19) | Form tender: batas pendaftaran & batas pengiriman proposal (`crm.js:778-779`); modal "Batas waktu klien" (`tender-detail.html:315-322`); header detail (`tender-detail.html:112-114`) | Tambah grup **Jadwal tender**: Submission deadline (tanggal + jam), Tanggal site survey (opsional), Tanggal aanwijzing (opsional). Ketiganya ada di form buat tender dan bisa diisi/diubah dari detail tender. Tampilkan sebagai satu kartu di header detail, dengan chip SLA untuk submission deadline | Tinggi | Sebagian: apakah "submission deadline" = batas pengiriman proposal? Apakah batas pendaftaran tetap ada? |
| **R3** | Prioritas tender | Ada data detail yang diisi, lalu ada perhitungan yang menghasilkan prioritas tinggi/rendah, sebelum rapat Direksi (01:45–02:15) | Lead memilih Tinggi/Sedang/Rendah manual + tanggal meeting (`tender-detail.html:380-387`) | Form **Penilaian prioritas** di detail tender: beberapa kriteria → skor otomatis → label prioritas (Tinggi/Sedang/Rendah) tampil read-only sebelum keputusan Direksi. Kriteria, bobot, dan ambang skor sebaiknya bisa diatur Super Admin (Pengaturan CRM) | Tinggi | **Konfirmasi**: kriteria & rumus belum disebut |
| **R4** | Tahap pendaftaran | Voice hanya menyebut: info → detail + tanggal → prioritas → Direksi (00:38–02:28) | Ada checklist dokumen pendaftaran, review kelengkapan Lead, dan konfirmasi keikutsertaan ke klien (`tender-detail.html:151-183`) | Opsi A: tetap ada (voice hanya meringkas). Opsi B: dihapus, tahap pendaftaran = detail tender + skor + keputusan Direksi | Sedang | **Konfirmasi** |
| **R5** | Site survey | Tidak selalu ada. Sales/Marketing hanya mencatat tanggal. Tidak perlu input lain, tidak perlu upload report; "ada perubahan dari PRD" (02:28–03:00) | Tab Site survey: undangan (lokasi, tanggal, kontak, file wajib), tim surveyor + SLA H+1, upload report (`tender-detail.html:185-201`, `419-451`) | Hapus form undangan, tim surveyor, upload report, SLA `t_surveyor`, dan notifikasi "Undangan site survey baru". Site survey cukup **satu tanggal opsional** di Jadwal tender (R2) + pilihan "Tidak ada site survey". Tab Site survey dihapus atau diganti ringkasan tanggal | Tinggi | Jelas |
| **R6** | Proposal | TOR/RFP → cek dokumen yang perlu → input dokumen → review kelengkapan Lead → kirim proposal (03:00–03:19) | Sudah sama | Tidak ada perubahan; cek ulang setelah R2 karena batas dokumen proposal dihitung dari submission deadline | — | Jelas |
| **R7** | Nama tahap setelah lolos | "Lanjut ke tahap verifikasi… kalau nggak salah verifikasi itu yang aanwijzing" (03:21–03:31) | Lolos → status **Klarifikasi** | Pemberi feedback sendiri ragu. Aanwijzing biasanya sebelum pengiriman proposal dan sudah tercakup sebagai tanggal di R2. Usulan: nama tahap tetap **Klarifikasi**, kecuali klien memakai istilah "Verifikasi" | Rendah | **Konfirmasi** |
| **R8** | Klarifikasi & negosiasi | Meeting klarifikasi (Lead) → revisi proposal (Staf) → harga final (Lead) → klien: lolos/tidak → negosiasi (Lead) → menang/tidak (03:35–04:00) | Meeting → revisi → harga final → review revisi → pengajuan final → negosiasi → hasil (`tender-detail.html:231-276`) | Kemungkinan perlu **gerbang "hasil evaluasi harga: lolos / tidak lolos"** setelah harga final, sebelum negosiasi (tidak lolos → tender ditutup). Review revisi & pengajuan final tidak disebut: tetap atau dihapus? | Sedang | **Konfirmasi** |
| **R9** | Label SPK | "SPK-nya dari SPK si klien, bukan dari SPK ETrama" (04:00–04:13) | Form register sudah berjudul "Dokumen dari klien", tetapi ID internal `SPK-2026-0003` tampil di daftar/notifikasi/breadcrumb dan bisa dikira nomor SPK ETrama | Jadikan **nomor dokumen klien** sebagai identitas utama di daftar, detail, breadcrumb, notifikasi. ID internal diganti label/prefix netral (mis. `REG-2026-0003`, "ID register"). Tambah teks bantu "Nomor SPK/PKS sesuai dokumen dari klien" | Sedang | Jelas |
| **R10** | Review & pengesahan SPK | Review → TTD manual manager/reviewer → input Lembar Review → semua poin sesuai → klien kirim SPK terbaru → disahkan → Finance (04:13–05:01) | Sudah sesuai (`crm/spk-detail.html`, `crm/lembar-review.html`) | Tidak ada perubahan wajib. Konfirmasi apakah langkah **Review Awal** dan **Persetujuan Direksi** tetap ada (voice tidak menyebut keduanya) | Rendah | Konfirmasi ringan |
| **R11** | Turunan | — | Dashboard, report, notifikasi, Super Admin SLA CRM, mock data, tab Dokumen, `design.html` | Sesuaikan setelah R1–R9: kolom report (tanggal site survey, aanwijzing, skor prioritas), hapus SLA/notifikasi site survey, mock data tender baru, panduan UX | Sedang | Mengikuti revisi lain |

---

## 3. Pertanyaan terbuka untuk klien

Kirim sekaligus agar Phase 3–4 tidak tertahan:

1. **Kriteria prioritas (R3):** data apa saja yang dinilai (mis. nilai proyek, kategori klien, kapasitas kWp, lokasi, peluang menang, kesiapan dokumen) dan bagaimana rumusnya? Apakah ada spreadsheet penilaian yang sekarang dipakai?
2. **Batas skor (R3):** berapa skor untuk Tinggi / Sedang / Rendah? Apakah Lead boleh mengoreksi hasil hitungan sistem?
3. **Tanggal (R2):** apakah "submission deadline" = batas pengiriman proposal? Apakah "batas pendaftaran" masih dipakai?
4. **Checklist pendaftaran (R4):** apakah checklist dokumen pendaftaran, review kelengkapan, dan konfirmasi keikutsertaan ke klien tetap ada?
5. **Visibilitas (R1):** apakah Lead Marketing juga hanya melihat data Marketing? Apakah Staf Sales boleh mengubah data Marketing, atau hanya melihat?
6. **Nama tahap (R7):** setelah proposal lolos, tahapnya disebut "Klarifikasi" atau "Verifikasi"?
7. **Gerbang harga final (R8):** apakah ada pengumuman lolos/tidak dari klien setelah harga final, sebelum negosiasi? Apakah review revisi dan pengajuan final oleh Lead tetap dicatat?
8. **SPK (R10):** apakah langkah Review Awal oleh Lead dan Persetujuan Direksi sebelum tanda tangan tetap dicatat?

---

## 4. Rencana perbaikan per phase

Urutan dibuat agar yang sudah jelas bisa jalan lebih dulu, sedangkan yang menunggu jawaban klien di belakang.

| Phase | Isi | Revisi | Bisa mulai |
|---|---|---|---|
| 0 | Konfirmasi klien + catat perubahan PRD | Semua | Sekarang |
| 1 | Visibilitas data antar departemen | R1 | ✅ Selesai 04/12/2026 (asumsi default, lihat catatan Phase 1) |
| 2 | Jadwal tender (3 tanggal) + site survey disederhanakan | R2, R5, R6 | ✅ Selesai 04/12/2026 (UI saja, lihat catatan Phase 2) |
| 3 | Skor prioritas otomatis + tahap pendaftaran | R3, R4 | ✅ Selesai 04/12/2026 mengikuti voice note (kriteria skor masih contoh) |
| 4 | Klarifikasi/negosiasi + label SPK | R7, R8, R9, R10 | ✅ Selesai 04/12/2026 mengikuti voice note |
| 5 | Turunan, data simulasi, QA menyeluruh | R11 | ✅ Selesai 04/12/2026 (QA ulang dengan alur voice note) |

> **Lingkup: UI saja.** Semua phase hanya mengubah tampilan (layar, form, badge, state) dengan data simulasi. Interaksi cukup disimulasikan JS ringan, tanpa membangun logika baru seperti mesin skor, kalkulator SLA, atau aturan akses yang rumit. Bila sebuah fitur butuh perhitungan (mis. skor prioritas), tampilkan UI-nya dengan hasil contoh dan tandai rumus aslinya "menunggu konfirmasi klien". Setiap prompt di bawah dijalankan dengan aturan ini.

Setiap phase ditutup dengan: buka halaman di browser (`python3 -m http.server 8000`), coba semua "Lihat sebagai" CRM, pastikan tidak ada error di console, lalu klik **Reset data** dan ulangi sekali.

Karena data simulasi tersimpan di localStorage, setiap phase yang mengubah struktur data harus **menaikkan versi prefix DB** di `assets/js/domain.js` (`etrama.db.v5.` → `v6`, dst.) supaya data lama tidak bentrok.

### Phase 0 — Konfirmasi & dokumen

- Kirim [8 pertanyaan](#3-pertanyaan-terbuka-untuk-klien) ke klien.
- Tambahkan bagian CRM ke `CLAUDE.md` (sekarang masih menyebut CRM di luar ruang lingkup) beserta daftar perubahan PRD dari voice note ini, supaya sesi berikutnya tidak kembali ke PRD lama.

**Selesai bila:** jawaban klien tercatat di dokumen ini (bagian 3) dan `CLAUDE.md` memuat aturan CRM terbaru.

**Prompt:**
```text
Baca crm/REVISI-CRM-2026-12-04.md dan crm/PRD ETRAMA CRM 1.0 & SUPER ADMIN 1.1.md.
Perbarui CLAUDE.md: tambahkan bagian "CRM Module 1.0" (ruang lingkup, peran Staf/Lead per departemen
Sales & Tender Administration dan Marketing Specialist, alur tender & SPK/PKS, titik temu ke Finance),
hapus CRM dari daftar "Di luar ruang lingkup", tambahkan file CRM ke struktur folder, dan tambahkan
subbagian "Perubahan dari PRD (feedback 04/12/2026)" berisi revisi R1–R10 beserta status konfirmasinya.
Jangan ubah kode.
```

### Phase 1 — Visibilitas data antar departemen (R1)

> **Status: selesai 04/12/2026.** Diuji di browser dengan semua opsi "Lihat sebagai" CRM, tanpa error console.
> - Aturan di satu tempat: `STAF_VIEW_SCOPE` + `CRM.viewDepts()` / `CRM.multiDept()` di `assets/js/crm.js`. `canView` memakainya, sehingga daftar, detail, dashboard, report, badge sidebar, dan pencarian Ctrl+K ikut.
> - Admin Tender: 13 tender & 9 SPK/PKS (Sales + Marketing), filter Departemen muncul, data Marketing tampil dengan banner **Mode lihat** dan semua tombol aksi disabled + tooltip.
> - Staf Marketing: 4 tender & 2 SPK/PKS (Marketing saja), tanpa filter Departemen; membuka tender Sales menampilkan "Tender milik departemen lain".
> - Form register SPK/PKS: dropdown tender menang hanya berisi tender departemen sendiri (Staf Sales tidak bisa me-register SPK dari tender Marketing).
> - Lead & Super Admin tidak berubah (melihat semua). Lead juga mendapat banner Mode lihat di dokumen departemen lain.
> - **Masih asumsi** (pertanyaan no. 5): Lead Marketing tetap melihat semua departemen, dan Staf Sales hanya *melihat* data Marketing. Bila klien menjawab lain, cukup ubah `viewDepts()` / `STAF_VIEW_SCOPE`.
> - Notifikasi tidak diubah: notifikasi tetap per role dan departemen pemilik tugas, jadi Staf Sales tidak menerima tugas Marketing yang tidak bisa ia kerjakan.

- `CRM.canView` (`assets/js/crm.js:105`): Staf Sales & Tender (`dept: 'STA'`) melihat data `STA` + `MS`; Staf Marketing hanya `MS`. Lead & Super Admin tetap melihat semua *(sesuaikan bila jawaban no. 5 berbeda)*.
- `CRM.can` tetap memblokir aksi pada data departemen lain: data Marketing di akun Sales tampil **mode lihat** dengan tooltip alasan.
- Filter "Departemen" di daftar tender/SPK dan report muncul untuk Staf Sales.
- Teks yang menjelaskan visibilitas (empty state, profil, `design.html`) disesuaikan.

**Selesai bila:** sebagai Admin Tender terlihat tender/SPK Marketing tanpa tombol aksi aktif; sebagai Staf Marketing data Sales tidak muncul di daftar, dashboard, report, notifikasi, maupun pencarian Ctrl+K.

**Prompt:**
```text
Kerjakan Phase 1 di crm/REVISI-CRM-2026-12-04.md (revisi R1, visibilitas data antar departemen CRM).
Aturan: Staf Sales & Tender Administration (dept STA) dapat MELIHAT tender dan SPK/PKS milik STA dan
Marketing Specialist (MS); Staf Marketing hanya melihat milik MS; Lead dan Super Admin melihat semua.
Aksi (input, catat, upload) tetap hanya untuk departemen pemilik data: tombol disabled + tooltip alasan.
Ubah di satu titik (CRM.canView / CRM.can di assets/js/crm.js) agar daftar, detail, dashboard, report,
notifikasi, dan pencarian ikut. Tampilkan filter Departemen untuk Staf STA. Beri komentar
<!-- ASUMSI: ... --> untuk bagian yang belum dikonfirmasi klien. Setelah selesai, buka di browser,
coba semua opsi "Lihat sebagai" CRM, dan pastikan tidak ada error console.
```

### Phase 2 — Jadwal tender & site survey disederhanakan (R2, R5, R6)

> **Status: selesai 04/12/2026 (UI saja).** Diuji di browser sebagai Admin Tender, Staf Marketing, Lead Sales & Tender, dan Super Admin, tanpa error console.
> - Form **Catat info tender**: grup **Jadwal tender** (Submission deadline, Tanggal site survey + centang "Tidak ada site survey", Tanggal aanwijzing), semuanya opsional.
> - Detail tender: kartu **Jadwal tender** di header (tanggal kosong tampil "Belum diisi"); tombol **Ubah jadwal** menggantikan "Batas waktu klien". Staf hanya melengkapi yang kosong, Lead mengubah yang sudah terisi dengan alasan wajib. Perubahan masuk tab Riwayat dan Log History.
> - Site survey: tab, form undangan, tim surveyor, upload report, SLA `t_surveyor`, jenis notifikasi "Undangan site survey", dan dokumen survey di tab Dokumen sudah dihapus. Link lama `?tab=survey` diarahkan ke tab default.
> - Label "Batas pengiriman proposal" diganti **Submission deadline**; batas dokumen proposal tetap dihitung dari tanggal ini.
> - Mock data diperbarui dengan variasi jadwal (lengkap, sebagian, kosong, tanpa site survey). Prefix DB naik ke `etrama.db.v6.`, jadi data simulasi lama di browser otomatis diganti.
> - **Masih asumsi** (pertanyaan no. 3): Submission deadline = batas pengiriman proposal; Batas pendaftaran klien tetap ada di form dan modal.

- Model tender: tambah `aanwijzingDate`, `surveyDate` (opsional), `noSurvey` (boolean); `proposalDeadline` dilabeli **Submission deadline** *(asumsi jawaban no. 3)*. Batas pendaftaran dipertahankan sampai dikonfirmasi.
- Form buat tender (`CRM.forms.tender`, `assets/js/crm.js:761`): grup **Jadwal tender** dengan 3 tanggal, semuanya opsional saat dibuat.
- Detail tender: kartu Jadwal tender di header (`tender-detail.html:112-114`) + tombol **Ubah jadwal** (mengganti modal "Batas waktu klien"), dengan riwayat perubahan di tab Riwayat/Log.
- Site survey: hapus form undangan, tim surveyor, upload report, SLA `t_surveyor` (`mock-data.js:414`, `super-admin/crm-sla.html`), notifikasi tipe `survey`, dan grup "Keikutsertaan & site survey" di tab Dokumen. Tab Site survey dihapus; tanggalnya cukup di Jadwal tender, dengan opsi "Tidak ada site survey".
- Pastikan batas dokumen proposal (H-1 dan 3 jam sebelum batas) tetap dihitung dari submission deadline.

**Selesai bila:** tender baru bisa dibuat dengan 0–3 tanggal, tanggal bisa dilengkapi belakangan dari detail, tidak ada lagi jejak undangan/tim surveyor/report di UI, dan checklist proposal tetap menghitung batas dengan benar.

**Prompt:**
```text
Kerjakan Phase 2 di crm/REVISI-CRM-2026-12-04.md (revisi R2, R5, R6).
1) Tender punya grup "Jadwal tender": Submission deadline (tanggal+jam, = batas pengiriman proposal),
   Tanggal site survey (opsional, bisa ditandai "Tidak ada site survey"), Tanggal aanwijzing (opsional).
   Ketiganya bisa diisi di form buat tender ATAU belakangan lewat tombol "Ubah jadwal" di detail tender;
   tampilkan sebagai satu kartu di header detail tender. Perubahan tercatat di riwayat & log history.
2) Site survey disederhanakan sesuai feedback (perubahan dari PRD): hapus form undangan, tim surveyor,
   upload report, SLA t_surveyor, notifikasi "Undangan site survey baru", dan dokumen survey di tab Dokumen.
   Hapus tab Site survey di detail tender.
3) Pastikan batas dokumen proposal tetap dihitung dari submission deadline.
Perbarui mock data tender, naikkan prefix DB di assets/js/domain.js, sesuaikan super-admin/crm-sla.html.
Cek di browser dengan semua "Lihat sebagai" CRM dan pastikan tidak ada error console.
```

### Phase 3 — Skor prioritas otomatis & tahap pendaftaran (R3, R4)

> **Status: selesai 04/12/2026 mengikuti voice note (UI saja).** Prefix DB naik ke `etrama.db.v8.`.
> - Status tender baru: **Input Detail → Menunggu Keputusan → Ikut Tender → Penyusunan Proposal → Proposal Terkirim → Verifikasi → Negosiasi → Menang** (tutup: Tidak Ikut, Tidak Lolos, Tidak Menang). Tab pertama detail tender jadi **Detail & prioritas**.
> - **R3:** Staf mengisi **Penilaian prioritas** (modal): nilai proyek & kategori klien terisi otomatis dari detail tender, sisanya dipilih (peluang menang, kesiapan tim & dokumen, lokasi). Skor 0–100 dan label Tinggi/Sedang/Rendah muncul langsung saat memilih. Setelah disimpan → status Menunggu Keputusan, Lead diberi notifikasi. Kriteria, bobot (30/20/25/15/10) dan ambang (Tinggi ≥75, Sedang ≥50) di `CRM.PRIORITY_CRITERIA` adalah **contoh**, ditandai di UI. Halaman pengaturan kriteria di Super Admin belum dibuat (menunggu kriteria final).
> - **Keputusan rapat Direksi** dicatat Lead setelah skor ada. Ikut → Ikut Tender (Staf diberi notifikasi: catat site survey bila ada, buat checklist TOR/RFP). Tidak ikut → tender ditutup.
> - **R4:** checklist dokumen pendaftaran, review kelengkapan, konfirmasi keikutsertaan, batas pendaftaran klien, serta template & SLA tahap Pendaftaran dihapus. SLA baru: `t_prioritas` (Staf, H+1 sejak info) dan `t_keputusan` (Lead, H+1 setelah skor).
> - Report Tender menampilkan skor di kolom Prioritas (export ikut). Monitoring: "Belum dinilai" menggantikan "Belum dipetakan".

- Super Admin → Pengaturan CRM: halaman/section **Kriteria prioritas** (nama kriteria, pilihan nilai + skor, bobot, ambang Tinggi/Sedang/Rendah). Lead melihat (read-only), sama seperti pengaturan CRM lain.
- Detail tender, tahap pendaftaran: form **Penilaian prioritas** → skor total & label prioritas dihitung otomatis dan tampil read-only. Tombol "Catat keputusan Direksi" aktif setelah penilaian diisi.
- Ganti modal prioritas manual (`tender-detail.html:380-387`) dan sesuaikan SLA `t_prioritas`.
- R4 sesuai jawaban klien: pertahankan atau hapus checklist pendaftaran, review kelengkapan, dan konfirmasi keikutsertaan (`tender-detail.html:151-183`), lalu sesuaikan status tender dan `CRM.tenderTasks`.

**Selesai bila:** mengubah isi penilaian langsung mengubah skor & label; keputusan Direksi tidak bisa dicatat sebelum ada prioritas; daftar tender bisa difilter per prioritas.

**Prompt:**
```text
Kerjakan Phase 3 di crm/REVISI-CRM-2026-12-04.md (revisi R3 dan R4), memakai jawaban klien di bagian 3.
1) Super Admin > Pengaturan CRM: tambah pengaturan "Kriteria prioritas" (kriteria, opsi nilai + skor,
   bobot, ambang skor Tinggi/Sedang/Rendah); Lead CRM hanya melihat.
2) Detail tender: ganti pencatatan prioritas manual dengan form "Penilaian prioritas" yang menghitung skor
   dan label prioritas otomatis (read-only) sebelum keputusan Direksi. Keputusan Direksi baru bisa dicatat
   setelah penilaian diisi. Tidak ikut → tender ditutup; Ikut → lanjut ke tahap berikutnya.
3) Tahap pendaftaran: [isi sesuai jawaban klien no. 4: pertahankan / hapus checklist pendaftaran,
   review kelengkapan, konfirmasi keikutsertaan].
Sesuaikan CRM.tenderTasks, status tender, SLA CRM, mock data, naikkan prefix DB, lalu cek di browser.
```

### Phase 4 — Klarifikasi/negosiasi & label SPK (R7–R10)

> **Status: selesai 04/12/2026 mengikuti voice note (UI saja).** R9 lebih dulu; R7, R8, R10 menyusul tanpa menunggu jawaban klien.
> - **R7:** setelah proposal lulus, status & tab menjadi **Verifikasi** ("Verifikasi & negosiasi").
> - **R8:** urutan di tab Verifikasi: 1 Meeting klarifikasi (Lead) → 2 Revisi proposal (Staf) → 3 Harga final + **hasil evaluasi harga dari klien** (Lolos → Negosiasi; Tidak lolos → Tidak Lolos, catatan wajib) → 4 Negosiasi → 5 Hasil tender. Review kelengkapan revisi, pengajuan proposal final, dan batas akhir proposal final dihapus. Menang langsung membuat draft register SPK/PKS; Staf diberi notifikasi untuk menginput SPK dari klien (tombol "Minta Penerbitan SPK/PKS" dihapus).
> - **R10:** status SPK/PKS: **Review Reviewer → Konfirmasi ke Klien / Negosiasi → Menunggu SPK Final → Disahkan → SO Dibuat**. Review Awal dan Persetujuan/TTD Direksi dihapus. Setelah semua poin sesuai dan scan Lembar Review ber-TTD di-upload, Staf mencatat **"Minta SPK terbaru ke klien"**; lalu upload SPK terbaru → Disahkan → Kotak Masuk Finance. SLA baru `s_kirim` (Lead kirim ke reviewer, H+1 sejak diterima) menggantikan `s_awalSpk`/`s_awalPks`.
> - ID internal `SPK-YYYY-####` diganti `REG-YYYY-####` berlabel **ID register** (mock data, href notifikasi, penomoran baru). Prefix DB naik ke `etrama.db.v7.`.
> - Nomor dokumen klien jadi identitas utama: judul detail ("Nomor SPK dari klien"), breadcrumb, daftar, link dari tender, dashboard, export report (kolom pertama), Lembar Review, dan Kotak Masuk Finance. ID register hanya tampil kecil sebagai keterangan.
> - Draft register (belum ada nomor klien) tampil "Menunggu nomor dari klien" / "Draft register REG-…", termasuk di notifikasi.
> - Form register: teks bantu nomor dokumen ("nomor yang tertulis di SPK/PKS/Kontrak dari klien, bukan nomor ETrama") dan keterangan "Nomor internal sistem, bukan nomor SPK" di samping ID register.

- **R9 (bisa sekarang):** nomor dokumen klien jadi identitas utama SPK/PKS di daftar, detail, breadcrumb, notifikasi, Kotak Masuk Finance; ID internal diganti `REG-YYYY-####` berlabel "ID register"; teks bantu di form register.
- **R7:** nama status/tab setelah lolos proposal sesuai jawaban no. 6.
- **R8:** bila dikonfirmasi, tambah gerbang **Hasil evaluasi harga (Lolos / Tidak lolos)** setelah harga final; Tidak lolos mengunci tender. Pertahankan atau hapus review revisi & pengajuan final sesuai jawaban no. 7.
- **R10:** pertahankan Review Awal & Persetujuan Direksi kecuali klien minta dihapus.

**Selesai bila:** tidak ada tempat di UI yang menampilkan ID internal seolah-olah nomor SPK ETrama, dan alur klarifikasi → hasil tender sama dengan yang dikonfirmasi klien.

**Prompt:**
```text
Kerjakan Phase 4 di crm/REVISI-CRM-2026-12-04.md (revisi R7–R10), memakai jawaban klien di bagian 3.
1) R9: SPK/PKS adalah dokumen dari klien. Jadikan nomor dokumen klien identitas utama di daftar, detail,
   breadcrumb, notifikasi, dan Kotak Masuk SPK/PKS Finance. Ganti ID internal SPK-YYYY-#### menjadi
   REG-YYYY-#### berlabel "ID register" (perbarui semua referensi, termasuk href notifikasi & mock data).
2) R7/R8: sesuaikan nama tahap setelah proposal lolos dan urutan klarifikasi → revisi proposal → harga
   final → [gerbang lolos/tidak bila dikonfirmasi] → negosiasi → hasil tender.
3) R10: [pertahankan / ubah] Review Awal dan Persetujuan Direksi sesuai jawaban klien.
Naikkan prefix DB, cek di browser (CRM dan Finance > Kotak Masuk SPK/PKS), pastikan tidak ada error console.
```

### Phase 5 — Turunan, data simulasi & QA (R11)

> **Status: selesai 04/12/2026 (UI saja).** QA ulang setelah alur voice note: satu tender per departemen dijalankan dari catat info → skor prioritas → keputusan Ikut → checklist TOR/RFP → proposal → Verifikasi → harga final lolos → negosiasi → Menang → input SPK klien → reviewer → Lembar Review → minta SPK terbaru → Disahkan → SO Dibuat, plus jalur Tidak ikut. 40 pengecekan alur lolos (2 cek lain salah ekspektasi: Lead memang memiliki semua wewenang Staf); skor di mock data sama dengan rumus; halaman CRM, Super Admin CRM, dan Kotak Masuk Finance tanpa error console. Catatan di bawah ini dari putaran pertama (sebelum alur voice note).
> - **Report Tender:** kolom **Jadwal tender** (submission deadline, site survey / "Tidak ada", aanwijzing) dan **Prioritas** di tabel; export Excel ikut. Report SPK/PKS sudah memakai nomor dokumen klien sebagai kolom pertama (R9).
> - **Monitoring:** kartu baru **Tender berjalan per prioritas** (Tinggi / Sedang / Rendah / Belum dipetakan, jumlah + nilai). Label masih dari pemetaan manual Lead.
> - **Notifikasi:** jenis site survey sudah dihapus (Phase 2).
> - **Mock data:** variasi jadwal tender (lengkap, sebagian, kosong, tanpa site survey); prioritas Tinggi/Sedang/Rendah, Tidak Ikut, Lolos/Tidak Lolos, dan data Marketing yang terlihat oleh Sales sudah ada.
> - **index.html** diperbarui. `design.html` hanya berisi panduan Finance (CRM tidak dibahas di sana), jadi tidak diubah.
> - **QA menyeluruh:** satu tender per departemen (Sales & Tender dan Marketing) dijalankan dari catat info → jadwal dilengkapi belakangan → pendaftaran → keputusan Ikut → proposal → klarifikasi → negosiasi → Menang → draft register `REG-…` → register nomor SPK klien → review awal → reviewer → rekap → Direksi → Disahkan → Kotak Masuk Finance → form Sales Order terisi otomatis → SO Dibuat. Setiap langkah dijalankan dengan peran yang benar (Staf/Lead) dan izinnya dicek; staf departemen lain diblok; Staf Marketing tidak melihat tender Sales. Semua 44 pengecekan (22 per departemen) lulus, tanpa error console. Data QA dihapus lagi (reset data simulasi).
> - **Menunggu klien:** skor & filter prioritas (Phase 3), kolom skor di report, pengingat H-1 submission deadline & aanwijzing (belum dikonfirmasi), dan tahap klarifikasi/negosiasi baru (R7/R8/R10).

- Dashboard Monitoring: ringkasan per status & daftar lewat SLA mengikuti tahap baru; tambah ringkasan per prioritas.
- Report Tender: kolom submission deadline, tanggal site survey, tanggal aanwijzing, skor & prioritas; tanggal tiap tahap & lama tahap mengikuti tahap baru; export Excel/PDF ikut.
- Notifikasi: hapus jenis site survey; tambah pengingat H-1 untuk submission deadline & aanwijzing bila dikonfirmasi.
- Mock data: variasi tender yang memperlihatkan semua kondisi baru (tanpa site survey, prioritas tinggi/sedang/rendah, tidak ikut, lolos/tidak lolos, data Marketing yang terlihat oleh Sales).
- `design.html` (panduan & alur UX) dan `index.html` (deskripsi portal CRM) diperbarui.
- QA menyeluruh: jalankan satu tender dari info sampai SPK Disahkan → Sales Order di Finance, untuk masing-masing departemen.

**Selesai bila:** alur ujung-ke-ujung berjalan untuk Sales dan Marketing tanpa error console, dan semua teks UI memakai istilah baru.

**Prompt:**
```text
Kerjakan Phase 5 di crm/REVISI-CRM-2026-12-04.md (R11). Sesuaikan dashboard Monitoring, Report Tender &
SPK/PKS (kolom dan export), notifikasi CRM, mock data, design.html, dan index.html dengan hasil Phase 1–4.
Lalu lakukan QA ujung-ke-ujung di browser: untuk departemen Sales & Tender dan Marketing, jalankan satu
tender dari info masuk sampai SPK/PKS Disahkan dan dibuat Sales Order di Finance, mencoba setiap
"Lihat sebagai". Laporkan error console dan langkah yang tidak sesuai dokumen revisi.
```

---

## Lampiran — Transkrip voice note

Transkrip mentah dari Whisper (model *small*, lokal). Kesalahan dengar dibiarkan apa adanya; tafsirannya ada di catatan awal dokumen.

<details>
<summary>Tampilkan transkrip (05:10)</summary>

```text
[00:00.00] Proses tender itu dibagi 2 dari sales dan marketing.
[00:05.00] Kalau bedanya itu, sebenarnya prosesnya sama, tapi yang bikin bedanya itu kalau marketing tuh buat klien baru kalau sales itu untuk klien yang udah ada, sebentar gue cek dulu.
[00:23.00] Kalau si marketing kan itu klien baru, itu tuh marketing cuma bisa ngeliat data klien diajah.
[00:29.00] Jadi kalau misalkan sales tuh bisa liat data klien marketing sama data kliena sales gitu.
[00:34.00] Mungkin bedanya prosesnya itu pertama kan ada tender nih.
[00:38.00] Tender nanti dapet sisa atau marketing itu dapet info nih, dapet info tender.
[00:44.00] Dan nanti kalau misalkan dapet info tender nanti kita sisa sama marketing itu ngumpulin nih data-data tender yang dibutuhin tuh apa aja.
[00:51.00] Masukin detail tender, misalkan tadi tuh yang masukin 3 data itu tuh yang di group.
[00:56.00] 3 data nya kayak submission dekapan, site survey dekapan sama si unwizzing itu kapan, itu masukin 3 tanggal itu.
[01:03.00] Nah itu 3 tanggal itu tuh bisa dimasukin dari depan pas kayak masukin detail-detail data, apa namanya, detail-data tender-nya.
[01:12.00] Atau kayak pas udah dimasukin detail-data-nya, terus masukin data itu juga bisa gitu.
[01:19.00] Terus setulah masukin data-data detail tender-nya, udah kukumpul semua.
[01:27.00] Nah itu nanti ada apa tuh sama direksi, nah ini kita bakalan ikut tender-nya apa nggak.
[01:37.00] Kalau misalkan nggak ikut, yaudah tender ditutup.
[01:40.00] Kalau misalkan ikut yaudah yaudah nanti masuk ke proses selanjutnya gitu.
[01:45.00] Serih sebelum rapat direksi, itu nanti kan masukin detail-data tender tuh.
[01:53.00] Nah pas masukin detail-data tender itu ada beberapa data yang kayak harus dimasukin.
[01:57.00] Nah itu nanti ada perhitungannya yang tergokirin perhitungannya.
[02:01.00] Nah dari perhitungannya itu nanti kelihatan tuh prioritasnya apakah dia tinggi, rendah atau berapa gitu kan.
[02:07.00] Nah terus udah tahu prioritasnya, dan disitu nanti baru, nah dari detail-data-data tadi,
[02:15.00] terus sama prioritas tadi, baru nanti rapat direksi nentuin apakah ikut tender-nya apa nggak.
[02:19.00] Kalau misalkan nggak ikut yaudah di close tender-nya kalau ikut yaudah nanti masuk ke tahap yang se-side survey.
[02:28.00] Nah side survey-nya tuh juga nggak mesti ada tanggalan gitu loh,
[02:34.00] kayak bisa aja ada side survey, bisa aja nggak gitu kan.
[02:37.00] Nah disini tuh salah satu marketing cuma nyatet tanggal side survey-nya doang gitu.
[02:48.00] Nggak perlu input-in-putin juga ada perubahan dari PRD-nya.
[02:53.00] Terus setelah itu nggak usah upload report juga pokoknya kayak cuma oh tanggal segini,
[02:58.00] satu survey-nya gitu kan.
[03:00.00] Nah kalau udah sih kali itu bakal ngasih TOR atau RFP-nya,
[03:05.00] kalau udah nanti dari staff marketing atau sales,
[03:09.00] saya itu bakal nge-check terus dokumen apa aja yang perlu,
[03:12.00] abis itu input dokumennya, terus ada review kelengkapan tuh sampai ke polit-nya,
[03:19.00] kalau udah nanti kirim proposal.
[03:21.00] Nah dari sini nanti kayaknya itu nggak saya tahu apakalu lulus tender apa nggak,
[03:27.00] kalau misalkan kalau lulus saya udah tanda di tutup,
[03:29.00] kalau misalkan kalau lulus saya udah lanjut ke tahap verifikasi.
[03:31.00] Nah kalau nggak salah ini verifikasi itu yang amazing ini sih.
[03:35.00] Terus kalau udah nanti kan meeting yaudah meeting qualifikasi,
[03:39.00] terus disini chart meeting dari lech-nya,
[03:43.00] terus nanti kalau misalkan ada revisi proposal yang nge-input itu
[03:47.00] marketing atau sales-nya,
[03:50.00] terus lulusnya itu chartet harga final,
[03:52.00] udah dari kliennya nanti lulus apa nggak,
[03:55.00] kalau misalkan lulus, yaudah chartet nge-input sales-nya sama menang atau nggak gitu.
[04:00.00] Terus kalau misalkan udah menang nanti yang nge-input si SPK-nya itu
[04:04.00] dari staff marketing atau sales,
[04:07.00] tapi SPK-nya itu dari SPK si klien,
[04:10.00] bukan dari SPK etrama kayak itu,
[04:13.00] nah baru nanti si SPK-nya ini,
[04:18.00] SPK-nya ini kan di review,
[04:21.00] kalau udah di review dia tuh kayak tanda tangannya itu nanti
[04:25.00] kayak dari manager apa-apa aja,
[04:28.00] kalau udah nanti hasil masukin hasil lembar review-nya,
[04:33.00] kalau udah sesuai semua poinnya,
[04:38.00] udah nanti kliennya kita kasih,
[04:41.00] kliennya bakal ngasih SPK-nya yang terbaru,
[04:48.00] yaudah itu doang, baru nanti si SPK-nya itu
[04:51.00] disahkan sama,
[04:59.14] yaudah disahkan, yaudah nanti
[05:01.14] lanjut masuk ke finance udah gitu.
[05:03.14] Oke terima kasih,
[05:05.14] tahami percakapan ini
[05:10.49] baru buat menjadi prompting.
```

</details>
