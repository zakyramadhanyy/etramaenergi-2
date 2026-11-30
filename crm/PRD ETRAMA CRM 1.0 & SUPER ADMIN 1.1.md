# PRD ETRAMA - CRM 1.0 & SUPER ADMIN 1.1



<!-- PAGE 1 -->

PRODUCT REQUIREMENTS DOCUMENT 
ETRAMA - CRM 1.0 & SUPER ADMIN 1.1
DIBUAT OLEH CHAMELEON (PT. ANAK MUDA DIGITAL)
Versi : 1.0
Fase : 1
Tanggal Mulai : 26/11/2026
Terakhir Diperbarui : 26/11/2026


<!-- PAGE 2 -->

Informasi Dokumen
Unit Deskripsi
Format Product Requirements Document
Area Bisnis Sistem CRM Penjualan dan Tender Perusahaan Solar Panel
Status Dokumen Draft


<!-- PAGE 3 -->

Table of Contents
1. Pengenalan..............................................................................................................................4
2. Gambaran Umum..................................................................................................................5
2.1 Solusi Teknologi Sistem yang Diusulkan..................................................................... 5
2.2 Latar Belakang dan Tujuan..........................................................................................5
2.3 Ruang Lingkup CRM Module 1.0................................................................................6
2.4 Titik Temu CRM dan Finance......................................................................................7
2.5 Catatan Next Development........................................................................................... 8
3. Desain Sistem......................................................................................................................... 9
3.1 Sitemap Menu................................................................................................................ 9
3.2 Alur Fitur......................................................................................................................10
3.3 Master Data.................................................................................................................. 15
3.4 Role, Hierarki, dan Approval..................................................................................... 18
3.5 SLA Proses Tender, Review, dan Pengesahan........................................................... 20
3.6 Kebutuhan Fitur.......................................................................................................... 21
3.6.1 Fitur Super Admin (Tambahan dari Finance 1.0).............................................. 21
3.6.2 Fitur CRM (Admin Tender, Staf Marketing, Lead)........................................... 23
3.7 Kebutuhan Non-Fungsional........................................................................................33
3.8 Wireframe.....................................................................................................................33
4. Persetujuan Klien................................................................................................................ 34


<!-- PAGE 4 -->

1. Pengenalan
Product  Requirements  Document (PRD)  adalah  dokumen  yang  menguraikan  semua  
persyaratan  untuk  produk  tertentu.  Dokumen  ini  dibuat  untuk  memastikan  bahwa  semua 
pemangku kepentingan memahami dengan jelas apa yang dimaksudkan oleh produk tersebut.  
Secara umum, PRD harus mengantisipasi dan mendefinisikan produk secara cukup rinci untuk  
memungkinkan  desainer  antarmuka  dan  engineer menerapkan  keahlian  mereka  dalam  
menghasilkan solusi optimal yang memenuhi kebutuhan yang telah diidentifikasi.
Dokumen ini menguraikan ruang lingkup dan persyaratan sistem dengan cara yang secara  
efektif merepresentasikan solusi yang diusulkan. Dokumen ini ditujukan untuk digunakan oleh  
klien maupun Chameleon, vendor terpilih yang berkolaborasi dalam pengembangan sistem baru.  
PRD juga berfungsi bagi para pengguna yang berkontribusi dalam proses desain sistem. Pengguna 
diwajibkan untuk meninjau dan menyetujui spesifikasi desain berdasarkan kebutuhan masing-
masing.
Tujuan utama PRD adalah sebagai referensi dasar dalam proses pengembangan produk,  
mengomunikasikan kapabilitas yang diperlukan untuk disertakan dalam rilis produk kepada tim  
pengembangan dan pengujian. PRD ini akan menjadi dasar bagi proses manajemen proyek berikut:
 Perencanaan proyek;
 Pengembangan sistem;
 Perencanaan implementasi dan pengjuan;
 Penyempurnaan sistem.


<!-- PAGE 5 -->

2. Gambaran Umum
2.1 Solusi Teknologi Sistem yang Diusulkan
Solusi yang diusulkan ini merupakan hasil dari pemikiran dan analisis yang cermat, yang  
bertujuan  untuk  mengatasi  tantangan-tantangan  yang  ada  saat  ini  secara  efektif.  Solusi  ini 
dirancang untuk memberikan pendekatan yang praktis dan berkelanjutan dalam menyelesaikan  
permasalahan yang ada dengan memanfaatkan alat dan metodologi terkini. Solusi ini berupaya  
menawarkan jalur yang efisien dan andal ke depannya, guna memastikan kelancaran operasional  
dan peningkatan hasil yang lebih baik. Chameleon menawarkan solusi pengembangan sistem  
dengan spesifikasi teknologi sebagai berikut:
Teknologi Deskripsi
Hardware
Server (Back End)
Server Operating System
Software
User Programming Language Platform ( Front 
End) React JS
Admin Programming Language Platform (Front 
End) React JS
User  and  Admin  Programming  Language  
Platform (Back-end) Golang
Database
Kerangka Tata 
Letak
Platform Admin
Platform User
2.2 Latar Belakang dan Tujuan
ETrama  menjalankan  proses  penjualan  proyek  PLTS  berdasarkan  SOP  04.001-00 
Pelaksanaan Proses Tender  dan  SOP 04.002-00 Review dan Pengesahan SPK dan PKS  
(Agustus  2026).  Prosesnya  berjalan  dari  pendaftaran  tender,  site  survey,  penyusunan  dan 
pengiriman proposal, klarifikasi meeting dan negosiasi, hingga klien menerbitkan SPK/PKS yang 
direview, disahkan, ditandatangani kedua pihak, lalu diserahkan ke Finance dan Lead terkait.
Proses ini dijalankan oleh dua departemen: Sales & Tender Administration (Lead dan Admin 
Tender) untuk klien eksisting, O&M, RUPTL, dan residensial, serta Marketing Specialist (Lead 
dan Staf) untuk calon klien baru. Seluruh langkahnya masih manual: checklist dokumen dan  
progres tender dipantau lewat WA Grup dan spreadsheet, batas waktu (SLA) dihitung sendiri,  


<!-- PAGE 6 -->

Lembar Review ditulis di atas kertas, dan SPK/PKS yang sudah ditandatangani dikirim via email  
dan WA Grup. Di Finance Module 1.0, Staf Finance lalu menginput ulang data dokumen yang sama 
ke Sales Order.
CRM Module 1.0 mendigitalkan seluruh alur kedua SOP tersebut dari sisi Sales & Tender 
Administration  dan  Marketing  Specialist.  Langkah  yang  dikerjakan  departemen  lain 
(menyiapkan dokumen, persiapan site survey, review reviewer, keputusan Direksi) tetap dilakukan 
di luar sistem, dan hasilnya dicatat oleh Admin Tender, Staf Marketing, atau Lead.
Tujuan CRM Module 1.0 adalah sebagai berikut:
1. Setiap tender tercatat satu pintu dari pendaftaran hingga hasil, dengan status, checklist  
dokumen, dan batas waktu yang terhitung otomatis.
2. Admin Tender dan Staf Marketing memiliki checklist dokumen pendaftaran dan proposal 
yang terlacak, sehingga tidak ada dokumen yang terlewat sebelum batas waktu klien.
3. Lead memantau seluruh tender dan SPK/PKS dari satu ringkasan, menggantikan laporan 
harian via WA Grup dan laporan mingguan via spreadsheet.
4. Review SPK/PKS terdokumentasi dalam Lembar Review otomatis (Lampiran 1 SOP),  
termasuk catatan ketentuan penagihan untuk Finance.
5. SPK/PKS yang sudah ditandatangani langsung tersedia di Finance dengan data terisi  
otomatis, menggantikan pengiriman via email dan WA Grup.
6. Seluruh SLA terpantau dan setiap aksi tercatat untuk kebutuhan audit internal maupun  
eksternal.
2.3 Ruang Lingkup CRM Module 1.0
Ruang lingkup CRM Module 1.0 mencakup fitur-fitur berikut:
 Tender (SOP 04.001 A): pencatatan info tender, checklist dokumen pendaftaran, review  
kelengkapan, pemetaan prioritas, keputusan ikut atau tidak, dan konfirmasi keikutsertaan.
 Site  survey  (SOP  04.001  B): pencatatan  undangan  site  survey  dan  pendaftaran  tim 
surveyor ke klien.
 Proposal tender (SOP 04.001 C): checklist dokumen proposal, review kelengkapan oleh 
Lead, pencatatan pengiriman proposal, dan hasil tender.
 Klarifikasi dan negosiasi (SOP 04.001 D):  pencatatan meeting klarifikasi dan notulen,  
revisi proposal dan harga final, negosiasi, hasil tender, serta permintaan SPK/PKS ke  
klien.
 Review dan pengesahan SPK/PKS (SOP 04.002): register SPK/PKS, pencatatan review 
dan Lembar Review otomatis, tindak lanjut klien dan negosiasi ulang, upload dokumen  
yang sudah ditandatangani, serta serah terima ke Finance (notifikasi dan Kotak Masuk  
SPK/PKS yang membuat Sales Order dengan data terisi otomatis).
 Monitoring dan report:  ringkasan status tender dan SPK/PKS, daftar yang melewati  
SLA, dan report mingguan yang dapat diekspor.
 Tambahan  Super  Admin: jabatan  dan  role  CRM,  master  data  reviewer,  template 
checklist dokumen, poin review, dan SLA. Master data client dan core Super Admin  
(login, user, role, log history, notifikasi) memakai yang dibangun di Finance Module 1.0.
Hal-hal berikut berada di luar ruang lingkup CRM Module 1.0:


<!-- PAGE 7 -->

 Penyerahan dokumen dari departemen lain ke Admin Tender atau Staf Marketing. Tetap  
manual (email atau WA Grup), dan Admin Tender menginput dokumen yang diterima  
satu per satu.
 Seluruh  langkah  departemen  di  luar  Sales  &  Tender  Administration  dan  Marketing 
Specialist. Contohnya pada site survey, sistem hanya mencatat undangan site survey dan 
pendaftaran  tim  surveyor.  Penentuan  surveyor,  peralatan,  transport  dan  akomodasi, 
pelaksanaan survey, report, dan verifikasinya tetap manual.
 Dokumen teknis, Bill of Material, dan harga yang disiapkan Engineering, serta review dan 
keputusan Direksi (ikut tender, harga final, persetujuan penandatanganan). Tetap manual; 
sistem hanya mencatat hasil dan menerima file yang diinput satu per satu.
 Tanda  tangan  reviewer  pada  Lembar  Review.  Tetap  manual  di  atas  kertas;  sistem 
menyusun Lembar Review untuk dicetak, lalu hasil scan yang sudah ditandatangani di-
upload.
 Akses sistem untuk klien, departemen lain, dan Direksi. Penandatanganan SPK/PKS dan e-
sign tidak dilakukan di sistem.
 Pipeline prospek, pencarian calon klien, referral, dan pencatatan keluhan klien.
2.4 Titik Temu CRM dan Finance
Rangkaian proses pada SOP 04.001 dan SOP 04.002 menjadi satu alur di CRM Module 1.0,  
dari pendaftaran tender hingga kontrak diserahterimakan ke Finance. Sistem hanya mencatat  
langkah  milik  Sales  &  Tender  Administration  dan  Marketing  Specialist,  sedangkan  langkah 
departemen lain tetap manual.
Gambar 1. Cakupan CRM Module 1.0 pada rangkaian proses SOP 04.001 dan SOP 04.002, hingga titik temu 
dengan Finance
Titik temu antara CRM Module 1.0 dan Finance Module 1.0:
Titik temu Di CRM Module 1.0 Dampak ke Finance Module 1.0
Review poin Finance 
pada SPK/PKS
Hasil review Lead Finance & 
Accounting (invoice, penagihan, 
pajak, asuransi) diinput Admin Tender 
ke Lembar Review, termasuk catatan 
ketentuan penagihan
Catatan tampil di Kotak Masuk 
SPK/PKS dan membantu Staf 
Finance menyusun Sales Order


<!-- PAGE 8 -->

Titik temu Di CRM Module 1.0 Dampak ke Finance Module 1.0
SPK/PKS ditandatangani 
dikirim ke Finance
Notifikasi in-app ke user Finance 
maks. H+1, menggantikan email dan 
WA Grup
Baris pertama tabel pengiriman 
data Finance (SPK/Kontrak dari 
proses tender) tidak lagi via WA 
Grup
Input Sales Order SPK/PKS yang sudah disahkan 
menjadi sumber data
Form Sales Order terisi otomatis 
(client, nomor, jenis, nilai, proyek, 
file). ToP dan jaminan tetap 
diproses di Finance
Master data client Memakai master data client yang 
sama Tidak ada master data baru
Core Super Admin Memakai login, user, role, SLA, log 
history, dan notifikasi yang sama
Hanya ada penambahan jabatan 
dan pengaturan CRM
2.5 Catatan Next Development
Hal-hal berikut masih manual di CRM Module 1.0 dan menjadi kandidat pengembangan  
berikutnya:
No Kandidat pengembangan Keterangan
1 Akses departemen lain untuk 
menyerahkan dokumen
Departemen terkait meng-upload dokumen pendaftaran dan 
proposal langsung ke checklist, sehingga Admin Tender 
tidak perlu menginput satu per satu
2 Alur site survey penuh
Koordinasi Engineering, jadwal surveyor, kebutuhan 
HRGA, report, dan verifikasi di dalam sistem, bersama 
modul Engineering dan HRGA
3 Review reviewer dan persetujuan 
Direksi di sistem
Reviewer mengisi review dan menandatangani Lembar 
Review secara digital. Direksi memutuskan ikut tender, 
harga final, dan penandatanganan langsung di sistem
4 Integrasi Engineering dan 
Procurement
Dokumen teknis, Bill of Material, dan harga tender 
mengalir dari modul Engineering dan Procurement
5 Pekerjaan sebelum SPK/PKS 
disahkan
Pengecualian atas konfirmasi resmi klien dan persetujuan 
Direksi (SOP 04.002 Ketentuan Umum No. 3)
6 CRM lanjutan dan e-sign Pipeline prospek, referral, keluhan klien, serta tanda tangan 
digital SPK/PKS


<!-- PAGE 9 -->

3. Desain Sistem
Desain sistem memainkan peran yang sangat penting dalam pengembangan dan implementasi 
solusi perangkat lunak yang andal dan skalabel. Ini melibatkan proses pendefinisian arsitektur,  
komponen, modul, antarmuka, dan data dari suatu sistem untuk memenuhi persyaratan yang telah 
ditentukan.  Desain  sistem  yang  efektif  memerlukan  pemahaman  yang  komprehensif  tentang 
tantangan yang dihadapi, pertimbangan yang cermat terhadap kebutuhan pengguna, serta integrasi 
algoritma dan struktur data yang efisien.
Dengan  berfokus  pada  interaksi  antara  berbagai  komponen  sistem  dan  fungsinya,  para 
desainer sistem dapat menciptakan solusi yang tidak hanya memenuhi kebutuhan saat ini, tetapi  
juga mendukung skalabilitas dan adaptabilitas di masa mendatang. Melalui proses yang rumit ini, 
kompleksitas  permasalahan  dunia  nyata  diurai  secara  sistematis,  membuka  jalan  bagi  
pengembangan sistem perangkat lunak yang canggih dan andal. Bagian berikut menguraikan ruang 
lingkup pekerjaan.
3.1 Sitemap Menu
a. Sitemap Menu CRM
Gambar 2. Sitemap menu CRM, termasuk tab tambahan di menu Finance dan tambahan pengaturan Super 
Admin


<!-- PAGE 10 -->

3.2 Alur Fitur
a. Alur Pendaftaran Tender (SOP 04.001 A)
Gambar 3. Alur pendaftaran tender. Kotak putus-putus adalah langkah manual di luar sistem; hasilnya dicatat 
oleh Admin Tender, Staf Marketing, atau Lead.


<!-- PAGE 11 -->

b. Alur Site Survey (SOP 04.001 B)
Gambar 4. Alur site survey. Sistem hanya mencatat undangan dan pendaftaran tim surveyor; persiapan dan 
pelaksanaan survey tetap manual.


<!-- PAGE 12 -->

c. Alur Proposal Tender (SOP 04.001 C)
Gambar 5. Alur proposal tender, dari checklist dokumen hingga proposal dikirim dan hasil tender diketahui.


<!-- PAGE 13 -->

d. Alur Klarifikasi Meeting dan Negosiasi (SOP 04.001 D)
Gambar 6. Alur klarifikasi meeting dan negosiasi, hingga permintaan penerbitan SPK/PKS ke klien.


<!-- PAGE 14 -->

e. Alur Review dan Pengesahan SPK/PKS (SOP 04.002)
Gambar 7. Alur review dan pengesahan SPK/PKS. Proses yang sama berlaku di Departemen Sales & Tender 
Administration dan Marketing Specialist.


<!-- PAGE 15 -->

f. Alur Serah Terima ke Finance
Gambar 8. Alur serah terima SPK/PKS yang sudah ditandatangani ke Finance dan Lead terkait, hingga Sales 
Order terbentuk.
3.3 Master Data
CRM Module 1.0 memakai Master Data Client dari Finance Module 1.0. Berikut struktur data 
yang ditambahkan:
a. Data Tender
Field Tipe Wajib Keterangan
Client Dropdown master 
data client Ya Memakai master data client Finance 1.0
Nama tender Teks Ya
Kategori klien Pilihan Ya
Klien eksisting C&I, klien eksisting non-
C&I, klien baru, O&M, RUPTL, 
Residensial, Digital Marketing
Departemen penanggung 
jawab Pilihan Ya
Sales & Tender Administration atau 
Marketing Specialist; menentukan Lead 
dan staf yang bertugas
Sumber informasi Pilihan Ya
Email, WhatsApp atau media lain, 
kunjungan, pameran dan expo, referral, 
digital marketing


<!-- PAGE 16 -->

Field Tipe Wajib Keterangan
Tanggal info diterima Tanggal Ya Dasar perhitungan SLA pendaftaran
Batas pendaftaran Tanggal — Diisi bila klien menetapkan batas 
pendaftaran
Batas pengiriman proposal Tanggal dan jam — Diisi saat TOR/RFP diterima; dasar SLA 
dokumen proposal
Nilai perkiraan (Rp) Angka —
File TOR / RFP PDF — Dapat ditambah setelah tender dibuat
Status Otomatis Auto
Pendaftaran, Menunggu Keputusan, 
Terdaftar, Penyusunan Proposal, Proposal 
Terkirim, Klarifikasi, Negosiasi, Menang, 
Tidak Ikut, Tidak Lolos, Tidak Menang
b. Data SPK / PKS
Field Tipe Wajib Keterangan
Jenis dokumen SPK / PKS / 
Kontrak Kerja Ya
Menentukan SLA review awal. Kontrak 
Kerja mengikuti SLA PKS (asumsi, SOP 
04.002 hanya mengatur SPK dan PKS)
Nomor dokumen Teks Ya Unik per jenis dokumen; tampil di header 
Lembar Review
Tender terkait Dropdown tender — Terisi otomatis bila dibuat dari tender yang 
menang
Client Dropdown master 
data client Ya Terisi otomatis dari tender terkait
Nama proyek Teks Ya
Kategori proyek Pilihan Ya C&I, non-C&I, O&M, RUPTL, 
Residensial, Digital Marketing
Departemen penanggung 
jawab Pilihan Ya Sales & Tender Administration atau 
Marketing Specialist
Nilai dokumen (Rp) Angka Ya Dibawa ke Sales Order
Tanggal diterima dari 
klien Tanggal Ya Dasar perhitungan SLA
Dikerjakan After Sales & 
Residential Ya / Tidak Ya Bila Ya, poin teknis direview Lead After 
Sales & Residential


<!-- PAGE 17 -->

Field Tipe Wajib Keterangan
File dokumen PDF Ya Setiap revisi dari klien tersimpan sebagai 
versi baru
Proposal acuan PDF — Pembanding untuk review awal Lead
Catatan Teks —
c. Master Data Reviewer
Field Tipe Wajib Keterangan
Nama Teks Ya Dipilih saat Lead mencatat pengiriman 
dokumen ke reviewer
Jabatan Pilihan Ya
Lead Engineering & Commercial, Lead 
Project, Lead Finance & Accounting, Lead 
After Sales & Residential, atau departemen 
lain
Status Aktif / Nonaktif Ya Nama nonaktif tidak muncul di dokumen 
baru
d. Poin Review Default per Reviewer
Reviewer Poin review default (SOP 04.002 A.3)
Lead Engineering & 
Commercial
Teknis proyek sesuai spesifikasi yang disepakati (design, metode, 
kesesuaian dengan hasil site survey), Bill of Material (harga), dan 
timeline proyek
Lead Project Timeline proyek, manpower plan, teknis pengerjaan proyek di 
lapangan, dan aspek lain terkait pelaksanaan proyek
Lead Finance & Accounting Pembuatan invoice, proses penagihan, perpajakan, dan asuransi 
proyek
Lead After Sales & Residential Untuk proyeknya: menggantikan poin Lead Engineering & 
Commercial dan Lead Project
Lead departemen lain Opsional, bila ada ketentuan SPK/PKS yang menyangkut ruang 
lingkup departemennya
e. Template Checklist Dokumen
Field Tipe Wajib Keterangan
Tahap Pilihan Ya Pendaftaran tender atau Proposal tender


<!-- PAGE 18 -->

Field Tipe Wajib Keterangan
Kelompok dokumen Pilihan Ya Administratif, Legal, Teknis, Komersial 
(harga), Lainnya
Nama dokumen Teks Ya Contoh: NIB, NPWP, sertifikat 
perusahaan, surat jaminan, BOM
Departemen penyedia Teks Ya
Label asal dokumen (misalnya Legal, 
Engineering, HRGA); hanya sebagai 
keterangan, bukan akses sistem
Wajib Ya / Tidak Ya Dokumen wajib menahan kelengkapan 
checklist
3.4 Role, Hierarki, dan Approval
Akses sistem memakai dua lapis yang sama dengan Finance Module 1.0: role menentukan 
menu dan fitur yang bisa dibuka, sedangkan  level hierarki  menentukan wewenang. Semakin  
tinggi level, semakin luas akses: Super Admin dapat mengakses seluruh fitur, dan Lead dapat  
melakukan semua yang dapat dilakukan Staf. Nama jabatan mengikuti SOP 04.001-00 dan SOP  
04.002-00.
a. Role Akses Sistem
Role Deskripsi
Super Admin
Level tertinggi. Mengakses seluruh fitur CRM Module, serta mengelola 
konfigurasi: master data, user, role, jabatan, template, poin review, SLA, 
dan log.
Admin (CRM)
Pengguna operasional CRM Module sesuai level hierarkinya: Staf (Admin 
Tender, Staf Marketing Specialist) dan Lead (Lead Sales & Tender 
Administration, Lead Marketing Specialist).
Admin (Finance) Pengguna Finance Module 1.0 yang menerima serah terima SPK/PKS dan 
membuat Sales Order dari Kotak Masuk SPK/PKS.
b. Level Hierarki
Level Jabatan (SOP) Wewenang
Super Admin Super Admin Seluruh wewenang Lead dan Staf pada semua 
departemen, ditambah pengelolaan konfigurasi
Lead
Lead Sales & Tender 
Administration, Lead Marketing 
Specialist
Seluruh wewenang Staf, ditambah review 
kelengkapan, mencatat prioritas, keputusan 
Direksi, hasil tender, negosiasi, konfirmasi klien, 
dan serah terima. Melihat dokumen semua 
departemen


<!-- PAGE 19 -->

Level Jabatan (SOP) Wewenang
Staf Admin Tender, Staf Marketing 
Specialist
Input tender, checklist dan dokumen, undangan site 
survey, pengiriman proposal dan konfirmasi, input 
hasil review ke Lembar Review, upload dokumen. 
Melihat dokumen departemennya sendiri
c. Pihak di Luar Sistem
Pihak Peran di proses dan cara pencatatannya
Departemen terkait (Legal, HRGA, 
Procurement, dan lainnya)
Menyerahkan dokumen pendaftaran dan proposal secara manual. 
Admin Tender menginputnya satu per satu
Engineering & Commercial
Menyiapkan dokumen teknis dan harga, serta persiapan dan 
pelaksanaan site survey, secara manual. Staf atau Lead menginput 
file dan informasi yang diterima
Lead reviewer (Engineering, 
Project, Finance & Accounting, 
After Sales)
Mereview SPK/PKS dan menandatangani Lembar Review di atas 
kertas. Admin Tender menginput hasil review
Direksi Memutuskan ikut tender, harga final, dan persetujuan 
penandatanganan. Lead mencatat hasil keputusannya
Klien Tidak memiliki akses sistem; komunikasi lewat email, 
WhatsApp, atau meeting
d. Permission Matrix
Fitur Super Admin Lead Staf
Jabatan, template, reviewer, poin review, 
SLA Kelola Lihat —
Input tender, checklist, dan dokumen Semua Buat dan ubah Buat dan ubah
Catat undangan site survey dan tim 
surveyor Semua Buat dan ubah Buat dan ubah
Catat pengiriman proposal dan konfirmasi 
ke klien Semua Buat dan ubah Buat dan ubah
Register SPK/PKS dan upload versi revisi Semua Buat dan ubah Buat dan ubah
Input hasil review ke Lembar Review Semua Buat dan ubah Buat dan ubah
Review kelengkapan, prioritas, keputusan 
Direksi, hasil tender Semua Catat Lihat
Meeting klarifikasi, harga final, negosiasi Semua Catat Lihat


<!-- PAGE 20 -->

Fitur Super Admin Lead Staf
Review awal SPK/PKS, konfirmasi klien, 
persetujuan Direksi, serah terima Semua Catat Lihat
Monitoring dan report Semua 
departemen
Semua 
departemen
Departemen 
sendiri
Log history Lihat semua Lihat tim Milik sendiri
e. Pencatatan Keputusan per Tahap
Tahap Dilakukan di luar 
sistem oleh Dicatat di sistem oleh Dasar
Keputusan ikut atau tidak ikut 
tender Direksi Lead SOP 04.001 
A.1.f
Dokumen teknis dan harga 
proposal
Engineering & 
Commercial, Direksi
Staf (input file), Lead 
(harga final)
SOP 04.001 C 
dan D
Review SPK/PKS dan tanda 
tangan Lembar Review Lead reviewer Staf (input hasil, 
upload scan TTD)
SOP 04.002 
A.3 dan A.5
Persetujuan penandatanganan 
SPK/PKS Direksi Lead SOP 04.002 
A.4
Keputusan lanjut atau batal bila 
klien tetap menolak Lead dan Direksi Lead SOP 04.002 
A.9
Karena sistem hanya dipakai Sales & Tender Administration dan Marketing Specialist, tidak  
ada alur approval di dalam sistem. Setiap keputusan diambil di luar sistem, lalu dicatat beserta  
tanggal dan catatannya oleh pihak yang ditunjuk pada tabel di atas.
3.5 SLA Proses Tender, Review, dan Pengesahan
SLA berikut diambil dari SOP 04.001-00 dan SOP 04.002-00, dan menjadi nilai default di  
sistem. Super Admin dapat mengubah nilainya, dan seluruh SLA dihitung dalam hari kerja. Bila  
klien menetapkan SLA yang lebih cepat, SLA klien yang dipakai (SOP 04.001 Ketentuan Umum  
No. 4); Lead dapat menyesuaikan batas pada tender yang bersangkutan.
Langkah (SOP) Pelaku SLA
Koordinasi menyiapkan dokumen 
pendaftaran tender Lead Maks. H+0 sejak info tender 
diterima
Checklist dokumen pendaftaran dan 
informasikan ke departemen terkait
Admin Tender / Staf 
Marketing
Maks. H+1 sejak koordinasi 
dengan Lead
Departemen terkait menyerahkan 
dokumen pendaftaran (manual) Departemen terkait Maks. H+3 sejak informasi 
permintaan


<!-- PAGE 21 -->

Langkah (SOP) Pelaku SLA
Cek kelengkapan dokumen pendaftaran Lead Maks. H+0 sejak dokumen 
diterima
Pemetaan prioritas pengajuan tender Lead Maks. H+1 setelah review 
kelengkapan
Keputusan Direksi ikut tender (manual) Direksi, dicatat Lead Maks. H+1 setelah meeting 
pemetaan prioritas
Konfirmasi keikutsertaan ke klien Admin Tender / Staf 
Marketing
Maks. H+1 sejak informasi 
keputusan dari Lead
Pendaftaran tim surveyor ke klien Lead Maks. H+1 sejak informasi 
kesiapan tim surveyor
Koordinasi dokumen administratif dan 
legal proposal Lead Maks. H+0 sejak informasi 
kebutuhan dokumen tender
Menyerahkan dokumen administratif 
dan legal ke Lead
Admin Tender / Staf 
Marketing
Maks. H-1 sebelum batas 
pengiriman ke klien
Review kelengkapan dokumen proposal Lead Maks. H+0 sejak dokumen 
diterima
Pengiriman proposal ke klien Admin Tender / Staf 
Marketing
Maks. H+0 pada batas 
(deadline) klien
Mengirim notulen klarifikasi meeting Lead Maks. H+2 setelah meeting
Pengajuan proposal final ke klien Lead Maks. H+0, 3 jam sebelum 
batas akhir pengumpulan
Review awal SPK (kesesuaian dengan 
proposal) Lead Maks. H+2 sejak SPK diterima 
dari klien
Review awal PKS (kesesuaian dengan 
proposal) Lead Maks. H+7 sejak PKS diterima 
dari klien
Review per poin ketentuan (manual) Lead reviewer Maks. H+3 sejak poin diterima 
dari Lead
Konfirmasi ketidaksesuaian ke klien Lead Maks. H+1 sejak rekap 
Lembar Review diterima
Serah terima SPK/PKS yang sudah 
ditandatangani Lead Maks. H+1 sejak 
ditandatangani kedua pihak
3.6 Kebutuhan Fitur
3.6.1 Fitur Super Admin (Tambahan dari Finance 1.0)


<!-- PAGE 22 -->

a. Modul Jabatan dan Role CRM (tambahan)
User Story Kriteria Penerimaan Keterangan
Sebagai super admin, saya  
ingin  menambahkan  
jabatan  dan  departemen  
CRM  pada  hierarki,  
sehingga  user  Sales  dan 
Marketing  mendapat  
wewenang  yang  sesuai  
SOP.
1. Jabatan yang ditambahkan:
 Admin Tender dan Staf 
Marketing Specialist (Staf)
 Lead Sales & Tender 
Administration dan Lead 
Marketing Specialist (Lead)
2. Setiap user dipetakan ke satu 
jabatan dan satu departemen (Sales 
& Tender Administration atau 
Marketing Specialist).
3. Permission matrix pada bagian 3.4 
menjadi pengaturan default role: 
semakin tinggi level, semakin luas 
akses.
4. Perubahan tercatat di log history.
Memakai Modul 
User Management 
dan Role 
Management dari 
Finance 1.0
b. Modul Master Data CRM
User Story Kriteria Penerimaan Keterangan
Sebagai super admin, saya  
ingin  mengelola  master  
data reviewer dan template 
checklist  dokumen,  
sehingga data yang dipakai 
Admin Tender seragam.
1. Master data reviewer berisi nama, 
jabatan, dan status (tabel pada 
bagian 3.3). Nama yang sudah 
dipakai di Lembar Review tidak 
bisa dihapus.
2. Template checklist dokumen 
pendaftaran dan proposal dapat 
ditambah, diubah, atau 
dinonaktifkan. Saat membuat 
checklist tender, template menjadi 
daftar awal yang dapat 
disesuaikan.
3. Poin review default per reviewer 
dapat diubah. Perubahan hanya 
berlaku untuk dokumen baru.
4. Master data client memakai yang 
sudah ada di Finance 1.0.
c. Modul Pengaturan SLA CRM
User Story Kriteria Penerimaan Keterangan
Sebagai super admin, saya  
ingin  mengubah  SLA  
1. SLA default mengikuti tabel pada 
bagian 3.5 dan dapat diubah per 


<!-- PAGE 23 -->

User Story Kriteria Penerimaan Keterangan
tender  dan  SPK/PKS,  
sehingga  batas  waktu  
mengikuti  kebijakan  
terbaru.
langkah.
2. Pengingat otomatis dikirim H-1 
sebelum batas dan saat batas 
terlewat.
3. Hari libur memakai daftar hari 
libur yang sudah dikelola di 
Finance 1.0.
3.6.2 Fitur CRM (Admin Tender, Staf Marketing, Lead)
a. Modul Tender: Pendaftaran dan Keputusan
User Story Kriteria Penerimaan Keterangan
Sebagai Admin Tender atau 
Staf Marketing Specialist,  
saya  ingin  mencatat  info 
tender  yang  diterima,  
sehingga  proses  
pendaftaran  langsung  
berjalan  dengan  batas  
waktu yang terhitung.
1. Form tender berisi (sesuai tabel 
Data Tender pada bagian 3.3):
 Client, nama tender, kategori 
klien, departemen penanggung 
jawab
 Sumber informasi, tanggal info 
diterima, batas pendaftaran
 Upload file TOR/RFP (opsional) 
dan nilai perkiraan
2. Client dipilih dari master data 
client.
3. Setelah disimpan, status menjadi 
Pendaftaran dan sistem 
menghitung batas koordinasi 
(H+0), pembuatan checklist (H+1), 
dan penyerahan dokumen (H+3).
4. Lead sesuai departemen menerima 
notifikasi in-app.
5. Info prospek yang diterima 
karyawan lain tetap disampaikan 
manual ke Sales atau Marketing, 
lalu dicatat sebagai tender.
SOP 04.001 
Ketentuan Umum 
No. 3 dan Ketentuan 
Khusus A
Sebagai Admin Tender atau 
Staf Marketing Specialist,  
saya  ingin  membuat  dan 
mengisi checklist dokumen 
pendaftaran,  sehingga  
kelengkapan  dokumen  
terpantau.
1. Checklist terbentuk dari template 
checklist tahap Pendaftaran dan 
dapat ditambah atau dikurangi per 
tender.
2. Setiap baris berisi nama dokumen, 
kelompok, departemen penyedia 
(keterangan), batas penyerahan 
(H+3), dan status Belum Diterima 
Penyerahan 
dokumen dari 
departemen lain 
tetap manual


<!-- PAGE 24 -->

User Story Kriteria Penerimaan Keterangan
atau Diterima.
3. Dokumen dari departemen terkait 
diterima manual. Admin Tender 
menginput satu per satu: upload 
file, tanggal diterima, dan status.
4. Ringkasan menampilkan jumlah 
dokumen diterima dibanding total, 
dan dokumen yang melewati batas 
ditandai.
5. Lead dapat melihat checklist kapan 
saja.
Sebagai  Lead,  saya  ingin 
mencatat  hasil  review  
kelengkapan, prioritas, dan 
keputusan  ikut  tender,  
sehingga  keputusan  
tercatat.
1. Lead mengisi hasil review 
kelengkapan: Lengkap atau 
Kurang, dengan catatan bila 
kurang. Review dilakukan H+0 
sejak dokumen diterima.
2. Lead mengisi hasil pemetaan 
prioritas: prioritas (Tinggi, Sedang, 
Rendah), tanggal meeting 
koordinasi, dan catatan.
3. Lead mencatat keputusan Direksi: 
Ikut tender atau Tidak ikut, beserta 
tanggal dan catatan.
4. Status menjadi Menunggu 
Keputusan setelah kelengkapan 
dinyatakan Lengkap. Keputusan 
Ikut membuka langkah konfirmasi 
keikutsertaan; Tidak ikut 
mengubah status menjadi Tidak 
Ikut dan tender hanya bisa dilihat.
Meeting koordinasi 
dan keputusan 
Direksi dilakukan di 
luar sistem
Sebagai Admin Tender atau 
Staf Marketing Specialist,  
saya  ingin  mencatat  
konfirmasi  keikutsertaan  
ke  klien,  sehingga  ada  
bukti pengiriman.
1. Form berisi tanggal, saluran (email 
atau media lain), dan upload bukti 
(opsional).
2. Batas pengiriman H+1 sejak 
keputusan Ikut dicatat.
3. Setelah disimpan, status tender 
menjadi Terdaftar.
b. Modul Site Survey (Undangan dan Tim Surveyor)
User Story Kriteria Penerimaan Keterangan
Sebagai Admin Tender atau 
Staf Marketing Specialist,  
1. Form berisi tender terkait, lokasi, 
tanggal survey, kontak klien, dan 
Persiapan, peralatan, 
HSE, transport, dan 


<!-- PAGE 25 -->

User Story Kriteria Penerimaan Keterangan
saya  ingin  mencatat  
undangan site survey dari  
klien,  sehingga  Lead  dan 
Engineering  segera  
berkoordinasi.
upload file undangan.
2. Setelah disimpan, Lead menerima 
notifikasi untuk berkoordinasi 
dengan Engineering & 
Commercial.
3. Daftar undangan site survey tampil 
pada halaman detail tender.
akomodasi 
dikerjakan di luar 
sistem
Sebagai Lead atau Admin  
Tender,  saya  ingin  
mendaftarkan tim surveyor 
ke klien dan mencatatnya,  
sehingga  pendaftaran  
terdokumentasi.
1. Form berisi:
 Tanggal informasi kesiapan tim 
dari Engineering
 Daftar nama surveyor (internal 
atau eksternal)
 Tanggal pendaftaran ke klien 
dan upload bukti (opsional)
2. Batas pendaftaran H+1 sejak 
tanggal informasi kesiapan; yang 
terlewat ditandai.
3. Report site survey dapat di-upload 
sebagai lampiran tender (opsional). 
Pelaksanaan survey, report, dan 
verifikasinya tetap manual.
SOP 04.001 B poin 5
c. Modul Proposal Tender
User Story Kriteria Penerimaan Keterangan
Sebagai Admin Tender atau 
Staf Marketing Specialist,  
saya  ingin  membuat  
checklist  dokumen  
proposal  dari  TOR/RFP, 
sehingga  seluruh  
persyaratan  terpantau  
sampai batas waktu.
1. Checklist terbentuk dari template 
tahap Proposal dan dapat ditambah 
sesuai TOR/RFP: administratif, 
legal, teknis, komersial (harga), 
dan lainnya.
2. Batas penyerahan dihitung 
otomatis dari batas pengiriman 
proposal:
 Dokumen administratif, legal, 
dan teknis: H-1
 Dokumen komersial (harga): 3 
jam sebelum batas akhir 
pengiriman
3. Dokumen teknis dan harga dari 
Engineering dan Direksi diterima 
manual, lalu diinput satu per satu 
oleh Admin Tender atau Staf 
Marketing.
SOP 04.001 C poin 
1.1 dan 1.2


<!-- PAGE 26 -->

User Story Kriteria Penerimaan Keterangan
4. Dokumen yang melewati batas 
ditandai dan Lead diberi notifikasi.
Sebagai  Lead,  saya  ingin 
mereview  kelengkapan  
proposal sebelum dikirim,  
sehingga  proposal  yang  
masuk ke klien lengkap.
1. Lead melihat seluruh dokumen 
pada checklist dan mengisi hasil 
review: Lengkap atau Kurang 
dengan catatan.
2. Review dilakukan H+0 sejak 
dokumen lengkap diterima.
3. Proposal baru dapat dicatat 
terkirim setelah Lead menandai 
Lengkap.
Sebagai Admin Tender atau 
Staf Marketing Specialist,  
saya  ingin  mencatat  
pengiriman  proposal  ke  
klien,  sehingga  ada  bukti 
tepat waktu.
1. Form berisi tanggal dan jam 
pengiriman, saluran, dan upload 
bukti pengiriman.
2. Pengiriman setelah batas klien 
ditandai terlambat.
3. Setelah disimpan, status tender 
menjadi Proposal Terkirim.
4. Pengingat dikirim H-1 sebelum 
batas pengiriman.
Sebagai  Lead,  saya  ingin 
mencatat hasil submission  
proposal,  sehingga  status 
tender terkini.
1. Lead memilih hasil: Lolos tahap 
berikutnya atau Tidak lolos, 
beserta tanggal informasi dari 
klien.
2. Lolos mengubah status menjadi 
Klarifikasi; Tidak lolos mengubah 
status menjadi Tidak Lolos dan 
tender hanya bisa dilihat.
d. Modul Klarifikasi Meeting dan Negosiasi Tender
User Story Kriteria Penerimaan Keterangan
Sebagai  Lead,  saya  ingin 
mencatat  meeting  
klarifikasi  beserta  
notulennya, sehingga hasil  
meeting terdokumentasi.
1. Form meeting berisi:
 Tanggal, tempat atau tautan 
online, dan peserta (nama dan 
departemen)
 Aspek yang dibahas: teknis, 
administratif, komersial, 
legalitas, dan lainnya
 Upload notulen (MoM) dan 
rekaman meeting
2. Tanggal pengiriman notulen ke 
SOP 04.001 D poin 1 
sampai 3


<!-- PAGE 27 -->

User Story Kriteria Penerimaan Keterangan
peserta dicatat Lead dengan batas 
H+2 sejak meeting; yang terlewat 
ditandai.
3. Pengiriman notulen ke peserta dan 
Direksi dilakukan di luar sistem.
Sebagai Admin Tender atau 
Staf Marketing Specialist,  
saya ingin mencatat revisi  
proposal  dan  harga  final, 
sehingga  versi  proposal  
terakhir selalu jelas.
1. Revisi dokumen administratif dan 
legal di-upload sebagai versi baru 
proposal.
2. Revisi dokumen teknis dan harga 
final dari Engineering dan Direksi 
diterima manual lalu di-upload.
3. Lead mencatat harga final (Rp) dan 
mereview kelengkapan revisi.
4. Pengajuan proposal final dicatat 
Lead dengan tanggal dan jam; 
batas 3 jam sebelum akhir 
pengumpulan, yang terlewat 
ditandai.
5. Seluruh versi proposal tersimpan 
dan hanya dapat dilihat.
SOP 04.001 D poin 4 
sampai 6
Sebagai  Lead,  saya  ingin 
mencatat  negosiasi  dan  
hasil  tender,  sehingga  
kemenangan  tender  
langsung  berlanjut  ke  
SPK/PKS.
1. Catatan negosiasi berisi tanggal, 
peserta, ringkasan hasil, nilai 
kesepakatan, dan upload notulen.
2. Lead memilih hasil tender: 
Menang atau Tidak menang.
3. Menang: status menjadi Menang 
dan tombol Minta Penerbitan 
SPK/PKS mencatat tanggal 
permintaan ke klien.
4. Tombol tersebut juga membuat 
draft register SPK/PKS dengan 
client, proyek, dan nilai terisi 
otomatis dari tender.
5. Tidak menang: status menjadi 
Tidak Menang dan tender hanya 
bisa dilihat.
SOP 04.001 D poin 7 
dan 8
e. Modul Review dan Pengesahan SPK/PKS
User Story Kriteria Penerimaan Keterangan
Sebagai Admin Tender atau 
Staf Marketing Specialist,  
saya  ingin  mendaftarkan 
1. Form input berisi (sesuai tabel 
Data SPK / PKS pada bagian 3.3):
Dokumen asli tetap 
diterima dari klien 
melalui email atau 


<!-- PAGE 28 -->

User Story Kriteria Penerimaan Keterangan
SPK/PKS  yang  diterima  
dari klien, sehingga proses  
review  langsung  berjalan 
dengan  batas  waktu  yang 
terhitung otomatis.
 Jenis dokumen, nomor 
dokumen, tender terkait 
(opsional), client, nama proyek, 
kategori proyek
 Departemen penanggung jawab, 
nilai dokumen, tanggal diterima 
dari klien
 Penanda proyek After Sales & 
Residential
 Upload file SPK/PKS dan 
proposal acuan (opsional), serta 
catatan
2. Nomor dokumen yang sudah 
dipakai pada jenis yang sama 
ditolak dengan pesan 'Nomor 
dokumen sudah terdaftar'.
3. Setelah disimpan, status menjadi 
Review Awal dan sistem 
menghitung batas waktu: H+2 
untuk SPK atau H+7 untuk PKS 
sejak tanggal diterima.
4. Lead sesuai departemen menerima 
notifikasi in-app.
fisik, lalu di-upload 
ke sistem
Sebagai  user  CRM,  saya 
ingin  melihat  daftar  
SPK/PKS  beserta  
statusnya,  sehingga  posisi 
setiap dokumen jelas.
1. Daftar menampilkan nomor, jenis, 
client, proyek, nilai, departemen, 
status, dan penanda SLA (aman, 
mendekati, terlewat).
2. Status: Review Awal, Review 
Reviewer, Konfirmasi ke Klien, 
Negosiasi, Menunggu Persetujuan 
Direksi, Menunggu Tanda Tangan, 
Disahkan, SO Dibuat, Dibatalkan.
3. Daftar dapat dicari dan difilter per 
jenis, client, kategori proyek, 
departemen, status, dan periode.
4. Halaman detail menampilkan 
seluruh riwayat proses beserta 
nama dan waktu, serta riwayat 
versi.
Sebagai  Lead,  saya  ingin 
mencatat review awal dan  
pengiriman  SPK/PKS  ke 
reviewer,  sehingga  batas 
1. Lead membuka file SPK/PKS dan 
proposal acuan, lalu mengisi hasil 
review awal: Sesuai atau ada 
catatan.
SOP 04.002 A.2 dan 
A.3. Reviewer tidak 
memakai sistem


<!-- PAGE 29 -->

User Story Kriteria Penerimaan Keterangan
waktu  review  setiap  
reviewer terpantau.
2. Lead memilih reviewer dari master 
data reviewer: Lead Engineering & 
Commercial, Lead Project, dan 
Lead Finance & Accounting. 
Untuk proyek After Sales & 
Residential, Lead After Sales & 
Residential menggantikan dua 
reviewer teknis. Reviewer lain 
dapat ditambahkan.
3. Lead mencatat tanggal pengiriman 
dokumen ke setiap reviewer. 
Pengirimannya dilakukan di luar 
sistem (email atau WA).
4. Sistem menghitung batas review 
H+3 per reviewer dan menandai 
yang terlewat.
Sebagai Admin Tender atau 
Staf Marketing Specialist,  
saya ingin menginput hasil  
review ke Lembar Review, 
sehingga  rekap  tersusun  
otomatis  tanpa  menulis  
ulang.
1. Admin Tender menginput hasil 
dari setiap reviewer: reviewer, 
poin, Sesuai atau Tidak sesuai, 
pasal, dan isi review.
2. Header Nama Klien dan Nomor 
SPK/PKS terisi otomatis.
3. Kolom Lembar Review mengikuti 
Lampiran 1 SOP:
 No dan Pasal
 Review
 Respon (diisi setelah tanggapan 
klien)
 PIC Reviewer
4. Lembar Review dapat diunduh 
sebagai PDF untuk dicetak dan 
ditandatangani reviewer secara 
manual.
5. Hasil scan Lembar Review yang 
sudah ditandatangani di-upload 
sebagai bukti dan wajib ada 
sebelum dokumen diajukan ke 
Direksi.
6. Untuk reviewer Finance, terdapat 
kolom Catatan Ketentuan 
Penagihan (opsional) yang 
diteruskan ke Kotak Masuk 
SPK/PKS di Finance.
Tanda tangan 
reviewer tetap 
manual


<!-- PAGE 30 -->

User Story Kriteria Penerimaan Keterangan
Sebagai  Lead,  saya  ingin 
mencatat  konfirmasi  
ketidaksesuaian  dan  
negosiasi  ulang  dengan  
klien,  sehingga  setiap  
tindak  lanjut  
terdokumentasi.
1. Bila ada poin Tidak sesuai, status 
menjadi Konfirmasi ke Klien 
dengan batas H+1 sejak rekap 
Lembar Review.
2. Lead mengisi tanggal konfirmasi, 
saluran, dan hasil: Klien menerima 
review atau Klien menolak.
3. Klien menolak: Lead mencatat 
negosiasi ulang (tanggal, peserta, 
hasil, upload notulen). Hasilnya 
Klien setuju atau Klien tetap 
menolak.
4. Klien menerima atau setuju: 
Admin Tender meng-upload 
SPK/PKS revisi sebagai versi baru 
dan review diulang dari 
pengiriman ke reviewer.
5. Klien tetap menolak: Lead 
mencatat keputusan lanjut atau 
batal dari koordinasi internal 
dengan Direksi, beserta alasan. 
Batal mengubah status menjadi 
Dibatalkan.
6. Versi lama tetap tersimpan dan 
hanya bisa dilihat.
SOP 04.002 A.6 
sampai A.9
Sebagai  Lead,  saya  ingin 
mencatat  persetujuan  
penandatanganan  dan  
meng-upload  dokumen  
yang sudah ditandatangani, 
sehingga  dokumen  final  
tersimpan.
1. Setelah seluruh poin Sesuai atau 
revisi disetujui, Lead mencatat 
tanggal persetujuan Direksi untuk 
menandatangani dan catatannya. 
Persetujuan dilakukan di luar 
sistem.
2. Lead atau Admin Tender meng-
upload file PDF dokumen final 
yang sudah ditandatangani kedua 
pihak, beserta tanggal 
ditandatangani.
3. Setelah disimpan, status menjadi 
Disahkan, dokumen diarsipkan 
otomatis beserta Lembar Review 
dan seluruh versi, dan dokumen 
tidak dapat diubah atau dihapus.
4. Sistem menghitung batas serah 
terima H+1 sejak tanggal 
SOP 04.002 A.4, 
A.10, dan A.11


<!-- PAGE 31 -->

User Story Kriteria Penerimaan Keterangan
ditandatangani.
Sebagai  Lead,  saya  ingin 
menyerahkan  SPK/PKS  
final  ke  Finance  lewat  
sistem,  sehingga  tidak  
bergantung pada email dan 
WA Grup.
1. Setelah status Disahkan, user 
Finance (Lead Finance & 
Accounting dan Staf Finance) 
menerima notifikasi in-app berisi 
dokumen final.
2. Dokumen final dapat dilihat dan 
diunduh, dan sistem mencatat 
penerima yang sudah membuka.
3. Pengiriman ke Lead Engineering 
& Commercial, Lead Project, dan 
Lead After Sales & Residential 
tetap manual (email atau WA). 
Lead mencatat tanggal 
pengirimannya.
4. Serah terima yang melewati H+1 
ditandai SLA terlewat.
Sebagai Staf Finance, saya  
ingin  melihat  SPK/PKS  
yang  sudah  disahkan  dan 
membuat  Sales  Order  
darinya,  sehingga  data  
tidak diketik ulang.
1. Menu Sales Order di Finance 
mendapat tab Kotak Masuk 
SPK/PKS berisi dokumen 
berstatus Disahkan yang belum 
dibuat Sales Order.
2. Detail menampilkan Catatan 
Ketentuan Penagihan dan hasil 
review poin Finance dari Lembar 
Review.
3. Tombol Buat Sales Order 
membuka form dengan data terisi 
otomatis:
 Client, nomor dokumen, jenis 
dokumen, nama proyek, dan 
nilai dokumen
 File SPK/PKS final sebagai 
dokumen Sales Order
4. Staf Finance tetap melengkapi 
bagian lain sesuai Finance 1.0: 
pembacaan ToP oleh AI, dokumen 
jaminan, dan Staf BD.
5. Setelah Sales Order tersimpan, 
status SPK/PKS menjadi SO 
Dibuat dengan tautan ke Sales 
Order. Satu SPK/PKS terhubung 
ke satu Sales Order.
Perubahan kecil 
pada menu Sales 
Order Finance 1.0


<!-- PAGE 32 -->

User Story Kriteria Penerimaan Keterangan
6. Input Sales Order manual tetap 
tersedia, misalnya untuk PO Klien.
f. Modul Monitoring dan Report
User Story Kriteria Penerimaan Keterangan
Sebagai  Lead,  saya  ingin 
melihat  ringkasan  seluruh 
tender  dan  SPK/PKS,  
sehingga  progres  terlihat 
tanpa laporan harian di WA 
Grup.
1. Ringkasan tender menampilkan 
jumlah dan nilai per status 
(Pendaftaran sampai Menang atau 
Tidak Menang).
2. Ringkasan SPK/PKS menampilkan 
jumlah dan nilai per status.
3. Tersedia daftar tender dan 
dokumen yang melewati SLA atau 
mendekati batas, lengkap dengan 
langkah yang tertahan dan nama 
pelakunya.
4. Klik angka pada ringkasan 
membuka daftar yang terfilter.
5. Lead dan Super Admin melihat 
semua departemen; Staf melihat 
departemennya sendiri.
Sebagai  Lead,  saya  ingin 
report tender dan SPK/PKS 
yang  bisa  diekspor,  
sehingga  laporan  
mingguan  tidak  perlu  
disusun di spreadsheet.
1. Report tender dan report SPK/PKS 
dapat difilter per periode, client, 
kategori, departemen, dan status.
2. Kolom report mencakup nomor 
atau nama, client, nilai, tanggal 
tiap tahap, lama setiap tahap, 
status, dan status SLA.
3. Report dapat diekspor ke Excel 
dan PDF untuk dikirim ke Leader, 
Manager, dan Direksi.
g. Modul Notifikasi (tambahan jenis)
User Story Kriteria Penerimaan Keterangan
Sebagai  user  CRM,  saya 
ingin  menerima  notifikasi 
pada  ikon  lonceng  di  
header, sehingga tugas dan 
batas waktu tidak terlewat.
1. Notifikasi baru yang ditambahkan:
 Tender baru dan dokumen 
pendaftaran mendekati batas
 Undangan site survey baru
 Dokumen proposal mendekati 
batas pengiriman
 SPK/PKS baru perlu review 
Memakai 
mekanisme 
notifikasi Finance 
1.0


<!-- PAGE 33 -->

User Story Kriteria Penerimaan Keterangan
awal
 Batas review reviewer atau 
konfirmasi klien terlewat
 SPK/PKS disahkan dan siap 
diserahterimakan
 Langkah yang melewati SLA
2. Mekanisme ikon, badge, dan 
riwayat notifikasi sama dengan 
Finance Module 1.0.
3.7 Kebutuhan Non-Fungsional
Aspek Kebutuhan
Platform Web app
Keamanan Akses berbasis role, password policy, sesi timeout
File Penyimpanan terenkripsi dan hanya dapat diakses user yang berwenang
AI Dokumen client tidak dipakai untuk melatih model pihak ketiga; hasil AI 
selalu direview manusia
Performa Report data 1 tahun tampil di bawah 3 detik (tergantung pada jumlah data)
Zona waktu & format WIB, format Rupiah, dan tanggal DD/MM/YYYY
Hari kerja SLA dihitung dalam hari kerja (Senin–Jumat); daftar hari libur diatur Super 
Admin
Notifikasi Notifikasi in-app melalui ikon lonceng di header dengan badge jumlah 
belum dibaca
3.8 Wireframe
Wireframe untuk halaman CRM Module dan tambahan di Finance akan dilampirkan pada  
bagian ini setelah tahap UI/UX selesai.


<!-- PAGE 34 -->

4. Persetujuan Klien
Para pihak dengan ini mengakui dan menyetujui bahwa rincian yang diuraikan di atas secara  
akurat mencerminkan kesepahaman bersama mengenai keterlibatan dengan Chameleon. Dengan  
menandatangani dokumen ini, kami menegaskan persetujuan kami atas desain sistem, ruang  
lingkup proyek, alur sistem, dan persyaratan fungsional sebagaimana yang ditetapkan di dalamnya.
Kami  selanjutnya  mengakui  bahwa  setiap  perubahan  terhadap  rincian  keterlibatan  yang 
dijelaskan dalam perjanjian ini memerlukan konfirmasi tertulis terlebih dahulu dari kedua belah  
pihak.
Selain itu, kami memahami bahwa setiap permintaan baru di luar ruang lingkup yang telah  
ditetapkan atau penyesuaian terhadap rencana proyek secara keseluruhan yang dilakukan setelah  
pelaksanaan perjanjian ini akan dianggap sebagai perintah perubahan dan dapat mengakibatkan  
revisi anggaran serta jadwal proyek.