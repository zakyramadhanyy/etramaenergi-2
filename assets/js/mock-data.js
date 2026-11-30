/*
 * ETrama — data dummy untuk prototipe UI. Semua nama orang, perusahaan, rekening, dan nomor dokumen fiktif.
 * Tanggal: 'YYYY-MM-DD' (tanggal saja, WIB) atau ISO dengan offset WIB (+07:00).
 * ASUMSI: tanggal sistem prototipe dikunci ke 02/11/2026 (MOCK.today) agar SLA & umur piutang konsisten.
 */
window.MOCK = (function () {
  const today = '2026-11-02';

  /* ---------- Role & permission (PRD §3.4 d) ---------- */
  const roles = {
    super_admin: { key: 'super_admin', label: 'Super Admin', level: '—', portal: 'super-admin' },
    staf: { key: 'staf', label: 'Admin Finance · Staff', short: 'Staff', level: 'Staff', rank: 10, portal: 'finance' },
    lead: { key: 'lead', label: 'Admin Finance · Lead', short: 'Lead', level: 'Lead', rank: 20, portal: 'finance' },
    mgr_ops: { key: 'mgr_ops', label: 'Admin Finance · Manager', short: 'Manager', level: 'Manager', rank: 30, portal: 'finance' },
    direktur: { key: 'direktur', label: 'Admin Finance · Direktur', short: 'Direktur', level: 'Direktur', rank: 40, portal: 'finance' },
    // CRM Module 1.0 (PRD CRM §3.4): role Admin (CRM), level Staf / Lead, jabatan mengikuti SOP 04.001 & 04.002.
    // Jabatan menentukan departemen default: STA = Sales & Tender Administration, MS = Marketing Specialist.
    crm_admin_tender: { key: 'crm_admin_tender', label: 'Admin CRM · Admin Tender', short: 'Admin Tender', jabatan: 'Admin Tender', level: 'Staf', rank: 10, portal: 'crm', crmLevel: 'staf', dept: 'STA' },
    crm_staf_mkt: { key: 'crm_staf_mkt', label: 'Admin CRM · Staf Marketing Specialist', short: 'Staf Marketing', jabatan: 'Staf Marketing Specialist', level: 'Staf', rank: 10, portal: 'crm', crmLevel: 'staf', dept: 'MS' },
    crm_lead_sta: { key: 'crm_lead_sta', label: 'Admin CRM · Lead Sales & Tender Administration', short: 'Lead Sales & Tender', jabatan: 'Lead Sales & Tender Administration', level: 'Lead', rank: 20, portal: 'crm', crmLevel: 'lead', dept: 'STA' },
    crm_lead_mkt: { key: 'crm_lead_mkt', label: 'Admin CRM · Lead Marketing Specialist', short: 'Lead Marketing', jabatan: 'Lead Marketing Specialist', level: 'Lead', rank: 20, portal: 'crm', crmLevel: 'lead', dept: 'MS' },
  };
  const crmRoleOrder = ['crm_admin_tender', 'crm_staf_mkt', 'crm_lead_sta', 'crm_lead_mkt'];
  // Sesuai implementasi fe_etrama: 2 role sistem (Super Admin, Admin Finance); wewenang Finance ditentukan level hierarki
  // Staff (10) → Lead (20) → Manager (30) → Direktur (40). Key internal 'mgr_ops' dipertahankan untuk level Manager.
  const financeRoleOrder = ['staf', 'lead', 'mgr_ops', 'direktur'];
  const levels = ['Staff', 'Lead', 'Manager', 'Direktur'];

  const permissions = {
    // Super Admin: konfigurasi + seluruh fitur CRM (PRD CRM §3.4 d: "Semua").
    super_admin: { master: 'kelola', userRole: 'kelola', sla: 'kelola', dokumen: 'kelola', report: 'lihat', log: 'semua', crmTender: 'semua', crmSpk: 'semua', crmMonitor: 'semua', crmReport: 'semua', crmConfig: 'kelola' },
    // Permission matrix CRM (PRD CRM §3.4 d). Staf: buat & ubah, melihat departemen sendiri. Lead: + catat keputusan, semua departemen.
    crm_admin_tender: { master: 'lihat', crmTender: 'buat', crmSpk: 'buat', crmMonitor: 'departemen', crmReport: 'departemen', crmConfig: null, log: 'sendiri' },
    crm_staf_mkt: { master: 'lihat', crmTender: 'buat', crmSpk: 'buat', crmMonitor: 'departemen', crmReport: 'departemen', crmConfig: null, log: 'sendiri' },
    crm_lead_sta: { master: 'lihat', crmTender: 'catat', crmSpk: 'catat', crmMonitor: 'semua', crmReport: 'semua', crmConfig: 'lihat', log: 'tim' },
    crm_lead_mkt: { master: 'lihat', crmTender: 'catat', crmSpk: 'catat', crmMonitor: 'semua', crmReport: 'semua', crmConfig: 'lihat', log: 'tim' },
    staf: { master: 'lihat', so: 'buat', bast: 'buat', invoice: 'buat', approval: null, piutang: 'buat', piutangVerify: null, piutangDecide: null, vendor: 'buat', report: 'lihat', log: 'sendiri' },
    lead: { master: 'lihat', so: 'lihat', bast: 'lihat', invoice: 'lihat', approval: 'layer1', piutang: 'lihat', piutangVerify: 'verifikasi', piutangDecide: 'putuskan', vendor: 'lihat', report: 'lihat', log: 'tim' },
    mgr_ops: { master: 'lihat', so: 'lihat', bast: 'lihat', invoice: 'lihat', approval: 'layer2', piutang: 'lihat', piutangVerify: 'lihat', piutangDecide: 'lihat', vendor: 'lihat', report: 'lihat', log: 'tim' },
    direktur: { master: 'lihat', so: 'lihat', bast: 'lihat', invoice: 'lihat', approval: 'threshold', piutang: 'lihat', piutangVerify: 'lihat', piutangDecide: 'putuskan', vendor: 'lihat', report: 'lihat', log: 'semua' },
  };
  const permissionLabels = [
    { key: 'so', label: 'Input Sales Order & BAST' },
    { key: 'invoice', label: 'Buat, kirim, revisi invoice' },
    { key: 'approval', label: 'Review / approve invoice' },
    { key: 'piutang', label: 'Penagihan, On Hold, catat bayar' },
    { key: 'piutangVerify', label: 'Verifikasi laporan piutang' },
    { key: 'piutangDecide', label: 'Keputusan piutang bermasalah' },
    { key: 'vendor', label: 'PO, invoice & catatan bayar vendor' },
    { key: 'report', label: 'Report SO & laporan piutang' },
    { key: 'log', label: 'Log history' },
  ];

  /* ---------- Role akses (Role Management) ---------- */
  const MENU_KEYS = ['master', 'user', 'role', 'hierarki', 'approvalSla', 'dokumen', 'log', 'so', 'bast', 'invoice', 'piutang', 'po', 'vendorPay', 'approval', 'report',
    'crmTender', 'crmSpk', 'crmDecide', 'crmMonitor', 'crmConfig'];
  const menuLabels = {
    master: 'Master Data', user: 'User Management', role: 'Role Management', hierarki: 'Hierarki Role', approvalSla: 'Approval & SLA',
    dokumen: 'Pengaturan Dokumen', log: 'Log History', so: 'Sales Order', bast: 'BAST', invoice: 'Invoice', piutang: 'Piutang',
    po: 'Purchase Order', vendorPay: 'Pembayaran Vendor', approval: 'Approval', report: 'Report',
    crmTender: 'Tender, site survey & proposal', crmSpk: 'Register SPK/PKS & Lembar Review', crmDecide: 'Catat keputusan (review, Direksi, hasil, negosiasi)',
    crmMonitor: 'Monitoring & report CRM', crmConfig: 'Pengaturan CRM (jabatan, reviewer, template, SLA)',
  };
  const ACTIONS = ['lihat', 'buat', 'edit', 'hapus', 'approve', 'export'];
  const grant = (map) => Object.fromEntries(MENU_KEYS.map((k) => [k, map[k] || []]));
  const all = ['lihat', 'buat', 'edit', 'hapus', 'export'];
  const rolesList = [
    {
      id: 'R-01', name: 'Super Admin', builtin: true, desc: 'Mengelola konfigurasi sistem: master data, user, role, approval, SLA, pengaturan dokumen, dan log. Tidak ikut meng-approve transaksi.',
      perms: grant({ master: all, user: all, role: all, hierarki: ['lihat', 'edit'], approvalSla: ['lihat', 'edit'], dokumen: ['lihat', 'edit'], log: ['lihat', 'export'], report: ['lihat', 'export'], crmTender: all, crmSpk: all, crmDecide: ['lihat', 'edit'], crmMonitor: ['lihat', 'export'], crmConfig: ['lihat', 'buat', 'edit', 'hapus'] }),
    },
    {
      id: 'R-02', name: 'Admin Finance', builtin: true, desc: 'Pengguna operasional modul Finance. Wewenang submit & approve mengikuti level hierarki (Staff, Lead, Manager, Direktur).',
      perms: grant({ master: ['lihat'], log: ['lihat'], so: ['lihat', 'buat', 'edit'], bast: ['lihat', 'buat'], invoice: ['lihat', 'buat', 'edit', 'export'], piutang: ['lihat', 'buat', 'edit', 'export'], po: ['lihat', 'buat', 'edit'], vendorPay: ['lihat', 'buat', 'export'], approval: ['lihat', 'approve'], report: ['lihat', 'export'] }),
    },
    {
      // PRD CRM §3.4 a: Admin (CRM) — pengguna operasional CRM; wewenang Staf / Lead mengikuti level hierarki.
      id: 'R-04', name: 'Admin CRM', builtin: true, desc: 'Pengguna operasional CRM Module (Sales & Tender Administration, Marketing Specialist). Staf input tender, checklist, dokumen, dan Lembar Review; Lead mencatat keputusan, hasil, negosiasi, dan serah terima.',
      perms: grant({ master: ['lihat'], log: ['lihat'], crmTender: ['lihat', 'buat', 'edit', 'export'], crmSpk: ['lihat', 'buat', 'edit', 'export'], crmDecide: ['lihat', 'edit'], crmMonitor: ['lihat', 'export'], crmConfig: ['lihat'] }),
    },
    {
      id: 'R-03', name: 'Finance Viewer', builtin: false, desc: 'Hanya dapat melihat dan mengekspor report Sales Order dan laporan piutang.',
      perms: grant({ report: ['lihat', 'export'] }),
    },
  ];

  /* ---------- User ---------- */
  const users = [
    { id: 'U-001', name: 'Rina Kartikasari', email: 'rina.kartikasari@etrama.co.id', role: 'super_admin', roleId: 'R-01', supervisorId: null, status: 'Aktif', password: 'Admin#2026', lastLogin: '2026-11-02T08:02:00+07:00', sessions: 1 },
    { id: 'U-002', name: 'Dewi Anggraini', email: 'dewi.anggraini@etrama.co.id', role: 'staf', roleId: 'R-02', supervisorId: 'U-004', status: 'Aktif', password: 'Finance#2026', lastLogin: '2026-11-02T07:48:00+07:00', sessions: 2 },
    { id: 'U-003', name: 'Fajar Nugroho', email: 'fajar.nugroho@etrama.co.id', role: 'staf', roleId: 'R-02', supervisorId: 'U-004', status: 'Aktif', mustChangePassword: true, tempPassword: 'Sementara#81', lastLogin: null, sessions: 0 },
    { id: 'U-004', name: 'Hendra Wijaya', email: 'hendra.wijaya@etrama.co.id', role: 'lead', roleId: 'R-02', supervisorId: 'U-005', status: 'Aktif', password: 'Lead#2026', lastLogin: '2026-11-02T08:15:00+07:00', sessions: 1 },
    { id: 'U-005', name: 'Bambang Sutrisno', email: 'bambang.sutrisno@etrama.co.id', role: 'mgr_ops', roleId: 'R-02', supervisorId: 'U-007', status: 'Aktif', password: 'Manager#2026', lastLogin: '2026-10-30T16:20:00+07:00', sessions: 1 },
    { id: 'U-006', name: 'Ratna Permatasari', email: 'ratna.permatasari@etrama.co.id', role: 'mgr_ops', roleId: 'R-02', supervisorId: 'U-007', status: 'Aktif', password: 'Manager#2026', lastLogin: '2026-11-01T19:05:00+07:00', sessions: 0 },
    { id: 'U-007', name: 'Arief Rahman Hakim', email: 'arief.hakim@etrama.co.id', role: 'direktur', roleId: 'R-02', supervisorId: null, status: 'Aktif', password: 'Direktur#2026', lastLogin: '2026-11-01T15:22:00+07:00', sessions: 1 },
    { id: 'U-008', name: 'Yusuf Pratama', email: 'yusuf.pratama@etrama.co.id', role: 'staf', roleId: 'R-02', supervisorId: 'U-004', status: 'Nonaktif', password: 'Finance#2026', lastLogin: '2026-08-14T10:11:00+07:00', sessions: 0 },
    // User CRM (contoh). dept: STA = Sales & Tender Administration, MS = Marketing Specialist.
    { id: 'U-009', name: 'Sinta Maharani', email: 'sinta.maharani@etrama.co.id', role: 'crm_admin_tender', roleId: 'R-04', dept: 'STA', supervisorId: 'U-011', status: 'Aktif', password: 'Tender#2026', lastLogin: '2026-11-02T07:55:00+07:00', sessions: 1 },
    { id: 'U-010', name: 'Reza Firmansyah', email: 'reza.firmansyah@etrama.co.id', role: 'crm_staf_mkt', roleId: 'R-04', dept: 'MS', supervisorId: 'U-012', status: 'Aktif', password: 'Marketing#2026', lastLogin: '2026-11-02T08:40:00+07:00', sessions: 1 },
    { id: 'U-011', name: 'Dimas Prakoso', email: 'dimas.prakoso@etrama.co.id', role: 'crm_lead_sta', roleId: 'R-04', dept: 'STA', supervisorId: 'U-007', status: 'Aktif', password: 'LeadTender#2026', lastLogin: '2026-11-02T08:05:00+07:00', sessions: 1 },
    { id: 'U-012', name: 'Nadia Kusumawati', email: 'nadia.kusumawati@etrama.co.id', role: 'crm_lead_mkt', roleId: 'R-04', dept: 'MS', supervisorId: 'U-007', status: 'Aktif', password: 'LeadMkt#2026', lastLogin: '2026-10-30T17:10:00+07:00', sessions: 0 },
    { id: 'U-013', name: 'Andre Setiawan', email: 'andre.setiawan@etrama.co.id', role: 'crm_admin_tender', roleId: 'R-04', dept: 'STA', supervisorId: 'U-011', status: 'Aktif', password: 'Tender#2026', lastLogin: '2026-11-02T08:12:00+07:00', sessions: 1 },
  ];

  /* ---------- Master data (v1.0: kode, nama, PIC, status) ---------- */
  const clients = [
    { code: 'CL-0001', name: 'PT Surya Energi Nusantara', pic: 'Budi Santoso', status: 'Aktif' },
    { code: 'CL-0002', name: 'PT Mitra Logistik Prima', pic: 'Siti Rahmawati', status: 'Aktif' },
    { code: 'CL-0003', name: 'RS Harapan Sehat', pic: 'dr. Andi Kurniawan', status: 'Aktif' },
    { code: 'CL-0004', name: 'Hotel Samudra Indah', pic: 'Maya Puspitasari', status: 'Aktif' },
    { code: 'CL-0005', name: 'PT Agro Lestari Mandiri', pic: 'Joko Susilo', status: 'Aktif' },
    { code: 'CL-0006', name: 'Universitas Cahaya Bangsa', pic: 'Dr. Lestari Wulandari', status: 'Aktif' },
    { code: 'CL-0007', name: 'PT Tekstil Nusa Indah', pic: 'Agus Setiawan', status: 'Nonaktif' },
    { code: 'CL-0008', name: 'CV Berkah Pangan Sejahtera', pic: 'Nurul Hidayah', status: 'Aktif' },
    { code: 'CL-0009', name: 'PT Gudang Dingin Pratama', pic: 'Hadi Gunawan', status: 'Aktif' },
    { code: 'CL-0010', name: 'Sekolah Global Insani', pic: 'Rahmat Hidayat', status: 'Aktif' },
    { code: 'CL-0011', name: 'PT Kemasan Plastik Utama', pic: 'Fitri Handayani', status: 'Nonaktif' },
    { code: 'CL-0012', name: 'Resort Bukit Hijau', pic: 'Wayan Sudarma', status: 'Aktif' },
    // Calon klien baru yang ditambahkan Super Admin untuk tender CRM (master data client yang sama, PRD CRM §2.4).
    { code: 'CL-0013', name: 'PT Sinar Pangan Nusantara', pic: 'Hendro Wibisono', status: 'Aktif' },
    { code: 'CL-0014', name: 'Yayasan Pendidikan Tunas Bangsa', pic: 'Dra. Ratih Puspita', status: 'Aktif' },
    { code: 'CL-0015', name: 'PT Kawasan Industri Deltamas Jaya', pic: 'Arya Mahendra', status: 'Aktif' },
    { code: 'CL-0016', name: 'Klinik Pratama Sehat Sentosa', pic: 'dr. Yohana Siregar', status: 'Aktif' },
    { code: 'CL-0017', name: 'PT Sentosa Agro Makmur', pic: 'Ferdinand Simanjuntak', status: 'Aktif' },
  ];
  const vendors = [
    { code: 'VD-0001', name: 'PT Panel Surya Mandiri', pic: 'Teguh Prasetyo', status: 'Aktif' },
    { code: 'VD-0002', name: 'PT Daya Inverter Indonesia', pic: 'Lina Marlina', status: 'Aktif' },
    { code: 'VD-0003', name: 'PT Kabel Prima Nusantara', pic: 'Dodi Firmansyah', status: 'Aktif' },
    { code: 'VD-0004', name: 'CV Teknik Instalasi Andalan', pic: 'Eko Purnomo', status: 'Aktif' },
    { code: 'VD-0005', name: 'PT Rangka Baja Solusindo', pic: 'Sri Mulyani Astuti', status: 'Aktif' },
    { code: 'VD-0006', name: 'PT Baterai Energi Hijau', pic: 'Irwan Saputra', status: 'Nonaktif' },
  ];
  const stafBD = [
    { id: 'BD-01', name: 'Galih Saputra', status: 'Aktif' },
    { id: 'BD-02', name: 'Intan Maharani', status: 'Aktif' },
    { id: 'BD-03', name: 'Rizky Ramadhan', status: 'Aktif' },
    { id: 'BD-04', name: 'Wulan Sari', status: 'Nonaktif' },
  ];

  /* ---------- Sales Order ---------- */
  // items: [deskripsi, qty, satuan, harga satuan, diskon (Rp)]
  const panel = (qty, price, disc) => [`Panel surya monocrystalline 550 Wp`, qty, 'pcs', price, disc || 0];
  const inverter = (kw, qty, price) => [`Inverter on-grid ${kw} kW`, qty, 'unit', price, 0];
  const bos = (price) => ['Mounting, kabel DC/AC & panel proteksi (BOS)', 1, 'lot', price, 0];
  const jasa = (price, disc) => ['Jasa instalasi, testing & commissioning', 1, 'lot', price, disc || 0];
  const TOP_STD = [
    { label: 'DP', pct: 30, trigger: 'date', triggerText: '14 hari setelah kontrak ditandatangani', dueText: '14 hari setelah invoice diterima', retention: '' },
    { label: 'Material tiba', pct: 60, trigger: 'milestone', triggerText: 'Seluruh material tiba di lokasi', dueText: '14 hari setelah invoice diterima', retention: '' },
    { label: 'Setelah BAST', pct: 10, trigger: 'milestone', triggerText: 'BAST ditandatangani kedua pihak', dueText: '30 hari setelah invoice diterima', retention: '' },
  ];
  const top = () => JSON.parse(JSON.stringify(TOP_STD)).map((t, i) => Object.assign({ no: i + 1 }, t));
  const salesOrders = [
    { no: 'SO/ETR/2026/06/0002', docType: 'Kontrak Kerja', clientDocNo: 'SEN/KTR/2026/031', approvedDate: '2026-06-01', receivedDate: '2026-06-02', clientCode: 'CL-0001', bdId: 'BD-01', project: 'PLTS Atap Kantor Pusat', location: 'Jl. Gatot Subroto Kav. 12, Jakarta Selatan', kwp: 60, items: [panel(110, 2300000), inverter(30, 2, 41000000), bos(90000000), jasa(65000000)], top: top(), status: 'Selesai', createdBy: 'U-002', createdAt: '2026-06-02T10:20:00+07:00', files: ['Kontrak_SEN_031.pdf'], guarantee: [] },
    { no: 'SO/ETR/2026/07/0004', docType: 'Kontrak Kerja', clientDocNo: 'SEN/KTR/2026/058', approvedDate: '2026-07-06', receivedDate: '2026-07-07', clientCode: 'CL-0001', bdId: 'BD-01', project: 'PLTS Atap Pabrik Cikarang', location: 'Kawasan Industri Jababeka, Cikarang, Bekasi', kwp: 450, items: [panel(820, 2250000, 45000000), inverter(110, 4, 152000000), bos(610000000), jasa(420000000)], top: top(), status: 'Aktif', createdBy: 'U-002', createdAt: '2026-07-07T14:02:00+07:00', files: ['Kontrak_SEN_058.pdf'], guarantee: ['Bank Garansi Uang Muka - BG-2026-0711.pdf'] },
    {
      no: 'SO/ETR/2026/07/0005', docType: 'PO Klien', clientDocNo: 'PO/RSHS/VII/2026/114', approvedDate: '2026-07-13', receivedDate: '2026-07-14', clientCode: 'CL-0003', bdId: 'BD-02', project: 'PLTS Atap Gedung Rawat Inap', location: 'Jl. Pemuda No. 45, Semarang', kwp: 150, items: [panel(273, 2300000), inverter(50, 3, 68000000), bos(215000000), jasa(160000000, 7900000)], status: 'Aktif', createdBy: 'U-002', createdAt: '2026-07-14T09:40:00+07:00', files: ['PO_RSHS_114.pdf'], guarantee: ['Jaminan Pelaksanaan - Asuransi.pdf'],
      top: [
        { no: 1, label: 'DP', pct: 20, trigger: 'date', triggerText: 'Setelah PO diterbitkan', dueText: '30 hari setelah invoice diterima', retention: '' },
        { no: 2, label: 'Material tiba', pct: 40, trigger: 'milestone', triggerText: 'Material tiba di lokasi', dueText: '30 hari setelah invoice diterima', retention: '' },
        { no: 3, label: 'Setelah BAST', pct: 35, trigger: 'milestone', triggerText: 'BAST ditandatangani', dueText: '30 hari setelah invoice diterima', retention: '' },
        { no: 4, label: 'Retensi', pct: 5, trigger: 'milestone', triggerText: 'Akhir masa pemeliharaan 6 bulan', dueText: '30 hari setelah invoice diterima', retention: '5% ditahan 6 bulan' },
      ],
    },
    { no: 'SO/ETR/2026/08/0009', docType: 'SPK', clientDocNo: 'SPK/HSI/2026/08/007', approvedDate: '2026-08-03', receivedDate: '2026-08-04', clientCode: 'CL-0004', bdId: 'BD-02', project: 'PLTS Atap Hotel Nusa Dua', location: 'Jl. Pratama No. 88, Nusa Dua, Bali', kwp: 120, items: [panel(218, 2300000, 1400000), inverter(60, 2, 80000000), bos(185000000), jasa(135000000)], top: top(), status: 'Aktif', createdBy: 'U-002', createdAt: '2026-08-04T11:15:00+07:00', files: ['SPK_HSI_007.pdf'], guarantee: [] },
    { no: 'SO/ETR/2026/08/0011', docType: 'Kontrak Kerja', clientDocNo: 'MLP/LGL/KTR/2026/022', approvedDate: '2026-08-17', receivedDate: '2026-08-18', clientCode: 'CL-0002', bdId: 'BD-01', project: 'PLTS Atap Gudang Surabaya', location: 'Jl. Margomulyo No. 21, Surabaya', kwp: 300, items: [panel(546, 2250000, 28500000), inverter(100, 3, 145000000), bos(410000000), jasa(300000000)], top: top(), status: 'Aktif', createdBy: 'U-002', createdAt: '2026-08-18T13:30:00+07:00', files: ['Kontrak_MLP_022.pdf'], guarantee: ['EAR - Polis 0815.pdf'] },
    { no: 'SO/ETR/2026/09/0014', docType: 'Kontrak Kerja', clientDocNo: 'ALM/KTR/IX/2026/09', approvedDate: '2026-09-07', receivedDate: '2026-09-08', clientCode: 'CL-0005', bdId: 'BD-03', project: 'PLTS Atap Pabrik Pakan Lampung', location: 'Jl. Lintas Sumatra Km 18, Lampung Selatan', kwp: 250, items: [panel(455, 2250000, 23750000), inverter(125, 2, 170000000), bos(355000000), jasa(255000000)], top: top(), status: 'Aktif', createdBy: 'U-002', createdAt: '2026-09-08T10:05:00+07:00', files: ['Kontrak_ALM_09.pdf'], guarantee: [] },
    { no: 'SO/ETR/2026/09/0016', docType: 'PO Klien', clientDocNo: 'PO-GDP-2026-0457', approvedDate: '2026-09-21', receivedDate: '2026-09-22', clientCode: 'CL-0009', bdId: 'BD-02', project: 'PLTS Atap Cold Storage Marunda', location: 'Kawasan Marunda Center Blok C, Jakarta Utara', kwp: 200, items: [panel(364, 2250000, 19000000), inverter(100, 2, 145000000), bos(300000000), jasa(216000000)], top: top(), status: 'Aktif', createdBy: 'U-003', createdAt: '2026-09-22T15:10:00+07:00', files: ['PO_GDP_0457.pdf'], guarantee: [] },
    { no: 'SO/ETR/2026/10/0018', docType: 'SPK', clientDocNo: 'SPK/RBH/X/2026/03', approvedDate: '2026-10-20', receivedDate: '2026-10-23', clientCode: 'CL-0012', bdId: 'BD-03', project: 'PLTS Atap Resort Ubud', location: 'Jl. Raya Sayan, Ubud, Gianyar', kwp: 80, items: [panel(146, 2300000, 5800000), inverter(40, 2, 52000000), bos(120000000), jasa(95000000)], top: top(), status: 'Aktif', createdBy: 'U-002', createdAt: '2026-10-23T16:45:00+07:00', files: ['SPK_RBH_03.pdf'], guarantee: [] },
    { no: 'SO/ETR/2026/10/0019', docType: 'Kontrak Kerja', clientDocNo: 'TNI/PRJ/2026/112', approvedDate: '2026-10-12', receivedDate: '2026-10-13', clientCode: 'CL-0007', bdId: 'BD-04', project: 'PLTS Atap Pabrik Tekstil Bandung', location: 'Jl. Raya Banjaran Km 9, Kab. Bandung', kwp: 500, items: [panel(910, 2200000, 52000000), inverter(125, 4, 170000000), bos(700000000), jasa(520000000)], top: top(), status: 'Aktif', createdBy: 'U-004', createdAt: '2026-10-13T09:00:00+07:00', files: ['Kontrak_TNI_112.pdf'], guarantee: ['Bank Garansi - BG-2026-1013.pdf'] },
    { no: 'SO/ETR/2026/10/0021', docType: 'SPK', clientDocNo: 'SPK/BPS/2026/015', approvedDate: '2026-10-21', receivedDate: '2026-10-22', clientCode: 'CL-0008', bdId: 'BD-01', project: 'PLTS Atap Pabrik Roti Bogor', location: 'Jl. Raya Tajur No. 210, Bogor', kwp: 60, items: [panel(110, 2300000, 3000000), inverter(30, 2, 41000000), bos(95000000), jasa(70000000)], top: top(), status: 'Aktif', createdBy: 'U-002', createdAt: '2026-10-22T10:30:00+07:00', files: ['SPK_BPS_015.pdf'], guarantee: [] },
    // ASUMSI: approval SO pernah diaktifkan Super Admin (US-FN-04 poin 1) — contoh status "Menunggu Approval" untuk toggle report.
    { no: 'SO/ETR/2026/10/0022', docType: 'Kontrak Kerja', clientDocNo: 'UCB/REK/KTR/2026/77', approvedDate: '2026-10-27', receivedDate: '2026-10-28', clientCode: 'CL-0006', bdId: 'BD-03', project: 'PLTS Atap Gedung Rektorat', location: 'Jl. Pendidikan No. 1, Depok', kwp: 180, items: [panel(328, 2250000, 18000000), inverter(90, 2, 130000000), bos(280000000), jasa(200000000)], top: top(), status: 'Menunggu Approval', createdBy: 'U-002', createdAt: '2026-10-28T13:00:00+07:00', files: ['Kontrak_UCB_77.pdf'], guarantee: [] },
    { no: 'SO/ETR/2026/11/0001', docType: 'SPK', clientDocNo: 'SPK/SGI/XI/2026/01', approvedDate: '2026-10-29', receivedDate: '2026-10-30', clientCode: 'CL-0010', bdId: 'BD-02', project: 'PLTS Atap Gedung Sekolah', location: 'Jl. Bintaro Utama Sektor 9, Tangerang Selatan', kwp: 50, items: [panel(91, 2300000, 4300000), inverter(50, 1, 68000000), bos(82000000), jasa(60000000)], top: top(), status: 'Aktif', createdBy: 'U-002', createdAt: '2026-11-02T08:30:00+07:00', files: ['SPK_SGI_01_final_ttd.pdf'], guarantee: [], source: 'CRM', spkId: 'SPK-2026-0001' },
  ];

  /* ---------- Invoice + piutang (ar) ---------- */
  const h = (at, by, action, note) => ({ at, by, action, note: note || '' });
  const paidOnce = (date, by) => ({ payments: [{ date, infoDate: date, amount: 'FULL', proof: 'Bukti_transfer.pdf', by: by || 'U-002', at: `${date}T15:00:00+07:00` }], reminders: [], notes: [], checked: { at: `${date}T17:00:00+07:00`, by: 'U-004' } });
  const invoices = [
    { no: 'INV/ETR/2026/06/0003', rev: 0, soNo: 'SO/ETR/2026/06/0002', term: 1, date: '2026-06-10', due: '2026-06-24', status: 'Terkirim', createdBy: 'U-002', bankId: 'BK-1', history: [h('2026-06-10T09:00:00+07:00', 'U-002', 'Dibuat'), h('2026-06-10T10:00:00+07:00', 'U-002', 'Diajukan ke Lead F&A'), h('2026-06-10T15:00:00+07:00', 'U-004', 'Disetujui Lead F&A'), h('2026-06-11T10:00:00+07:00', 'U-005', 'Disetujui Manager'), h('2026-06-11T14:00:00+07:00', 'U-002', 'Terkirim ke klien')], ar: paidOnce('2026-06-22') },
    { no: 'INV/ETR/2026/07/0008', rev: 0, soNo: 'SO/ETR/2026/06/0002', term: 2, date: '2026-07-15', due: '2026-07-29', status: 'Terkirim', createdBy: 'U-002', bankId: 'BK-1', history: [h('2026-07-15T09:00:00+07:00', 'U-002', 'Dibuat'), h('2026-07-16T14:00:00+07:00', 'U-002', 'Terkirim ke klien')], ar: paidOnce('2026-07-28') },
    { no: 'INV/ETR/2026/08/0010', rev: 0, soNo: 'SO/ETR/2026/06/0002', term: 3, date: '2026-08-20', due: '2026-09-19', status: 'Terkirim', createdBy: 'U-002', bankId: 'BK-1', basis: 'BAST-2026-0005', history: [h('2026-08-20T09:00:00+07:00', 'U-002', 'Dibuat dari BAST'), h('2026-08-21T14:00:00+07:00', 'U-002', 'Terkirim ke klien')], ar: paidOnce('2026-09-15') },
    { no: 'INV/ETR/2026/07/0011', rev: 0, soNo: 'SO/ETR/2026/07/0004', term: 1, date: '2026-07-20', due: '2026-08-03', status: 'Terkirim', createdBy: 'U-002', bankId: 'BK-1', history: [h('2026-07-20T09:00:00+07:00', 'U-002', 'Dibuat'), h('2026-07-23T11:00:00+07:00', 'U-002', 'Terkirim ke klien')], ar: paidOnce('2026-08-03') },
    {
      no: 'INV/ETR/2026/09/0021', rev: 0, soNo: 'SO/ETR/2026/07/0004', term: 2, date: '2026-09-01', due: '2026-09-15', status: 'Terkirim', createdBy: 'U-002', bankId: 'BK-1', basis: 'BAST-2026-0008',
      history: [h('2026-09-01T09:00:00+07:00', 'U-002', 'Dibuat dari BA material tiba'), h('2026-09-02T10:00:00+07:00', 'U-004', 'Disetujui Lead F&A'), h('2026-09-02T16:00:00+07:00', 'U-005', 'Disetujui Manager'), h('2026-09-03T08:30:00+07:00', 'U-007', 'Disetujui Direktur'), h('2026-09-03T14:00:00+07:00', 'U-002', 'Terkirim ke klien')],
      ar: {
        payments: [], escalated: { at: '2026-10-30T16:05:00+07:00', by: 'Sistem' }, lastNotice: '2026-09-18',
        reminders: [{ at: '2026-09-01T10:00:00+07:00', type: 'H-14', channel: 'Email', note: 'Klien mengonfirmasi jadwal bayar 15/09.', by: 'U-002' }, { at: '2026-09-08T10:00:00+07:00', type: 'H-7', channel: 'Telepon', note: 'PIC menyampaikan proses approval internal.', by: 'U-002' }],
        notes: [{ at: '2026-09-18T09:30:00+07:00', by: 'U-002', text: 'Pemberitahuan ulang via email & surat. Klien minta waktu karena arus kas tertahan.' }, { at: '2026-10-30T16:05:00+07:00', by: 'Sistem', text: 'Eskalasi otomatis ke Manager: belum dibayar H+30 hari kerja sejak pemberitahuan terakhir.' }],
      },
    },
    { no: 'INV/ETR/2026/07/0013', rev: 0, soNo: 'SO/ETR/2026/07/0005', term: 1, date: '2026-07-22', due: '2026-08-21', status: 'Terkirim', createdBy: 'U-002', bankId: 'BK-2', history: [h('2026-07-22T09:00:00+07:00', 'U-002', 'Dibuat'), h('2026-07-24T10:00:00+07:00', 'U-002', 'Terkirim ke klien')], ar: paidOnce('2026-08-19') },
    {
      no: 'INV/ETR/2026/09/0024', rev: 0, soNo: 'SO/ETR/2026/07/0005', term: 2, date: '2026-09-10', due: '2026-10-10', status: 'Terkirim', createdBy: 'U-002', bankId: 'BK-2', basis: 'BAST-2026-0009',
      history: [h('2026-09-10T09:00:00+07:00', 'U-002', 'Dibuat dari BA material tiba'), h('2026-09-11T14:00:00+07:00', 'U-002', 'Terkirim ke klien')],
      ar: { payments: [{ date: '2026-10-09', infoDate: '2026-10-09', amount: 266178000, proof: 'TF_RSHS_0910.pdf', by: 'U-002', at: '2026-10-09T15:30:00+07:00' }], reminders: [{ at: '2026-09-26T09:00:00+07:00', type: 'H-14', channel: 'WhatsApp', note: 'Bagian keuangan RS konfirmasi bayar bertahap.', by: 'U-002' }, { at: '2026-10-03T09:00:00+07:00', type: 'H-7', channel: 'Telepon', note: 'Pembayaran 50% dulu, sisanya akhir Oktober.', by: 'U-002' }], notes: [{ at: '2026-10-09T16:00:00+07:00', by: 'U-002', text: 'Diterima 50%. Sisa dijanjikan 30/10, belum masuk.' }] },
    },
    {
      no: 'INV/ETR/2026/10/0049', rev: 0, soNo: 'SO/ETR/2026/07/0005', term: 3, date: '2026-10-29', due: '2026-11-28', status: 'Review Manager', createdBy: 'U-002', bankId: 'BK-2', basis: 'BAST-2026-0014',
      history: [h('2026-10-29T10:00:00+07:00', 'U-002', 'Dibuat dari BAST'), h('2026-10-29T14:00:00+07:00', 'U-002', 'Diajukan ke Lead F&A'), h('2026-10-30T11:20:00+07:00', 'U-004', 'Disetujui Lead F&A')],
    },
    { no: 'INV/ETR/2026/08/0015', rev: 0, soNo: 'SO/ETR/2026/08/0009', term: 1, date: '2026-08-10', due: '2026-08-24', status: 'Terkirim', createdBy: 'U-002', bankId: 'BK-1', history: [h('2026-08-10T09:00:00+07:00', 'U-002', 'Dibuat'), h('2026-08-11T10:00:00+07:00', 'U-002', 'Terkirim ke klien')], ar: paidOnce('2026-08-24') },
    {
      no: 'INV/ETR/2026/09/0026', rev: 0, soNo: 'SO/ETR/2026/08/0009', term: 2, date: '2026-09-21', due: '2026-10-05', status: 'Terkirim', createdBy: 'U-002', bankId: 'BK-1', basis: 'BAST-2026-0010',
      history: [h('2026-09-21T09:00:00+07:00', 'U-002', 'Dibuat dari BA material tiba'), h('2026-09-22T10:00:00+07:00', 'U-002', 'Terkirim ke klien')],
      ar: { payments: [], hold: { at: '2026-10-07T10:00:00+07:00', by: 'U-002', note: 'Klien meminta penundaan sampai renovasi lobi selesai (estimasi 20/11). Surat permohonan terlampir.' }, reminders: [{ at: '2026-09-21T10:00:00+07:00', type: 'H-14', channel: 'Email', note: 'Terkirim bersama invoice.', by: 'U-002' }], notes: [{ at: '2026-10-07T10:00:00+07:00', by: 'U-002', text: 'Status diubah ke On Hold: klien meminta penundaan sampai renovasi lobi selesai (estimasi 20/11).' }] },
    },
    {
      no: 'INV/ETR/2026/10/0044', rev: 0, soNo: 'SO/ETR/2026/08/0009', term: 3, date: '2026-10-28', due: '2026-11-27', status: 'Disetujui', createdBy: 'U-002', bankId: 'BK-1', basis: 'BAST-2026-0013',
      history: [h('2026-10-28T09:00:00+07:00', 'U-002', 'Dibuat dari BAST'), h('2026-10-28T11:00:00+07:00', 'U-002', 'Diajukan ke Lead F&A'), h('2026-10-29T09:10:00+07:00', 'U-004', 'Disetujui Lead F&A'), h('2026-10-30T15:40:00+07:00', 'U-005', 'Disetujui Manager')],
    },
    { no: 'INV/ETR/2026/08/0017', rev: 0, soNo: 'SO/ETR/2026/08/0011', term: 1, date: '2026-08-24', due: '2026-09-07', status: 'Terkirim', createdBy: 'U-002', bankId: 'BK-1', history: [h('2026-08-24T09:00:00+07:00', 'U-002', 'Dibuat'), h('2026-08-25T10:00:00+07:00', 'U-002', 'Terkirim ke klien')], ar: paidOnce('2026-09-07') },
    {
      no: 'INV/ETR/2026/10/0031', rev: 1, soNo: 'SO/ETR/2026/08/0011', term: 2, date: '2026-10-06', due: '2026-10-20', status: 'Terkirim', createdBy: 'U-002', bankId: 'BK-3', basis: 'BAST-2026-0011', transmittalSigned: 'Transmittal_MLP_ttd.pdf',
      versions: [{ rev: 0, at: '2026-10-01T09:00:00+07:00', reason: 'Versi awal' }, { rev: 1, at: '2026-10-05T10:00:00+07:00', reason: 'Revisi dari klien: nama proyek di invoice harus sesuai PO ("Gudang Surabaya - Margomulyo").' }],
      history: [h('2026-10-01T09:00:00+07:00', 'U-002', 'Dibuat dari BA material tiba'), h('2026-10-01T10:00:00+07:00', 'U-002', 'Diajukan ke Lead F&A'), h('2026-10-01T15:00:00+07:00', 'U-004', 'Disetujui Lead F&A'), h('2026-10-02T09:00:00+07:00', 'U-005', 'Dikembalikan', 'Lampiran BA material tiba belum ada tanda tangan klien.'), h('2026-10-02T13:00:00+07:00', 'U-002', 'Diajukan ulang'), h('2026-10-02T16:00:00+07:00', 'U-004', 'Disetujui Lead F&A'), h('2026-10-03T08:00:00+07:00', 'U-005', 'Disetujui Manager'), h('2026-10-03T08:40:00+07:00', 'U-007', 'Disetujui Direktur'), h('2026-10-03T11:00:00+07:00', 'U-002', 'Terkirim ke klien'), h('2026-10-05T10:00:00+07:00', 'U-002', 'Revisi dari klien (Rev.1)', 'Nama proyek di invoice harus sesuai PO.'), h('2026-10-05T15:00:00+07:00', 'U-004', 'Disetujui Lead F&A'), h('2026-10-06T09:00:00+07:00', 'U-005', 'Disetujui Manager'), h('2026-10-06T10:00:00+07:00', 'U-007', 'Disetujui Direktur'), h('2026-10-06T14:00:00+07:00', 'U-002', 'Terkirim ke klien (Rev.1)')],
      ar: { payments: [], lastNotice: '2026-10-22', reminders: [{ at: '2026-10-06T14:00:00+07:00', type: 'H-14', channel: 'Email', note: 'Klien konfirmasi bayar sesuai jatuh tempo.', by: 'U-002' }, { at: '2026-10-13T09:00:00+07:00', type: 'H-7', channel: 'Telepon', note: 'Menunggu tanda tangan direksi klien.', by: 'U-002' }], notes: [{ at: '2026-10-22T10:00:00+07:00', by: 'U-002', text: 'Pemberitahuan ulang via email. PIC janji transfer minggu depan.' }] },
    },
    {
      no: 'INV/ETR/2026/10/0035', rev: 0, soNo: 'SO/ETR/2026/09/0014', term: 1, date: '2026-10-12', due: '2026-11-09', status: 'Terkirim', createdBy: 'U-002', bankId: 'BK-1',
      history: [h('2026-10-12T09:00:00+07:00', 'U-002', 'Dibuat'), h('2026-10-12T11:00:00+07:00', 'U-002', 'Diajukan ke Lead F&A'), h('2026-10-12T16:00:00+07:00', 'U-004', 'Disetujui Lead F&A'), h('2026-10-13T10:00:00+07:00', 'U-005', 'Disetujui Manager'), h('2026-10-13T15:00:00+07:00', 'U-007', 'Disetujui Direktur'), h('2026-10-14T10:00:00+07:00', 'U-002', 'Terkirim ke klien')],
      ar: { payments: [], reminders: [{ at: '2026-10-26T09:00:00+07:00', type: 'H-14', channel: 'Email', note: 'Klien konfirmasi jadwal bayar 09/11.', by: 'U-002' }], notes: [] },
    },
    {
      no: 'INV/ETR/2026/10/0050', rev: 0, soNo: 'SO/ETR/2026/09/0014', term: 2, date: '2026-10-28', due: '2026-11-11', status: 'Review Direktur', createdBy: 'U-002', bankId: 'BK-1', basis: 'BAST-2026-0012',
      history: [h('2026-10-28T10:00:00+07:00', 'U-002', 'Dibuat dari BA material tiba'), h('2026-10-28T13:00:00+07:00', 'U-002', 'Diajukan ke Lead F&A'), h('2026-10-29T10:00:00+07:00', 'U-004', 'Disetujui Lead F&A'), h('2026-11-01T15:20:00+07:00', 'U-005', 'Disetujui Manager')],
    },
    {
      no: 'INV/ETR/2026/10/0039', rev: 0, soNo: 'SO/ETR/2026/09/0016', term: 1, date: '2026-10-02', due: '2026-11-16', status: 'Terkirim', createdBy: 'U-003', bankId: 'BK-1',
      history: [h('2026-10-02T09:00:00+07:00', 'U-003', 'Dibuat'), h('2026-10-05T10:00:00+07:00', 'U-003', 'Terkirim ke klien')],
      ar: { payments: [], reminders: [], notes: [{ at: '2026-10-05T10:30:00+07:00', by: 'U-003', text: 'Klien meminta jatuh tempo 45 hari sesuai PO.' }] },
    },
    {
      no: 'INV/ETR/2026/10/0047', rev: 0, soNo: 'SO/ETR/2026/09/0016', term: 2, date: '2026-10-28', due: '2026-11-11', status: 'Review Lead F&A', createdBy: 'U-003', bankId: 'BK-1', basis: 'BAST-2026-0015',
      history: [h('2026-10-28T09:00:00+07:00', 'U-003', 'Dibuat dari BA material tiba'), h('2026-10-29T10:00:00+07:00', 'U-003', 'Diajukan ke Lead F&A')],
    },
    {
      no: 'INV/ETR/2026/10/0042', rev: 0, soNo: 'SO/ETR/2026/10/0021', term: 1, date: '2026-10-27', due: '2026-11-10', status: 'Dikembalikan', createdBy: 'U-002', bankId: 'BK-1', returnNote: 'Nilai DPP termin 1 tidak sesuai SPK: diskon panel belum diperhitungkan. Mohon cek ulang.',
      history: [h('2026-10-27T09:00:00+07:00', 'U-002', 'Dibuat'), h('2026-10-30T10:00:00+07:00', 'U-002', 'Diajukan ke Lead F&A'), h('2026-11-02T09:12:00+07:00', 'U-004', 'Dikembalikan', 'Nilai DPP termin 1 tidak sesuai SPK: diskon panel belum diperhitungkan. Mohon cek ulang.')],
    },
    // ASUMSI: dibuat Lead F&A saat Staf Finance cuti, sebelum aturan skip otomatis diaktifkan — contoh aturan "tidak bisa approve dokumen sendiri".
    {
      no: 'INV/ETR/2026/11/0003', rev: 0, soNo: 'SO/ETR/2026/10/0019', term: 1, date: '2026-11-02', due: '2026-11-16', status: 'Review Lead F&A', createdBy: 'U-004', bankId: 'BK-1',
      history: [h('2026-11-02T08:00:00+07:00', 'U-004', 'Dibuat'), h('2026-11-02T08:40:00+07:00', 'U-004', 'Diajukan ke Lead F&A')],
    },
    // Draft dari BAST yang baru di-upload hari ini (memunculkan tag "Baru" di menu BAST).
    { no: 'INV/ETR/2026/11/0004', rev: 0, soNo: 'SO/ETR/2026/07/0004', term: 3, date: '2026-11-02', due: '2026-11-16', status: 'Draft', createdBy: 'U-002', bankId: 'BK-1', basis: 'BAST-2026-0016', history: [h('2026-11-02T10:15:00+07:00', 'U-002', 'Draft dibuat dari BAST')] },
    { no: 'INV/ETR/2026/11/0002', rev: 0, soNo: 'SO/ETR/2026/11/0001', term: 1, date: '2026-11-02', due: '2026-11-16', status: 'Draft', createdBy: 'U-002', bankId: 'BK-1', history: [h('2026-11-02T08:35:00+07:00', 'U-002', 'Draft dibuat otomatis dari jadwal termin')] },
  ];

  /* ---------- BAST & BA material ---------- */
  const bast = [
    { id: 'BAST-2026-0005', soNo: 'SO/ETR/2026/06/0002', term: 3, docType: 'BAST', docNo: 'BAST/SEN/2026/08/02', date: '2026-08-17', receivedDate: '2026-08-18', file: 'BAST_SEN_KP.pdf', by: 'U-002', at: '2026-08-18T10:00:00+07:00', invoiceNo: 'INV/ETR/2026/08/0010' },
    { id: 'BAST-2026-0008', soNo: 'SO/ETR/2026/07/0004', term: 2, docType: 'BA Material Tiba', docNo: 'BAM/SEN/2026/08/11', date: '2026-08-28', receivedDate: '2026-08-31', file: 'BA_Material_SEN_Cikarang.pdf', by: 'U-002', at: '2026-08-31T09:00:00+07:00', invoiceNo: 'INV/ETR/2026/09/0021' },
    { id: 'BAST-2026-0009', soNo: 'SO/ETR/2026/07/0005', term: 2, docType: 'BA Material Tiba', docNo: 'BAM/RSHS/2026/09/03', date: '2026-09-08', receivedDate: '2026-09-09', file: 'BA_Material_RSHS.pdf', by: 'U-002', at: '2026-09-09T11:00:00+07:00', invoiceNo: 'INV/ETR/2026/09/0024' },
    { id: 'BAST-2026-0010', soNo: 'SO/ETR/2026/08/0009', term: 2, docType: 'BA Material Tiba', docNo: 'BAM/HSI/2026/09/02', date: '2026-09-18', receivedDate: '2026-09-21', file: 'BA_Material_HSI.pdf', by: 'U-002', at: '2026-09-21T08:30:00+07:00', invoiceNo: 'INV/ETR/2026/09/0026' },
    { id: 'BAST-2026-0011', soNo: 'SO/ETR/2026/08/0011', term: 2, docType: 'BA Material Tiba', docNo: 'BAM/MLP/2026/09/05', date: '2026-09-29', receivedDate: '2026-09-30', file: 'BA_Material_MLP.pdf', by: 'U-002', at: '2026-09-30T14:00:00+07:00', invoiceNo: 'INV/ETR/2026/10/0031' },
    { id: 'BAST-2026-0012', soNo: 'SO/ETR/2026/09/0014', term: 2, docType: 'BA Material Tiba', docNo: 'BAM/ALM/2026/10/01', date: '2026-10-26', receivedDate: '2026-10-27', file: 'BA_Material_ALM.pdf', by: 'U-002', at: '2026-10-27T09:30:00+07:00', invoiceNo: 'INV/ETR/2026/10/0050' },
    { id: 'BAST-2026-0013', soNo: 'SO/ETR/2026/08/0009', term: 3, docType: 'BAST', docNo: 'BAST/HSI/2026/10/01', date: '2026-10-26', receivedDate: '2026-10-27', file: 'BAST_HSI.pdf', by: 'U-002', at: '2026-10-27T15:00:00+07:00', invoiceNo: 'INV/ETR/2026/10/0044' },
    { id: 'BAST-2026-0014', soNo: 'SO/ETR/2026/07/0005', term: 3, docType: 'BAST', docNo: 'BAST/RSHS/2026/10/02', date: '2026-10-23', receivedDate: '2026-10-28', file: 'BAST_RSHS.pdf', by: 'U-002', at: '2026-10-28T16:00:00+07:00', invoiceNo: 'INV/ETR/2026/10/0049' },
    { id: 'BAST-2026-0015', soNo: 'SO/ETR/2026/09/0016', term: 2, docType: 'BA Material Tiba', docNo: 'BAM/GDP/2026/10/04', date: '2026-10-26', receivedDate: '2026-10-27', file: 'BA_Material_GDP.pdf', by: 'U-003', at: '2026-10-27T10:00:00+07:00', invoiceNo: 'INV/ETR/2026/10/0047' },
    { id: 'BAST-2026-0016', soNo: 'SO/ETR/2026/07/0004', term: 3, docType: 'BAST', docNo: 'BAST/SEN/2026/11/01', date: '2026-10-30', receivedDate: '2026-11-02', file: 'BAST_SEN_Cikarang.pdf', by: 'U-002', at: '2026-11-02T10:15:00+07:00', invoiceNo: 'INV/ETR/2026/11/0004' },
  ];

  /* ---------- Purchase Order vendor ---------- */
  const purchaseOrders = [
    { id: 'PO-INT/2026/0012', procNo: 'PRC/PO/2026/0088', date: '2026-07-25', vendorCode: 'VD-0001', requestedBy: 'Agung Wicaksono · Procurement', soNo: 'SO/ETR/2026/07/0004', items: [['Panel surya monocrystalline 550 Wp', 'Tier-1, 21,3% efisiensi', 820, 'pcs', 1650000, 12000000]], pph: 0, top: 'DP 30%, pelunasan 70% 30 hari setelah barang diterima', terms: [{ label: 'DP', pct: 30, due: '2026-08-04' }, { label: 'Pelunasan', pct: 70, due: '2026-10-02' }], file: 'PO_PRC_0088.pdf', createdBy: 'U-002', createdAt: '2026-07-25T10:00:00+07:00' },
    { id: 'PO-INT/2026/0015', procNo: 'PRC/PO/2026/0094', date: '2026-07-29', vendorCode: 'VD-0002', requestedBy: 'Agung Wicaksono · Procurement', soNo: 'SO/ETR/2026/07/0004', items: [['Inverter on-grid 110 kW', '3 phase, IP66', 4, 'unit', 118000000, 0]], pph: 0, top: 'DP 50%, pelunasan net 30 hari', terms: [{ label: 'DP', pct: 50, due: '2026-08-08' }, { label: 'Pelunasan', pct: 50, due: '2026-11-20' }], file: 'PO_PRC_0094.pdf', createdBy: 'U-002', createdAt: '2026-07-29T13:00:00+07:00' },
    { id: 'PO-INT/2026/0018', procNo: 'PRC/PO/2026/0102', date: '2026-08-05', vendorCode: 'VD-0004', requestedBy: 'Taufik Hidayat · Project', soNo: 'SO/ETR/2026/07/0005', items: [['Jasa instalasi PLTS 150 kWp', 'Termasuk testing & commissioning', 1, 'lot', 98000000, 0]], pph: 2, top: 'Net 30 hari setelah BAST', terms: [{ label: 'Penuh', pct: 100, due: '2026-11-25' }], file: 'PO_PRC_0102.pdf', createdBy: 'U-002', createdAt: '2026-08-05T09:00:00+07:00' },
    { id: 'PO-INT/2026/0021', procNo: 'PRC/PO/2026/0117', date: '2026-08-26', vendorCode: 'VD-0003', requestedBy: 'Agung Wicaksono · Procurement', soNo: 'SO/ETR/2026/08/0011', items: [['Kabel DC 6 mm²', 'Merah & hitam, TÜV', 4000, 'meter', 14500, 0], ['Kabel AC NYY 4×95 mm²', '', 350, 'meter', 410000, 3500000]], pph: 0, top: 'Net 14 hari', terms: [{ label: 'Penuh', pct: 100, due: '2026-09-24' }], file: 'PO_PRC_0117.pdf', createdBy: 'U-002', createdAt: '2026-08-26T11:00:00+07:00' },
    { id: 'PO-INT/2026/0024', procNo: 'PRC/PO/2026/0131', date: '2026-09-15', vendorCode: 'VD-0005', requestedBy: 'Agung Wicaksono · Procurement', soNo: 'SO/ETR/2026/09/0014', items: [['Rangka mounting aluminium atap metal', 'Lengkap clamp & rail', 455, 'set', 520000, 0]], pph: 0, top: 'DP 40%, pelunasan 60% net 30', terms: [{ label: 'DP', pct: 40, due: '2026-09-30' }, { label: 'Pelunasan', pct: 60, due: '2026-12-15' }], file: 'PO_PRC_0131.pdf', createdBy: 'U-003', createdAt: '2026-09-15T10:00:00+07:00' },
    { id: 'PO-INT/2026/0027', procNo: 'PRC/PO/2026/0146', date: '2026-10-05', vendorCode: 'VD-0001', requestedBy: 'Agung Wicaksono · Procurement', soNo: 'SO/ETR/2026/09/0016', items: [['Panel surya monocrystalline 550 Wp', 'Tier-1, 21,3% efisiensi', 364, 'pcs', 1650000, 0]], pph: 0, top: 'Net 30 hari setelah barang diterima', terms: [{ label: 'Penuh', pct: 100, due: '2026-11-10' }], file: 'PO_PRC_0146.pdf', createdBy: 'U-003', createdAt: '2026-10-05T14:00:00+07:00' },
  ];
  // dpp/ppn diisi; total = dpp + ppn
  // Satu baris per termin PO, dibuat otomatis saat PO disimpan (feedback klien #10).
  // Baris dengan no/date kosong = invoice dari vendor belum diterima; Finance melengkapi tanggal invoice + bukti bayar.
  const vi = (id, poId, termNo, vendorCode, term, pct, due, dpp, extra) => Object.assign({ id, poId, termNo, vendorCode, term, pct, due, dpp, ppn: Math.round(dpp * 0.11), no: '', date: '', taxNo: '', file: '', auto: true, by: 'U-002', at: '' }, extra || {});
  const vendorInvoices = [
    vi('PO-INT/2026/0012#1', 'PO-INT/2026/0012', 1, 'VD-0001', 'DP 30%', 30, '2026-08-04', 402300000, { no: 'PSM/INV/2026/0412', date: '2026-07-28', taxNo: '010.000-26.12345678', file: 'INV_PSM_0412.pdf', at: '2026-07-25T10:00:00+07:00' }),
    vi('PO-INT/2026/0012#2', 'PO-INT/2026/0012', 2, 'VD-0001', 'Pelunasan 70%', 70, '2026-10-02', 938700000, { no: 'PSM/INV/2026/0455', date: '2026-09-02', taxNo: '010.000-26.12345912', file: 'INV_PSM_0455.pdf', at: '2026-07-25T10:00:00+07:00' }),
    vi('PO-INT/2026/0015#1', 'PO-INT/2026/0015', 1, 'VD-0002', 'DP 50%', 50, '2026-08-08', 236000000, { no: 'DII-2026-0931', date: '2026-08-01', file: 'INV_DII_0931.pdf', at: '2026-07-29T13:00:00+07:00' }),
    vi('PO-INT/2026/0015#2', 'PO-INT/2026/0015', 2, 'VD-0002', 'Pelunasan 50%', 50, '2026-11-20', 236000000, { at: '2026-07-29T13:00:00+07:00' }),
    vi('PO-INT/2026/0018#1', 'PO-INT/2026/0018', 1, 'VD-0004', 'Penuh 100%', 100, '2026-11-25', 98000000, { at: '2026-08-05T09:00:00+07:00' }),
    vi('PO-INT/2026/0021#1', 'PO-INT/2026/0021', 1, 'VD-0003', 'Penuh 100%', 100, '2026-09-24', 198000000, { no: 'KPN/26/10/077', date: '2026-09-10', taxNo: '010.000-26.22340011', file: 'INV_KPN_077.pdf', at: '2026-08-26T11:00:00+07:00' }),
    vi('PO-INT/2026/0024#1', 'PO-INT/2026/0024', 1, 'VD-0005', 'DP 40%', 40, '2026-09-30', 94640000, { no: 'RBS-INV-0218', date: '2026-09-20', file: 'INV_RBS_0218.pdf', by: 'U-003', at: '2026-09-15T10:00:00+07:00' }),
    vi('PO-INT/2026/0024#2', 'PO-INT/2026/0024', 2, 'VD-0005', 'Pelunasan 60%', 60, '2026-12-15', 141960000, { by: 'U-003', at: '2026-09-15T10:00:00+07:00' }),
    vi('PO-INT/2026/0027#1', 'PO-INT/2026/0027', 1, 'VD-0001', 'Penuh 100%', 100, '2026-11-10', 600600000, { by: 'U-003', at: '2026-10-05T14:00:00+07:00' }),
  ];
  const vendorPayments = [
    { id: 'PAY-V-0031', viId: 'PO-INT/2026/0012#1', date: '2026-08-03', amount: 446553000, account: 'Bank Mandiri 125-00-1188990-1 a.n. PT Panel Surya Mandiri', proof: 'TF_PSM_0803.pdf', note: '', by: 'U-002', at: '2026-08-03T15:00:00+07:00' },
    { id: 'PAY-V-0034', viId: 'PO-INT/2026/0015#1', date: '2026-08-07', amount: 261960000, account: 'BCA 572-0391-882 a.n. PT Daya Inverter Indonesia', proof: 'TF_DII_0807.pdf', note: '', by: 'U-002', at: '2026-08-07T10:00:00+07:00' },
    { id: 'PAY-V-0040', viId: 'PO-INT/2026/0021#1', date: '2026-09-23', amount: 219780000, account: 'BNI 0812-334-561 a.n. PT Kabel Prima Nusantara', proof: 'TF_KPN_0923.pdf', note: 'Lunas', by: 'U-002', at: '2026-09-23T14:00:00+07:00' },
    { id: 'PAY-V-0044', viId: 'PO-INT/2026/0012#2', date: '2026-10-01', amount: 600000000, account: 'Bank Mandiri 125-00-1188990-1 a.n. PT Panel Surya Mandiri', proof: 'TF_PSM_1001.pdf', note: 'Pembayaran tahap 1 dari pelunasan', by: 'U-002', at: '2026-10-01T16:00:00+07:00' },
  ];

  /* ---------- Log history (read-only) ---------- */
  const L = (at, userId, action, docNo, module, reason, changes) => ({ at, userId, action, docNo, module, reason: reason || '', changes: changes || [] });
  const logs = [
    L('2026-11-02T09:12:00+07:00', 'U-004', 'Mengembalikan invoice', 'INV/ETR/2026/10/0042', 'Invoice', 'Nilai DPP termin 1 tidak sesuai SPK: diskon panel belum diperhitungkan.', [{ field: 'Status', before: 'Review Lead F&A', after: 'Dikembalikan' }]),
    L('2026-11-02T08:40:00+07:00', 'U-004', 'Mengajukan invoice', 'INV/ETR/2026/11/0003', 'Invoice', '', [{ field: 'Status', before: 'Draft', after: 'Review Lead F&A' }]),
    L('2026-11-02T08:35:00+07:00', 'U-002', 'Membuat draft invoice', 'INV/ETR/2026/11/0002', 'Invoice'),
    L('2026-11-02T08:30:00+07:00', 'U-002', 'Membuat Sales Order', 'SO/ETR/2026/11/0001', 'Sales Order'),
    L('2026-11-02T08:15:00+07:00', 'U-004', 'Login', '—', 'Akun'),
    L('2026-11-02T08:02:00+07:00', 'U-001', 'Login', '—', 'Akun'),
    L('2026-11-01T15:20:00+07:00', 'U-005', 'Menyetujui invoice', 'INV/ETR/2026/10/0050', 'Approval', '', [{ field: 'Status', before: 'Review Manager', after: 'Review Direktur' }]),
    L('2026-10-30T16:05:00+07:00', 'U-000', 'Eskalasi piutang otomatis', 'INV/ETR/2026/09/0021', 'Piutang', 'Belum dibayar H+30 hari kerja sejak pemberitahuan terakhir.', [{ field: 'Status penagihan', before: 'Overdue', after: 'Dieskalasi' }]),
    L('2026-10-30T15:40:00+07:00', 'U-005', 'Menyetujui invoice', 'INV/ETR/2026/10/0044', 'Approval', '', [{ field: 'Status', before: 'Review Manager', after: 'Disetujui' }]),
    L('2026-10-30T11:20:00+07:00', 'U-004', 'Menyetujui invoice', 'INV/ETR/2026/10/0049', 'Approval', '', [{ field: 'Status', before: 'Review Lead F&A', after: 'Review Manager' }]),
    L('2026-10-29T10:00:00+07:00', 'U-003', 'Mengajukan invoice', 'INV/ETR/2026/10/0047', 'Invoice', '', [{ field: 'Status', before: 'Draft', after: 'Review Lead F&A' }]),
    L('2026-10-28T16:00:00+07:00', 'U-002', 'Upload BAST', 'BAST/RSHS/2026/10/02', 'BAST', 'Diterima H+3 dari Lead Project.'),
    L('2026-10-28T13:00:00+07:00', 'U-002', 'Membuat Sales Order', 'SO/ETR/2026/10/0022', 'Sales Order'),
    L('2026-10-27T11:00:00+07:00', 'U-001', 'Mengubah budget threshold', 'Invoice', 'Approval & SLA', 'Penyesuaian kebijakan direksi Q4.', [{ field: 'Batas nominal', before: 'Rp 750.000.000', after: 'Rp 500.000.000' }]),
    L('2026-10-26T09:30:00+07:00', 'U-001', 'Menambah hari libur', '24/12/2026', 'Approval & SLA', '', [{ field: 'Hari libur', before: '—', after: '24/12/2026 Cuti bersama Natal' }]),
    L('2026-10-22T10:00:00+07:00', 'U-002', 'Mencatat pemberitahuan ulang', 'INV/ETR/2026/10/0031', 'Piutang'),
    L('2026-10-20T14:10:00+07:00', 'U-001', 'Mengubah data client', 'CL-0007', 'Master Data', 'Client menghentikan kerja sama baru.', [{ field: 'Status', before: 'Aktif', after: 'Nonaktif' }]),
    L('2026-10-15T10:00:00+07:00', 'U-001', 'Mengubah data client', 'CL-0009', 'Master Data', '', [{ field: 'Nama PIC', before: 'Hadi Gunawan, S.T.', after: 'Hadi Gunawan' }]),
    L('2026-10-14T09:00:00+07:00', 'U-001', 'Menambah user', 'fajar.nugroho@etrama.co.id', 'User Management', '', [{ field: 'Role', before: '—', after: 'Admin (Finance) · Staff' }]),
    L('2026-10-07T10:00:00+07:00', 'U-002', 'Mengubah status piutang', 'INV/ETR/2026/09/0026', 'Piutang', 'Klien meminta penundaan sampai renovasi lobi selesai.', [{ field: 'Status penagihan', before: 'Overdue', after: 'On Hold' }]),
    L('2026-10-05T10:00:00+07:00', 'U-002', 'Revisi invoice dari klien', 'INV/ETR/2026/10/0031', 'Invoice', 'Nama proyek di invoice harus sesuai PO.', [{ field: 'Versi', before: 'Rev.0', after: 'Rev.1' }]),
    L('2026-10-02T09:00:00+07:00', 'U-005', 'Mengembalikan invoice', 'INV/ETR/2026/10/0031', 'Invoice', 'Lampiran BA material tiba belum ada tanda tangan klien.', [{ field: 'Status', before: 'Review Manager', after: 'Dikembalikan' }]),
    L('2026-10-01T16:00:00+07:00', 'U-002', 'Mencatat pembayaran vendor', 'PSM/INV/2026/0455', 'Pembayaran Vendor', '', [{ field: 'Dibayar', before: 'Rp 0', after: 'Rp 600.000.000' }]),
    L('2026-09-01T11:00:00+07:00', 'U-001', 'Menonaktifkan user', 'yusuf.pratama@etrama.co.id', 'User Management', 'Resign per 31/08/2026.', [{ field: 'Status', before: 'Aktif', after: 'Nonaktif' }]),
    L('2026-08-20T10:00:00+07:00', 'U-001', 'Mengubah rekening default', 'BK-1', 'Pengaturan Dokumen', '', [{ field: 'Rekening default', before: 'BCA 588-0991-234', after: 'Bank Mandiri 124-00-0987654-3' }]),
  ];

  /* ---------- Notifikasi (lonceng header) ---------- */
  const notifications = [
    { id: 'N-101', type: 'dikembalikan', roles: ['staf'], title: 'Invoice dikembalikan oleh Lead F&A', docNo: 'INV/ETR/2026/10/0042', time: '2026-11-02T09:12:00+07:00', read: false, href: 'finance/invoice-detail.html?no=INV/ETR/2026/10/0042' },
    { id: 'N-102', type: 'reminder', roles: ['staf', 'lead'], title: 'Reminder H-7 jatuh tempo 09/11/2026', docNo: 'INV/ETR/2026/10/0035', time: '2026-11-02T07:00:00+07:00', read: false, href: 'finance/piutang-detail.html?no=INV/ETR/2026/10/0035' },
    { id: 'N-103', type: 'sla', roles: ['staf', 'lead'], title: 'Lewat SLA pembuatan invoice (H+3)', docNo: 'SO/ETR/2026/10/0018', time: '2026-11-02T07:00:00+07:00', read: false, href: 'finance/sales-order-detail.html?no=SO/ETR/2026/10/0018' },
    { id: 'N-104', type: 'reminder', roles: ['staf', 'lead'], title: 'Reminder H-14 jatuh tempo 16/11/2026', docNo: 'INV/ETR/2026/10/0039', time: '2026-11-02T07:00:00+07:00', read: true, href: 'finance/piutang-detail.html?no=INV/ETR/2026/10/0039' },
    { id: 'N-105', type: 'review', roles: ['lead'], title: 'Invoice menunggu review Anda', docNo: 'INV/ETR/2026/11/0003', time: '2026-11-02T08:40:00+07:00', read: false, href: 'finance/approval.html?no=INV/ETR/2026/11/0003' },
    { id: 'N-106', type: 'sla', roles: ['lead', 'mgr_ops'], title: 'Lewat SLA review Lead F&A (H+1)', docNo: 'INV/ETR/2026/10/0047', time: '2026-11-02T07:00:00+07:00', read: false, href: 'finance/approval.html?no=INV/ETR/2026/10/0047' },
    { id: 'N-107', type: 'eskalasi', roles: ['lead', 'mgr_ops', 'direktur'], title: 'Piutang dieskalasi (H+30 sejak pemberitahuan terakhir)', docNo: 'INV/ETR/2026/09/0021', time: '2026-10-30T16:05:00+07:00', read: false, href: 'finance/piutang-detail.html?no=INV/ETR/2026/09/0021' },
    { id: 'N-108', type: 'review', roles: ['mgr_ops'], title: 'Invoice menunggu review Manager', docNo: 'INV/ETR/2026/10/0049', time: '2026-10-30T11:20:00+07:00', read: false, href: 'finance/approval.html?no=INV/ETR/2026/10/0049' },
    { id: 'N-109', type: 'review', roles: ['direktur'], title: 'Invoice di atas threshold menunggu approval Direktur', docNo: 'INV/ETR/2026/10/0050', time: '2026-11-01T15:20:00+07:00', read: false, href: 'finance/approval.html?no=INV/ETR/2026/10/0050' },
    { id: 'N-110', type: 'dikembalikan', roles: ['staf'], title: 'Invoice dikembalikan oleh Manager', docNo: 'INV/ETR/2026/10/0031', time: '2026-10-02T09:00:00+07:00', read: true, href: 'finance/invoice-detail.html?no=INV/ETR/2026/10/0031' },
    { id: 'N-111', type: 'sla', roles: ['staf'], title: 'Batas SLA kirim invoice hari ini (H+1)', docNo: 'INV/ETR/2026/10/0044', time: '2026-11-02T07:00:00+07:00', read: false, href: 'finance/invoice-detail.html?no=INV/ETR/2026/10/0044' },
    // Serah terima SPK/PKS dari CRM ke Finance (PRD CRM §2.4, US e "serah terima").
    { id: 'N-112', type: 'spk', roles: ['staf', 'lead'], title: 'SPK/PKS disahkan, siap dibuat Sales Order', docNo: 'SPK/GDP/2026/10/09', time: '2026-10-29T16:20:00+07:00', read: false, href: 'finance/spk-inbox.html?id=SPK-2026-0003' },
    { id: 'N-113', type: 'spk', roles: ['staf', 'lead'], title: 'SPK/PKS disahkan, siap dibuat Sales Order', docNo: 'KTR/MLP/2026/045', time: '2026-10-30T16:05:00+07:00', read: false, href: 'finance/spk-inbox.html?id=SPK-2026-0009' },
    // Notifikasi CRM (PRD CRM §3.6.2 g). roles = role CRM penerima (role sudah spesifik per departemen).
    { id: 'N-201', type: 'tender', roles: ['crm_lead_mkt'], title: 'Tender baru: koordinasi dokumen pendaftaran (H+0)', docNo: 'TDR-2026-0016', time: '2026-11-02T08:50:00+07:00', read: false, href: 'crm/tender-detail.html?id=TDR-2026-0016' },
    { id: 'N-202', type: 'spk', roles: ['crm_lead_sta'], title: 'SPK/PKS baru perlu review awal (H+7)', docNo: 'PKS/ALM/2026/044', time: '2026-10-26T11:10:00+07:00', read: false, href: 'crm/spk-detail.html?id=SPK-2026-0007' },
    { id: 'N-203', type: 'sla', roles: ['crm_lead_sta', 'crm_admin_tender'], title: 'Batas review reviewer terlewat: Lead Engineering & Commercial', docNo: 'SPK/SEN/2026/10/112', time: '2026-10-30T07:00:00+07:00', read: false, href: 'crm/spk-detail.html?id=SPK-2026-0006' },
    { id: 'N-204', type: 'sla', roles: ['crm_lead_mkt'], title: 'Konfirmasi ketidaksesuaian ke klien melewati H+1', docNo: 'KTR/KPS/2026/009', time: '2026-11-02T07:00:00+07:00', read: false, href: 'crm/spk-detail.html?id=SPK-2026-0008' },
    { id: 'N-205', type: 'survey', roles: ['crm_lead_sta'], title: 'Undangan site survey baru: koordinasikan dengan Engineering & Commercial', docNo: 'TDR-2026-0011', time: '2026-10-28T09:30:00+07:00', read: true, href: 'crm/tender-detail.html?id=TDR-2026-0011&tab=survey' },
    { id: 'N-206', type: 'deadline', roles: ['crm_admin_tender', 'crm_lead_sta'], title: 'Dokumen proposal mendekati batas pengiriman (04/11/2026 14:00 WIB)', docNo: 'TDR-2026-0009', time: '2026-11-02T07:00:00+07:00', read: false, href: 'crm/tender-detail.html?id=TDR-2026-0009&tab=proposal' },
    { id: 'N-207', type: 'serah', roles: ['crm_lead_sta'], title: 'SPK/PKS disahkan dan siap diserahterimakan (H+1)', docNo: 'KTR/MLP/2026/045', time: '2026-10-30T16:05:00+07:00', read: false, href: 'crm/spk-detail.html?id=SPK-2026-0009&tab=serah' },
    { id: 'N-208', type: 'tender', roles: ['crm_lead_sta'], title: 'Dokumen pendaftaran mendekati batas penyerahan (H+3)', docNo: 'TDR-2026-0014', time: '2026-11-02T07:00:00+07:00', read: false, href: 'crm/tender-detail.html?id=TDR-2026-0014' },
  ];

  /* ---------- Setting sistem (diatur Super Admin) ---------- */
  const settings = {
    // ASUMSI: nama badan hukum, alamat, dan NPWP ETrama belum diberikan — nilai di bawah adalah placeholder.
    company: { name: 'PT ETrama Energi Nusantara', address: 'Gedung Graha Surya Lt. 7, Jl. HR Rasuna Said Kav. 5, Jakarta Selatan 12940', npwp: '01.234.567.8-012.000', phone: '(021) 5290 1188', email: 'finance@etrama.co.id' },
    ppnRate: 11, ppnFrom: '2025-01-01',
    resetLinkMinutes: 30,
    banks: [
      { id: 'BK-1', bank: 'Bank Mandiri', account: '124-00-0987654-3', holder: 'PT ETrama Energi Nusantara', isDefault: true },
      { id: 'BK-2', bank: 'BCA', account: '588-0991-234', holder: 'PT ETrama Energi Nusantara', isDefault: false },
      { id: 'BK-3', bank: 'BNI', account: '0921-776-450', holder: 'PT ETrama Energi Nusantara', isDefault: false },
    ],
    stamp: true,
    signers: {
      invoice: { name: 'Arief Rahman Hakim', title: 'Direktur' },
      transmittal: { name: 'Hendra Wijaya', title: 'Lead Finance & Accounting' },
    },
    footer: 'Pembayaran dianggap sah setelah dana efektif diterima di rekening PT ETrama Energi Nusantara.',
    paymentTerms: 'Mohon cantumkan nomor invoice pada berita transfer. Keterlambatan pembayaran mengikuti ketentuan kontrak.',
    numbering: {
      so: 'SO/ETR/{YYYY}/{MM}/{####}', invoice: 'INV/ETR/{YYYY}/{MM}/{####}', client: 'CL-{####}', vendor: 'VD-{####}', po: 'PO-INT/{YYYY}/{####}', revision: 'Rev.{n}',
    },
    approval: {
      autoSkip: true,
      docs: [
        { key: 'so', label: 'Sales Order (SPK / PO Klien / Kontrak)', basis: 'SOP III.1 — dokumen sudah disetujui klien dan direview Staf BD', layers: [{ key: 'lead', label: 'Lead Finance & Accounting', active: false }], allowNone: true },
        {
          key: 'invoice', label: 'Invoice', basis: 'SOP III.1', allowNone: false,
          layers: [{ key: 'lead', label: 'Lead Finance & Accounting', status: 'Review Lead F&A', active: true }, { key: 'mgr_ops', label: 'Manager', status: 'Review Manager', active: true }],
          threshold: { enabled: true, tiers: [{ min: 500000000, approver: 'direktur' }] },
        },
        { key: 'revisi', label: 'Revisi invoice dari klien', basis: 'SOP Ketentuan Khusus A No. 7', followsInvoice: true, layers: [] },
        { key: 'vendorPay', label: 'Catatan pembayaran vendor', basis: 'Dicatat Staf Finance setelah transfer', layers: [{ key: 'mgr_ops', label: 'Manager', active: false }], allowNone: true },
      ],
    },
    sla: [
      { key: 'kirimDokumen', step: 'Mengirim SPK / PO Klien / Kontrak + master data klien', actor: 'Staf Business Development', days: 1, sign: '+', basis: 'setelah disetujui klien' },
      { key: 'buatInvoice', step: 'Membuat invoice', actor: 'Staf Finance', days: 3, sign: '+', basis: 'setelah dokumen lengkap' },
      { key: 'reviewLead', step: 'Review invoice', actor: 'Lead Finance & Accounting', days: 1, sign: '+', basis: 'setelah diterima' },
      { key: 'reviewMgr', step: 'Review invoice', actor: 'Manager', days: 1, sign: '+', basis: 'setelah diterima' },
      { key: 'infoTidakSesuai', step: 'Menginformasikan ketidaksesuaian invoice', actor: 'Lead F&A / Manager', days: 0, sign: '+', basis: 'hari yang sama' },
      { key: 'kirimInvoice', step: 'Mengirim invoice + form transmittal ke klien', actor: 'Staf Finance', days: 1, sign: '+', basis: 'setelah invoice disetujui' },
      { key: 'kirimBast', step: 'Mengirim BAST yang disetujui klien', actor: 'Lead Project', days: 1, sign: '+', basis: 'setelah BAST ditandatangani' },
      { key: 'eskalasi', step: 'Eskalasi piutang ke Manager', actor: 'Staf Finance', days: 30, sign: '+', basis: 'dari pemberitahuan terakhir' },
      { key: 'catatBayar', step: 'Mencatat penerimaan pembayaran', actor: 'Staf Finance', days: 1, sign: '+', basis: 'setelah informasi pembayaran' },
    ],
    reminders: [14, 7],
    /*
     * SLA CRM (PRD CRM §3.5) — default dari SOP 04.001-00 & 04.002-00, dihitung dalam hari kerja.
     * dir '+' = H+n setelah titik awal; '-' = H-n sebelum batas klien; unit 'jam' = n jam sebelum batas.
     * Pengingat otomatis H-1 dan saat batas terlewat (US Super Admin c poin 2).
     */
    crmSla: [
      { key: 't_koordinasi', group: 'Pendaftaran tender', step: 'Koordinasi menyiapkan dokumen pendaftaran', actor: 'Lead', days: 0, dir: '+', basis: 'sejak info tender diterima' },
      { key: 't_checklist', group: 'Pendaftaran tender', step: 'Checklist dokumen pendaftaran & informasikan ke departemen terkait', actor: 'Admin Tender / Staf Marketing', days: 1, dir: '+', basis: 'sejak koordinasi dengan Lead' },
      { key: 't_serah', group: 'Pendaftaran tender', step: 'Departemen terkait menyerahkan dokumen pendaftaran (manual)', actor: 'Departemen terkait', days: 3, dir: '+', basis: 'sejak informasi permintaan (checklist dibuat)' },
      { key: 't_cek', group: 'Pendaftaran tender', step: 'Cek kelengkapan dokumen pendaftaran', actor: 'Lead', days: 0, dir: '+', basis: 'sejak dokumen diterima' },
      { key: 't_prioritas', group: 'Pendaftaran tender', step: 'Pemetaan prioritas pengajuan tender', actor: 'Lead', days: 1, dir: '+', basis: 'setelah review kelengkapan' },
      { key: 't_keputusan', group: 'Pendaftaran tender', step: 'Keputusan Direksi ikut tender (manual, dicatat Lead)', actor: 'Lead', days: 1, dir: '+', basis: 'setelah meeting pemetaan prioritas' },
      { key: 't_konfirmasi', group: 'Pendaftaran tender', step: 'Konfirmasi keikutsertaan ke klien', actor: 'Admin Tender / Staf Marketing', days: 1, dir: '+', basis: 'sejak informasi keputusan dari Lead' },
      { key: 't_surveyor', group: 'Site survey', step: 'Pendaftaran tim surveyor ke klien', actor: 'Lead', days: 1, dir: '+', basis: 'sejak informasi kesiapan tim surveyor' },
      { key: 'p_koordinasi', group: 'Proposal tender', step: 'Koordinasi dokumen administratif & legal proposal', actor: 'Lead', days: 0, dir: '+', basis: 'sejak informasi kebutuhan dokumen tender' },
      { key: 'p_serah', group: 'Proposal tender', step: 'Menyerahkan dokumen administratif, legal & teknis ke Lead', actor: 'Admin Tender / Staf Marketing', days: 1, dir: '-', basis: 'sebelum batas pengiriman ke klien' },
      { key: 'p_komersial', group: 'Proposal tender', step: 'Menyerahkan dokumen komersial (harga)', actor: 'Admin Tender / Staf Marketing', days: 3, dir: '-', unit: 'jam', basis: 'sebelum batas akhir pengiriman' },
      { key: 'p_review', group: 'Proposal tender', step: 'Review kelengkapan dokumen proposal', actor: 'Lead', days: 0, dir: '+', basis: 'sejak dokumen diterima' },
      { key: 'p_kirim', group: 'Proposal tender', step: 'Pengiriman proposal ke klien', actor: 'Admin Tender / Staf Marketing', days: 0, dir: '+', basis: 'pada batas (deadline) klien' },
      { key: 'k_notulen', group: 'Klarifikasi & negosiasi', step: 'Mengirim notulen klarifikasi meeting', actor: 'Lead', days: 2, dir: '+', basis: 'setelah meeting' },
      { key: 'k_final', group: 'Klarifikasi & negosiasi', step: 'Pengajuan proposal final ke klien', actor: 'Lead', days: 3, dir: '-', unit: 'jam', basis: 'sebelum batas akhir pengumpulan' },
      { key: 's_awalSpk', group: 'Review & pengesahan SPK/PKS', step: 'Review awal SPK (kesesuaian dengan proposal)', actor: 'Lead', days: 2, dir: '+', basis: 'sejak SPK diterima dari klien' },
      { key: 's_awalPks', group: 'Review & pengesahan SPK/PKS', step: 'Review awal PKS / Kontrak Kerja (kesesuaian dengan proposal)', actor: 'Lead', days: 7, dir: '+', basis: 'sejak PKS diterima dari klien' },
      { key: 's_reviewer', group: 'Review & pengesahan SPK/PKS', step: 'Review per poin ketentuan (manual)', actor: 'Lead reviewer', days: 3, dir: '+', basis: 'sejak poin diterima dari Lead' },
      { key: 's_konfirmasi', group: 'Review & pengesahan SPK/PKS', step: 'Konfirmasi ketidaksesuaian ke klien', actor: 'Lead', days: 1, dir: '+', basis: 'sejak rekap Lembar Review diterima' },
      { key: 's_serah', group: 'Review & pengesahan SPK/PKS', step: 'Serah terima SPK/PKS yang sudah ditandatangani', actor: 'Lead', days: 1, dir: '+', basis: 'sejak ditandatangani kedua pihak' },
    ],
    holidays: [
      { date: '2026-01-01', name: 'Tahun Baru 2026 Masehi' },
      { date: '2026-03-20', name: 'Idul Fitri 1447 H' },
      { date: '2026-03-23', name: 'Cuti bersama Idul Fitri' },
      { date: '2026-04-03', name: 'Wafat Yesus Kristus' },
      { date: '2026-05-01', name: 'Hari Buruh Internasional' },
      { date: '2026-05-14', name: 'Kenaikan Yesus Kristus' },
      { date: '2026-05-27', name: 'Idul Adha 1447 H' },
      { date: '2026-06-01', name: 'Hari Lahir Pancasila' },
      { date: '2026-08-17', name: 'Hari Kemerdekaan RI' },
      { date: '2026-12-24', name: 'Cuti bersama Natal' },
      { date: '2026-12-25', name: 'Hari Raya Natal' },
      { date: '2027-01-01', name: 'Tahun Baru 2027 Masehi' },
    ],
  };

  /* =====================================================================
   * CRM Module 1.0 — DATA CONTOH (sample data). Semua nama, nomor dokumen, dan nilai fiktif.
   * ===================================================================== */
  /* ---------- Master data reviewer (PRD CRM §3.3 c) ---------- */
  const crmReviewers = [
    { id: 'RV-01', name: 'Bayu Adinegoro', title: 'Lead Engineering & Commercial', status: 'Aktif' },
    { id: 'RV-02', name: 'Taufik Hidayat', title: 'Lead Project', status: 'Aktif' },
    { id: 'RV-03', name: 'Hendra Wijaya', title: 'Lead Finance & Accounting', status: 'Aktif' },
    { id: 'RV-04', name: 'Putri Anjani', title: 'Lead After Sales & Residential', status: 'Aktif' },
    { id: 'RV-05', name: 'Melati Suryani', title: 'Lead Legal', other: true, status: 'Aktif' },
    { id: 'RV-06', name: 'Gilang Ramadhan', title: 'Lead Engineering & Commercial', status: 'Nonaktif' },
  ];
  /* ---------- Poin review default per reviewer (PRD CRM §3.3 d, SOP 04.002 A.3) ---------- */
  const crmReviewPoints = [
    { title: 'Lead Engineering & Commercial', points: ['Teknis proyek sesuai spesifikasi yang disepakati (design, metode, kesesuaian hasil site survey)', 'Bill of Material (harga)', 'Timeline proyek'] },
    { title: 'Lead Project', points: ['Timeline proyek', 'Manpower plan', 'Teknis pengerjaan proyek di lapangan', 'Aspek lain terkait pelaksanaan proyek'] },
    { title: 'Lead Finance & Accounting', points: ['Pembuatan invoice', 'Proses penagihan', 'Perpajakan', 'Asuransi proyek'], finance: true },
    { title: 'Lead After Sales & Residential', points: ['Teknis proyek sesuai spesifikasi yang disepakati', 'Bill of Material (harga)', 'Timeline proyek & manpower plan', 'Teknis pengerjaan proyek di lapangan'], replaces: ['Lead Engineering & Commercial', 'Lead Project'] },
    { title: 'Lead departemen lain', points: ['Ketentuan SPK/PKS yang menyangkut ruang lingkup departemen'], optional: true },
  ];
  /* ---------- Template checklist dokumen (PRD CRM §3.3 e) ---------- */
  const tpl = (id, stage, group, name, provider, required, status) => ({ id, stage, group, name, provider, required, status: status || 'Aktif' });
  const crmChecklistTemplates = [
    tpl('CK-01', 'Pendaftaran', 'Administratif', 'Surat pernyataan minat mengikuti tender', 'Sales & Tender Administration', true),
    tpl('CK-02', 'Pendaftaran', 'Legal', 'NIB (Nomor Induk Berusaha)', 'Legal', true),
    tpl('CK-03', 'Pendaftaran', 'Administratif', 'NPWP perusahaan', 'Finance & Accounting', true),
    tpl('CK-04', 'Pendaftaran', 'Legal', 'Akta pendirian & perubahan terakhir', 'Legal', true),
    tpl('CK-05', 'Pendaftaran', 'Legal', 'Sertifikat Badan Usaha (SBU) ketenagalistrikan', 'Legal', true),
    tpl('CK-06', 'Pendaftaran', 'Administratif', 'Company profile', 'Marketing Specialist', true),
    tpl('CK-07', 'Pendaftaran', 'Teknis', 'Daftar pengalaman proyek PLTS', 'Engineering & Commercial', true),
    tpl('CK-08', 'Pendaftaran', 'Administratif', 'Laporan keuangan audited 2 tahun terakhir', 'Finance & Accounting', false),
    tpl('CK-09', 'Pendaftaran', 'Lainnya', 'Sertifikat ISO 9001 / ISO 45001', 'HRGA', false),
    tpl('CK-21', 'Proposal', 'Administratif', 'Surat penawaran bermeterai', 'Sales & Tender Administration', true),
    tpl('CK-22', 'Proposal', 'Legal', 'Pakta integritas', 'Legal', true),
    tpl('CK-23', 'Proposal', 'Legal', 'Surat jaminan penawaran (bid bond)', 'Finance & Accounting', false),
    tpl('CK-24', 'Proposal', 'Teknis', 'Desain & layout PLTS', 'Engineering & Commercial', true),
    tpl('CK-25', 'Proposal', 'Teknis', 'Spesifikasi teknis produk (datasheet)', 'Engineering & Commercial', true),
    tpl('CK-26', 'Proposal', 'Teknis', 'Bill of Material (BOM)', 'Engineering & Commercial', true),
    tpl('CK-27', 'Proposal', 'Teknis', 'Jadwal pelaksanaan proyek', 'Project', true),
    tpl('CK-28', 'Proposal', 'Komersial', 'Rincian harga penawaran (BoQ)', 'Engineering & Commercial · Direksi', true),
    tpl('CK-29', 'Proposal', 'Administratif', 'CV tenaga ahli & sertifikat kompetensi', 'HRGA', false),
    tpl('CK-30', 'Proposal', 'Lainnya', 'Rencana K3 / HSE plan', 'HSE', false),
    tpl('CK-31', 'Proposal', 'Lainnya', 'Simulasi produksi energi (PVsyst)', 'Engineering & Commercial', false, 'Nonaktif'),
  ];

  /* ---------- Tender (PRD CRM §3.3 a) ---------- */
  const W = (d, hm) => `${d}T${hm || '09:00'}:00+07:00`;
  const fileOf = (name) => name.replace(/\(.*?\)/g, '').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '') + '.pdf';
  // Checklist dari template; rec = { 'CK-02': '2026-10-30', ... } atau tanggal tunggal untuk semua dokumen.
  const items = (stage, rec, by) => crmChecklistTemplates.filter((t) => t.stage === stage && t.status === 'Aktif').map((t) => {
    const d = typeof rec === 'string' ? (t.required ? rec : '') : rec[t.id];
    return { id: t.id, name: t.name, group: t.group, provider: t.provider, required: t.required, status: d ? 'Diterima' : 'Belum Diterima', receivedDate: d || '', file: d ? fileOf(t.name) : '', by: d ? by : '' };
  });
  const th = (at, by, action, note) => ({ at, by, action, note: note || '' });
  const tender = (o) => Object.assign({
    torFiles: [], regDeadline: '', proposalDeadline: '', finalDeadline: '', estValue: null,
    regChecklist: null, regReview: [], priority: null, decision: null, confirmation: null, surveys: [],
    propChecklist: null, propReview: [], submission: null, submissionResult: null,
    meetings: [], proposalVersions: [], finalPrice: null, revisionReview: null, finalSubmission: null, negotiations: [], outcome: null, spkRequest: null,
    history: [],
  }, o);
  // Tahap pendaftaran lengkap (untuk tender yang sudah lewat tahap tersebut).
  const regDone = (d1, d2, by, lead, prio, meet, dec, conf, ch) => ({
    regChecklist: { createdAt: W(d1, '10:00'), by, items: items('Pendaftaran', d2, by) },
    regReview: [{ result: 'Lengkap', note: '', at: W(d2, '16:00'), by: lead }],
    priority: { level: prio, meetingDate: meet, note: '', at: W(meet, '15:00'), by: lead },
    decision: { choice: 'Ikut', date: dec, note: 'Direksi menyetujui keikutsertaan.', at: W(dec, '16:00'), by: lead },
    confirmation: { date: conf, channel: ch || 'Email', proof: 'Bukti_konfirmasi_keikutsertaan.pdf', at: W(conf, '10:00'), by },
  });
  const tenders = [
    tender({
      id: 'TDR-2026-0016', clientCode: 'CL-0017', name: 'Penawaran PLTS Atap Pabrik Kelapa Sawit Riau', category: 'Klien baru', dept: 'MS', source: 'Digital marketing',
      infoDate: '2026-11-02', regDeadline: '2026-11-13', estValue: 3400000000, status: 'Pendaftaran', createdBy: 'U-010', createdAt: W('2026-11-02', '08:50'),
      history: [th(W('2026-11-02', '08:50'), 'U-010', 'Mencatat info tender', 'Prospek dari kampanye digital marketing; klien meminta penawaran awal.')],
    }),
    tender({
      id: 'TDR-2026-0014', clientCode: 'CL-0005', name: 'Tender PLTS Atap Gudang Pakan Metro', category: 'Klien eksisting C&I', dept: 'STA', source: 'Email',
      infoDate: '2026-10-28', regDeadline: '2026-11-06', estValue: 1850000000, torFiles: ['TOR_Pendaftaran_ALM_Metro.pdf'], status: 'Pendaftaran', createdBy: 'U-009', createdAt: W('2026-10-28', '09:15'),
      regChecklist: { createdAt: W('2026-10-29', '10:00'), by: 'U-009', items: items('Pendaftaran', { 'CK-01': '2026-10-29', 'CK-02': '2026-10-30', 'CK-03': '2026-10-30', 'CK-04': '2026-10-30', 'CK-06': '2026-10-29' }, 'U-009') },
      regReview: [{ result: 'Kurang', note: 'SBU dan daftar pengalaman proyek PLTS belum diterima dari Legal & Engineering.', at: W('2026-10-30', '15:30'), by: 'U-011' }],
      history: [th(W('2026-10-28', '09:15'), 'U-009', 'Mencatat info tender'), th(W('2026-10-29', '10:00'), 'U-009', 'Membuat checklist dokumen pendaftaran', '9 dokumen dari template'), th(W('2026-10-30', '15:30'), 'U-011', 'Review kelengkapan: Kurang', 'SBU dan daftar pengalaman proyek PLTS belum diterima dari Legal & Engineering.')],
    }),
    tender(Object.assign({
      id: 'TDR-2026-0015', clientCode: 'CL-0003', name: 'Tender PLTS Atap Gedung Poliklinik', category: 'Klien eksisting non-C&I', dept: 'STA', source: 'WhatsApp atau media lain',
      infoDate: '2026-10-19', regDeadline: '2026-11-06', estValue: 2150000000, torFiles: ['RFP_RSHS_Poliklinik.pdf'], status: 'Menunggu Keputusan', createdBy: 'U-013', createdAt: W('2026-10-19', '13:00'),
      history: [th(W('2026-10-19', '13:00'), 'U-013', 'Mencatat info tender'), th(W('2026-10-20', '10:00'), 'U-013', 'Membuat checklist dokumen pendaftaran'), th(W('2026-10-23', '16:00'), 'U-011', 'Review kelengkapan: Lengkap'), th(W('2026-10-26', '15:00'), 'U-011', 'Mencatat pemetaan prioritas: Tinggi', 'Klien eksisting dengan proyek berjalan; nilai di atas Rp 1 M.')],
    }, {
      regChecklist: { createdAt: W('2026-10-20', '10:00'), by: 'U-013', items: items('Pendaftaran', Object.assign({ 'CK-08': '2026-10-22' }, ...['CK-01', 'CK-02', 'CK-03', 'CK-04', 'CK-05', 'CK-06', 'CK-07'].map((k) => ({ [k]: '2026-10-22' }))), 'U-013') },
      regReview: [{ result: 'Lengkap', note: '', at: W('2026-10-23', '16:00'), by: 'U-011' }],
      priority: { level: 'Tinggi', meetingDate: '2026-10-26', note: 'Klien eksisting dengan proyek berjalan; nilai di atas Rp 1 M.', at: W('2026-10-26', '15:00'), by: 'U-011' },
    })),
    tender(Object.assign({
      id: 'TDR-2026-0011', clientCode: 'CL-0006', name: 'Tender PLTS Atap Gedung Fakultas Teknik', category: 'Klien eksisting non-C&I', dept: 'STA', source: 'Kunjungan',
      infoDate: '2026-10-07', regDeadline: '2026-10-16', proposalDeadline: '2026-11-20T14:00:00+07:00', estValue: 1320000000, torFiles: ['TOR_UCB_Fakultas_Teknik.pdf'], status: 'Terdaftar', createdBy: 'U-013', createdAt: W('2026-10-07', '10:00'),
      surveys: [{
        id: 'SV-0004', location: 'Gedung Fakultas Teknik UCB, Jl. Pendidikan No. 1, Depok', date: '2026-11-05', contact: 'Ir. Bagus Wirawan (Biro Sarana & Prasarana)', phone: '0812-8833-4410', file: 'Undangan_Site_Survey_UCB.pdf', at: W('2026-10-28', '09:30'), by: 'U-013',
        team: { readyDate: '2026-10-30', members: [{ name: 'Bayu Adinegoro', type: 'Internal' }, { name: 'Rudi Hartanto', type: 'Internal' }, { name: 'Wahyu Pratomo · PT Geo Survei Mandiri', type: 'Eksternal' }], regDate: '', proof: '', at: W('2026-10-30', '11:00'), by: 'U-011' },
        report: '',
      }],
      history: [th(W('2026-10-07', '10:00'), 'U-013', 'Mencatat info tender'), th(W('2026-10-12', '15:00'), 'U-011', 'Review kelengkapan: Lengkap'), th(W('2026-10-13', '15:00'), 'U-011', 'Mencatat pemetaan prioritas: Sedang'), th(W('2026-10-14', '16:00'), 'U-011', 'Mencatat keputusan Direksi: Ikut tender', 'Target margin minimal 18%.'), th(W('2026-10-15', '10:00'), 'U-013', 'Mencatat konfirmasi keikutsertaan ke klien', 'Email'), th(W('2026-10-28', '09:30'), 'U-013', 'Mencatat undangan site survey', 'Survey 05/11/2026'), th(W('2026-10-30', '11:00'), 'U-011', 'Mencatat kesiapan tim surveyor', '3 surveyor')],
    }, regDone('2026-10-08', '2026-10-12', 'U-013', 'U-011', 'Sedang', '2026-10-13', '2026-10-14', '2026-10-15'))),
    tender(Object.assign({
      id: 'TDR-2026-0009', clientCode: 'CL-0009', name: 'Tender PLTS Atap Cold Storage Cikarang', category: 'Klien eksisting C&I', dept: 'STA', source: 'Email',
      infoDate: '2026-09-21', proposalDeadline: '2026-11-04T14:00:00+07:00', estValue: 2700000000, torFiles: ['RFP_GDP_Cikarang.pdf', 'Addendum_RFP_GDP_01.pdf'], status: 'Penyusunan Proposal', createdBy: 'U-009', createdAt: W('2026-09-21', '09:30'),
      surveys: [{
        id: 'SV-0002', location: 'Kawasan Industri Jababeka II Blok F, Cikarang', date: '2026-10-08', contact: 'Hadi Gunawan', phone: '0813-1100-2299', file: 'Undangan_Survey_GDP.pdf', at: W('2026-10-01', '10:00'), by: 'U-009',
        team: { readyDate: '2026-10-02', members: [{ name: 'Bayu Adinegoro', type: 'Internal' }, { name: 'Dedi Kurniawan', type: 'Internal' }], regDate: '2026-10-05', proof: 'Email_Pendaftaran_Surveyor_GDP.pdf', at: W('2026-10-05', '09:00'), by: 'U-011' },
        report: 'Report_Site_Survey_GDP_Cikarang.pdf',
      }],
      propChecklist: { createdAt: W('2026-10-20', '10:00'), by: 'U-009', items: items('Proposal', { 'CK-23': '2026-10-30', 'CK-24': '2026-10-29', 'CK-25': '2026-10-28', 'CK-26': '2026-10-30', 'CK-27': '2026-10-30', 'CK-30': '2026-10-30' }, 'U-009') },
      history: [th(W('2026-09-21', '09:30'), 'U-009', 'Mencatat info tender'), th(W('2026-09-28', '16:00'), 'U-011', 'Mencatat keputusan Direksi: Ikut tender'), th(W('2026-09-29', '10:00'), 'U-009', 'Mencatat konfirmasi keikutsertaan ke klien', 'Portal e-procurement klien'), th(W('2026-10-05', '09:00'), 'U-011', 'Mencatat pendaftaran tim surveyor ke klien'), th(W('2026-10-20', '10:00'), 'U-009', 'Membuat checklist dokumen proposal', 'Dari TOR/RFP + addendum 01')],
    }, regDone('2026-09-22', '2026-09-24', 'U-009', 'U-011', 'Tinggi', '2026-09-25', '2026-09-28', '2026-09-29', 'Portal e-procurement klien'))),
    tender(Object.assign({
      id: 'TDR-2026-0007', clientCode: 'CL-0013', name: 'Penawaran PLTS Atap Pabrik Mi Instan Serang', category: 'Klien baru', dept: 'MS', source: 'Pameran dan expo',
      infoDate: '2026-09-14', proposalDeadline: '2026-10-27T15:00:00+07:00', estValue: 4250000000, torFiles: ['RFP_SPN_Serang.pdf'], status: 'Proposal Terkirim', createdBy: 'U-010', createdAt: W('2026-09-14', '11:00'),
      propChecklist: { createdAt: W('2026-10-12', '10:00'), by: 'U-010', items: items('Proposal', Object.assign(...['CK-21', 'CK-22', 'CK-24', 'CK-25', 'CK-26', 'CK-27', 'CK-29'].map((k) => ({ [k]: '2026-10-26' })), { 'CK-28': '2026-10-27' }), 'U-010') },
      propReview: [{ result: 'Lengkap', note: '', at: W('2026-10-27', '09:00'), by: 'U-012' }],
      submission: { at: '2026-10-27T10:30:00+07:00', channel: 'Portal e-procurement klien', proof: 'Bukti_Upload_Portal_SPN.pdf', late: false, by: 'U-010', recAt: W('2026-10-27', '10:45') },
      proposalVersions: [{ v: 1, kind: 'Proposal awal', file: 'Proposal_SPN_Serang_v1.pdf', note: '', at: W('2026-10-27', '10:30'), by: 'U-010' }],
      history: [th(W('2026-09-14', '11:00'), 'U-010', 'Mencatat info tender', 'Kontak dari pameran Solartech Indonesia 2026.'), th(W('2026-09-21', '16:00'), 'U-012', 'Mencatat keputusan Direksi: Ikut tender'), th(W('2026-10-12', '10:00'), 'U-010', 'Membuat checklist dokumen proposal'), th(W('2026-10-27', '09:00'), 'U-012', 'Review kelengkapan proposal: Lengkap'), th(W('2026-10-27', '10:45'), 'U-010', 'Mencatat pengiriman proposal ke klien', 'Tepat waktu · Portal e-procurement klien')],
    }, regDone('2026-09-15', '2026-09-17', 'U-010', 'U-012', 'Sedang', '2026-09-18', '2026-09-21', '2026-09-22'))),
    tender(Object.assign({
      id: 'TDR-2026-0005', clientCode: 'CL-0004', name: 'Tender PLTS Atap Hotel Sanur', category: 'Klien eksisting non-C&I', dept: 'STA', source: 'Email',
      infoDate: '2026-09-07', proposalDeadline: '2026-10-16T15:00:00+07:00', finalDeadline: '2026-11-09T12:00:00+07:00', estValue: 980000000, torFiles: ['RFP_HSI_Sanur.pdf'], status: 'Klarifikasi', createdBy: 'U-009', createdAt: W('2026-09-07', '09:00'),
      propChecklist: { createdAt: W('2026-10-01', '10:00'), by: 'U-009', items: items('Proposal', '2026-10-14', 'U-009') },
      propReview: [{ result: 'Lengkap', note: '', at: W('2026-10-15', '11:00'), by: 'U-011' }],
      submission: { at: '2026-10-16T11:00:00+07:00', channel: 'Email', proof: 'Email_Pengiriman_Proposal_HSI.pdf', late: false, by: 'U-009', recAt: W('2026-10-16', '11:10') },
      submissionResult: { result: 'Lolos', date: '2026-10-22', note: 'Lolos ke tahap klarifikasi bersama 2 peserta lain.', at: W('2026-10-22', '14:00'), by: 'U-011' },
      proposalVersions: [{ v: 1, kind: 'Proposal awal', file: 'Proposal_HSI_Sanur_v1.pdf', note: '', at: W('2026-10-16', '11:00'), by: 'U-009' }],
      meetings: [{ id: 'MT-0003', date: '2026-10-28', place: 'Ruang rapat Hotel Samudra Indah, Sanur', link: '', participants: [{ name: 'Dimas Prakoso', dept: 'Sales & Tender Administration' }, { name: 'Bayu Adinegoro', dept: 'Engineering & Commercial' }, { name: 'Maya Puspitasari', dept: 'Klien' }], aspects: ['Teknis', 'Komersial'], topics: 'Klien meminta opsi baterai cadangan dan penyesuaian jadwal agar tidak mengganggu operasional hotel.', mom: 'MoM_Klarifikasi_HSI_281026.pdf', recording: 'Rekaman_Klarifikasi_HSI.mp4', notulenSent: '', at: W('2026-10-28', '16:00'), by: 'U-011' }],
      history: [th(W('2026-09-07', '09:00'), 'U-009', 'Mencatat info tender'), th(W('2026-10-16', '11:10'), 'U-009', 'Mencatat pengiriman proposal ke klien', 'Tepat waktu · Email'), th(W('2026-10-22', '14:00'), 'U-011', 'Mencatat hasil submission: Lolos tahap berikutnya'), th(W('2026-10-28', '16:00'), 'U-011', 'Mencatat meeting klarifikasi', '28/10/2026 · Teknis, Komersial')],
    }, regDone('2026-09-08', '2026-09-10', 'U-009', 'U-011', 'Sedang', '2026-09-11', '2026-09-14', '2026-09-15'))),
    tender(Object.assign({
      id: 'TDR-2026-0004', clientCode: 'CL-0014', name: 'PLTS Atap Kompleks Sekolah Tunas Bangsa Bekasi', category: 'Klien baru', dept: 'MS', source: 'Referral',
      infoDate: '2026-08-24', proposalDeadline: '2026-10-02T15:00:00+07:00', finalDeadline: '2026-10-20T13:00:00+07:00', estValue: 1150000000, torFiles: ['TOR_YTB_Bekasi.pdf'], status: 'Negosiasi', createdBy: 'U-010', createdAt: W('2026-08-24', '10:00'),
      propChecklist: { createdAt: W('2026-09-21', '10:00'), by: 'U-010', items: items('Proposal', '2026-09-30', 'U-010') },
      propReview: [{ result: 'Lengkap', note: '', at: W('2026-10-01', '10:00'), by: 'U-012' }],
      submission: { at: '2026-10-02T10:00:00+07:00', channel: 'Email', proof: 'Email_Proposal_YTB.pdf', late: false, by: 'U-010', recAt: W('2026-10-02', '10:15') },
      submissionResult: { result: 'Lolos', date: '2026-10-08', note: '', at: W('2026-10-08', '13:00'), by: 'U-012' },
      meetings: [{ id: 'MT-0002', date: '2026-10-12', place: '', link: 'https://meet.example.co.id/ytb-klarifikasi', participants: [{ name: 'Nadia Kusumawati', dept: 'Marketing Specialist' }, { name: 'Reza Firmansyah', dept: 'Marketing Specialist' }, { name: 'Bayu Adinegoro', dept: 'Engineering & Commercial' }, { name: 'Dra. Ratih Puspita', dept: 'Klien' }], aspects: ['Teknis', 'Administratif', 'Komersial'], topics: 'Klarifikasi kapasitas 260 kWp, garansi inverter 10 tahun, dan termin pembayaran.', mom: 'MoM_Klarifikasi_YTB.pdf', recording: '', notulenSent: '2026-10-13', at: W('2026-10-12', '15:00'), by: 'U-012' }],
      proposalVersions: [
        { v: 1, kind: 'Proposal awal', file: 'Proposal_YTB_v1.pdf', note: '', at: W('2026-10-02', '10:00'), by: 'U-010' },
        { v: 2, kind: 'Revisi administratif & legal', file: 'Proposal_YTB_v2_administratif.pdf', note: 'Penyesuaian legalitas yayasan sebagai pihak pertama.', at: W('2026-10-16', '14:00'), by: 'U-010' },
        { v: 3, kind: 'Revisi teknis & harga final', file: 'Proposal_YTB_v3_final.pdf', note: 'Harga final dari Direksi; BOM revisi Engineering.', at: W('2026-10-19', '10:30'), by: 'U-010' },
      ],
      finalPrice: { value: 1120000000, at: W('2026-10-19', '11:00'), by: 'U-012' },
      revisionReview: { result: 'Lengkap', note: '', at: W('2026-10-19', '15:00'), by: 'U-012' },
      finalSubmission: { at: '2026-10-20T09:30:00+07:00', late: false, note: 'Dikirim via email ke panitia yayasan.', by: 'U-012', recAt: W('2026-10-20', '09:40') },
      negotiations: [{ id: 'NG-0002', date: '2026-10-29', participants: 'Nadia Kusumawati, Reza Firmansyah (ETrama); Ketua & Bendahara Yayasan', summary: 'Klien meminta diskon 4% dan DP 20%. Disepakati diskon 2,5% dengan DP tetap 30%; menunggu konfirmasi tertulis klien.', value: 1092000000, file: 'Notulen_Negosiasi_YTB_291026.pdf', at: W('2026-10-29', '17:00'), by: 'U-012' }],
      history: [th(W('2026-08-24', '10:00'), 'U-010', 'Mencatat info tender', 'Referral dari alumni proyek PLTS sekolah.'), th(W('2026-10-02', '10:15'), 'U-010', 'Mencatat pengiriman proposal ke klien'), th(W('2026-10-08', '13:00'), 'U-012', 'Mencatat hasil submission: Lolos tahap berikutnya'), th(W('2026-10-12', '15:00'), 'U-012', 'Mencatat meeting klarifikasi'), th(W('2026-10-19', '11:00'), 'U-012', 'Mencatat harga final', 'Rp 1.120.000.000'), th(W('2026-10-20', '09:40'), 'U-012', 'Mencatat pengajuan proposal final', 'Tepat waktu'), th(W('2026-10-29', '17:00'), 'U-012', 'Mencatat negosiasi', 'Nilai kesepakatan Rp 1.092.000.000')],
    }, regDone('2026-08-25', '2026-08-27', 'U-010', 'U-012', 'Sedang', '2026-08-28', '2026-08-31', '2026-09-01'))),
    tender(Object.assign({
      id: 'TDR-2026-0002', clientCode: 'CL-0001', name: 'Tender PLTS Atap Gudang Karawang', category: 'Klien eksisting C&I', dept: 'STA', source: 'Email',
      infoDate: '2026-08-03', proposalDeadline: '2026-09-04T15:00:00+07:00', finalDeadline: '2026-10-05T12:00:00+07:00', estValue: 2400000000, torFiles: ['RFP_SEN_Karawang.pdf'], status: 'Menang', createdBy: 'U-009', createdAt: W('2026-08-03', '09:00'),
      propChecklist: { createdAt: W('2026-08-20', '10:00'), by: 'U-009', items: items('Proposal', '2026-09-02', 'U-009') },
      propReview: [{ result: 'Lengkap', note: '', at: W('2026-09-03', '10:00'), by: 'U-011' }],
      submission: { at: '2026-09-04T10:00:00+07:00', channel: 'Portal e-procurement klien', proof: 'Bukti_Upload_SEN.pdf', late: false, by: 'U-009', recAt: W('2026-09-04', '10:10') },
      submissionResult: { result: 'Lolos', date: '2026-09-15', note: '', at: W('2026-09-15', '14:00'), by: 'U-011' },
      meetings: [{ id: 'MT-0001', date: '2026-09-22', place: 'Kantor PT Surya Energi Nusantara, Jakarta', link: '', participants: [{ name: 'Dimas Prakoso', dept: 'Sales & Tender Administration' }, { name: 'Bayu Adinegoro', dept: 'Engineering & Commercial' }, { name: 'Budi Santoso', dept: 'Klien' }], aspects: ['Teknis', 'Komersial', 'Legalitas'], topics: 'Klarifikasi struktur atap gudang dan jaminan pelaksanaan.', mom: 'MoM_Klarifikasi_SEN.pdf', recording: '', notulenSent: '2026-09-23', at: W('2026-09-22', '16:00'), by: 'U-011' }],
      proposalVersions: [{ v: 1, kind: 'Proposal awal', file: 'Proposal_SEN_Karawang_v1.pdf', note: '', at: W('2026-09-04', '10:00'), by: 'U-009' }, { v: 2, kind: 'Revisi teknis & harga final', file: 'Proposal_SEN_Karawang_v2_final.pdf', note: '', at: W('2026-10-02', '15:00'), by: 'U-009' }],
      finalPrice: { value: 2350000000, at: W('2026-10-02', '16:00'), by: 'U-011' },
      revisionReview: { result: 'Lengkap', note: '', at: W('2026-10-02', '17:00'), by: 'U-011' },
      finalSubmission: { at: '2026-10-05T08:30:00+07:00', late: false, note: '', by: 'U-011', recAt: W('2026-10-05', '08:40') },
      negotiations: [{ id: 'NG-0001', date: '2026-10-12', participants: 'Dimas Prakoso (ETrama); Procurement SEN', summary: 'Kesepakatan potongan harga 2,3% dengan masa garansi tetap.', value: 2295000000, file: 'Notulen_Negosiasi_SEN.pdf', at: W('2026-10-12', '16:00'), by: 'U-011' }],
      outcome: { result: 'Menang', date: '2026-10-14', note: 'Pengumuman pemenang via email pengadaan klien.', at: W('2026-10-14', '15:00'), by: 'U-011' },
      spkRequest: { date: '2026-10-15', at: W('2026-10-15', '09:00'), by: 'U-011', spkId: 'SPK-2026-0006' },
      history: [th(W('2026-08-03', '09:00'), 'U-009', 'Mencatat info tender'), th(W('2026-09-04', '10:10'), 'U-009', 'Mencatat pengiriman proposal ke klien'), th(W('2026-10-12', '16:00'), 'U-011', 'Mencatat negosiasi', 'Nilai kesepakatan Rp 2.295.000.000'), th(W('2026-10-14', '15:00'), 'U-011', 'Mencatat hasil tender: Menang'), th(W('2026-10-15', '09:00'), 'U-011', 'Meminta penerbitan SPK/PKS ke klien', 'Draft register SPK-2026-0006 dibuat')],
    }, regDone('2026-08-04', '2026-08-06', 'U-009', 'U-011', 'Tinggi', '2026-08-07', '2026-08-10', '2026-08-11'))),
    tender(Object.assign({
      id: 'TDR-2026-0003', clientCode: 'CL-0002', name: 'Tender O&M PLTS Gudang Sidoarjo', category: 'O&M', dept: 'STA', source: 'Email',
      infoDate: '2026-08-10', proposalDeadline: '2026-09-11T15:00:00+07:00', estValue: 420000000, status: 'Tidak Menang', createdBy: 'U-013', createdAt: W('2026-08-10', '10:00'),
      propChecklist: { createdAt: W('2026-08-28', '10:00'), by: 'U-013', items: items('Proposal', '2026-09-09', 'U-013') },
      propReview: [{ result: 'Lengkap', note: '', at: W('2026-09-10', '10:00'), by: 'U-011' }],
      submission: { at: '2026-09-11T09:00:00+07:00', channel: 'Email', proof: 'Email_Proposal_MLP_OM.pdf', late: false, by: 'U-013', recAt: W('2026-09-11', '09:10') },
      submissionResult: { result: 'Lolos', date: '2026-09-18', note: '', at: W('2026-09-18', '10:00'), by: 'U-011' },
      proposalVersions: [{ v: 1, kind: 'Proposal awal', file: 'Proposal_MLP_OM_v1.pdf', note: '', at: W('2026-09-11', '09:00'), by: 'U-013' }],
      outcome: { result: 'Tidak menang', date: '2026-10-09', note: 'Kalah harga dari kompetitor (selisih ±7%).', at: W('2026-10-09', '15:00'), by: 'U-011' },
      history: [th(W('2026-08-10', '10:00'), 'U-013', 'Mencatat info tender'), th(W('2026-10-09', '15:00'), 'U-011', 'Mencatat hasil tender: Tidak menang', 'Kalah harga dari kompetitor (selisih ±7%).')],
    }, regDone('2026-08-11', '2026-08-13', 'U-013', 'U-011', 'Sedang', '2026-08-14', '2026-08-18', '2026-08-19'))),
    tender({
      id: 'TDR-2026-0006', clientCode: 'CL-0008', name: 'Tender PLTS Atap Gudang Tepung Cibitung', category: 'Klien eksisting C&I', dept: 'STA', source: 'Kunjungan',
      infoDate: '2026-10-15', estValue: 760000000, status: 'Tidak Ikut', createdBy: 'U-009', createdAt: W('2026-10-15', '14:00'),
      regChecklist: { createdAt: W('2026-10-16', '10:00'), by: 'U-009', items: items('Pendaftaran', '2026-10-20', 'U-009') },
      regReview: [{ result: 'Lengkap', note: '', at: W('2026-10-20', '16:00'), by: 'U-011' }],
      priority: { level: 'Rendah', meetingDate: '2026-10-21', note: 'Nilai kecil dan lokasi jauh dari tim proyek aktif.', at: W('2026-10-21', '15:00'), by: 'U-011' },
      decision: { choice: 'Tidak ikut', date: '2026-10-22', note: 'Kapasitas tim proyek penuh hingga Q1 2027.', at: W('2026-10-22', '16:00'), by: 'U-011' },
      history: [th(W('2026-10-15', '14:00'), 'U-009', 'Mencatat info tender'), th(W('2026-10-22', '16:00'), 'U-011', 'Mencatat keputusan Direksi: Tidak ikut', 'Kapasitas tim proyek penuh hingga Q1 2027.')],
    }),
    tender(Object.assign({
      id: 'TDR-2026-0008', clientCode: 'CL-0015', name: 'Proposal PLTS Rooftop Pabrik Tenant Deltamas', category: 'Digital Marketing', dept: 'MS', source: 'Digital marketing',
      infoDate: '2026-09-07', proposalDeadline: '2026-10-05T15:00:00+07:00', estValue: 1600000000, status: 'Tidak Lolos', createdBy: 'U-010', createdAt: W('2026-09-07', '13:00'),
      propChecklist: { createdAt: W('2026-09-24', '10:00'), by: 'U-010', items: items('Proposal', '2026-10-02', 'U-010') },
      propReview: [{ result: 'Lengkap', note: '', at: W('2026-10-02', '15:00'), by: 'U-012' }],
      submission: { at: '2026-10-05T16:10:00+07:00', channel: 'Email', proof: 'Email_Proposal_KIDJ.pdf', late: true, by: 'U-010', recAt: W('2026-10-05', '16:20') },
      submissionResult: { result: 'Tidak lolos', date: '2026-10-19', note: 'Tidak lolos evaluasi administrasi.', at: W('2026-10-19', '11:00'), by: 'U-012' },
      proposalVersions: [{ v: 1, kind: 'Proposal awal', file: 'Proposal_KIDJ_v1.pdf', note: '', at: W('2026-10-05', '16:10'), by: 'U-010' }],
      history: [th(W('2026-09-07', '13:00'), 'U-010', 'Mencatat info tender'), th(W('2026-10-05', '16:20'), 'U-010', 'Mencatat pengiriman proposal ke klien', 'Terlambat 70 menit dari batas klien'), th(W('2026-10-19', '11:00'), 'U-012', 'Mencatat hasil submission: Tidak lolos', 'Tidak lolos evaluasi administrasi.')],
    }, regDone('2026-09-08', '2026-09-10', 'U-010', 'U-012', 'Rendah', '2026-09-11', '2026-09-14', '2026-09-15'))),
    tender(Object.assign({
      id: 'TDR-2026-0001', clientCode: 'CL-0010', name: 'Tender PLTS Atap Gedung Sekolah', category: 'Klien eksisting non-C&I', dept: 'STA', source: 'Referral',
      infoDate: '2026-07-20', proposalDeadline: '2026-08-21T15:00:00+07:00', finalDeadline: '2026-09-25T12:00:00+07:00', estValue: 480000000, status: 'Menang', createdBy: 'U-009', createdAt: W('2026-07-20', '09:00'),
      propChecklist: { createdAt: W('2026-08-10', '10:00'), by: 'U-009', items: items('Proposal', '2026-08-19', 'U-009') },
      propReview: [{ result: 'Lengkap', note: '', at: W('2026-08-20', '10:00'), by: 'U-011' }],
      submission: { at: '2026-08-21T10:00:00+07:00', channel: 'Email', proof: 'Email_Proposal_SGI.pdf', late: false, by: 'U-009', recAt: W('2026-08-21', '10:10') },
      submissionResult: { result: 'Lolos', date: '2026-09-01', note: '', at: W('2026-09-01', '10:00'), by: 'U-011' },
      proposalVersions: [{ v: 1, kind: 'Proposal awal', file: 'Proposal_SGI_v1.pdf', note: '', at: W('2026-08-21', '10:00'), by: 'U-009' }, { v: 2, kind: 'Revisi teknis & harga final', file: 'Proposal_SGI_v2_final.pdf', note: '', at: W('2026-09-24', '10:00'), by: 'U-009' }],
      finalPrice: { value: 460650000, at: W('2026-09-24', '11:00'), by: 'U-011' },
      revisionReview: { result: 'Lengkap', note: '', at: W('2026-09-24', '14:00'), by: 'U-011' },
      finalSubmission: { at: '2026-09-25T08:00:00+07:00', late: false, note: '', by: 'U-011', recAt: W('2026-09-25', '08:10') },
      outcome: { result: 'Menang', date: '2026-09-30', note: '', at: W('2026-09-30', '14:00'), by: 'U-011' },
      spkRequest: { date: '2026-10-01', at: W('2026-10-01', '09:00'), by: 'U-011', spkId: 'SPK-2026-0001' },
      history: [th(W('2026-07-20', '09:00'), 'U-009', 'Mencatat info tender'), th(W('2026-09-30', '14:00'), 'U-011', 'Mencatat hasil tender: Menang'), th(W('2026-10-01', '09:00'), 'U-011', 'Meminta penerbitan SPK/PKS ke klien', 'Draft register SPK-2026-0001 dibuat')],
    }, regDone('2026-07-21', '2026-07-23', 'U-009', 'U-011', 'Sedang', '2026-07-24', '2026-07-27', '2026-07-28'))),
  ];

  /* ---------- SPK / PKS (PRD CRM §3.3 b) ---------- */
  const pt = (point, result, pasal, review, respon) => ({ point, result, pasal: pasal || '', review: review || '', respon: respon || '' });
  const rv = (id, sent, received, points, billingNote) => {
    const r = crmReviewers.find((x) => x.id === id);
    return { reviewerId: id, name: r.name, title: r.title, sentDate: sent, receivedDate: received || '', points: received ? points : [], billingNote: billingNote || '' };
  };
  const okPts = (title, pasal) => crmReviewPoints.find((p) => p.title === title).points.map((p, i) => pt(p, 'Sesuai', `${pasal || 'Pasal'} ${i + 3}`, 'Sesuai proposal acuan dan hasil klarifikasi.'));
  const spk = (o) => Object.assign({ tenderId: '', afterSales: false, proposalRef: '', notes: '', initialReview: null, rounds: [], directorApproval: null, final: null, handover: null, financeOpened: [], soNo: '', soAt: '', history: [] }, o);
  const spks = [
    spk({
      id: 'SPK-2026-0001', docType: 'SPK', docNo: 'SPK/SGI/XI/2026/01', tenderId: 'TDR-2026-0001', clientCode: 'CL-0010', project: 'PLTS Atap Gedung Sekolah', category: 'non-C&I', dept: 'STA', value: 460650000,
      receivedDate: '2026-10-20', status: 'SO Dibuat', createdBy: 'U-009', createdAt: W('2026-10-20', '10:00'), proposalRef: 'Proposal_SGI_v2_final.pdf',
      files: [{ v: 1, name: 'SPK_SGI_01.pdf', note: 'Diterima dari klien via email', at: W('2026-10-20', '10:00'), by: 'U-009' }],
      initialReview: { result: 'Sesuai', note: 'Nilai dan ruang lingkup sesuai proposal final v2.', at: W('2026-10-21', '10:00'), by: 'U-011' },
      rounds: [{ no: 1, version: 1, reviewers: [rv('RV-01', '2026-10-21', '2026-10-23', okPts('Lead Engineering & Commercial')), rv('RV-02', '2026-10-21', '2026-10-22', okPts('Lead Project')), rv('RV-03', '2026-10-21', '2026-10-22', okPts('Lead Finance & Accounting', 'Pasal 7 ayat'), 'DP 30% ditagih setelah SPK ditandatangani; lampirkan salinan SPK final pada invoice. Klien wajib potong PPh 23 dari DPP.')], recapAt: W('2026-10-23', '15:00'), scan: { name: 'Lembar_Review_SGI_ttd.pdf', at: W('2026-10-26', '09:00'), by: 'U-009' }, submittedAt: W('2026-10-26', '09:10') }],
      directorApproval: { date: '2026-10-27', note: 'Disetujui Direktur untuk ditandatangani.', at: W('2026-10-27', '10:00'), by: 'U-011' },
      final: { file: 'SPK_SGI_01_final_ttd.pdf', signedDate: '2026-10-29', at: W('2026-10-29', '15:00'), by: 'U-009' },
      handover: { leads: [{ title: 'Lead Engineering & Commercial', date: '2026-10-30' }, { title: 'Lead Project', date: '2026-10-30' }], at: W('2026-10-30', '09:00'), by: 'U-011' },
      financeOpened: [{ userId: 'U-002', at: W('2026-10-30', '09:20') }, { userId: 'U-004', at: W('2026-10-30', '10:05') }],
      soNo: 'SO/ETR/2026/11/0001', soAt: W('2026-11-02', '08:30'), soBy: 'U-002',
      history: [th(W('2026-10-20', '10:00'), 'U-009', 'Register SPK/PKS', 'Status Review Awal · batas H+2'), th(W('2026-10-21', '10:00'), 'U-011', 'Review awal: Sesuai'), th(W('2026-10-21', '11:00'), 'U-011', 'Mengirim dokumen ke reviewer', '3 reviewer · batas H+3'), th(W('2026-10-23', '15:00'), 'U-009', 'Rekap Lembar Review', 'Semua poin Sesuai'), th(W('2026-10-26', '09:10'), 'U-009', 'Upload Lembar Review bertanda tangan & ajukan ke Direksi'), th(W('2026-10-27', '10:00'), 'U-011', 'Mencatat persetujuan Direksi'), th(W('2026-10-29', '15:00'), 'U-009', 'Upload dokumen final bertanda tangan', 'Status Disahkan · diarsipkan'), th(W('2026-10-30', '09:00'), 'U-011', 'Mencatat serah terima ke Lead terkait'), th(W('2026-11-02', '08:30'), 'U-002', 'Sales Order dibuat di Finance', 'SO/ETR/2026/11/0001')],
    }),
    spk({
      id: 'SPK-2026-0006', docType: 'SPK', docNo: 'SPK/SEN/2026/10/112', tenderId: 'TDR-2026-0002', clientCode: 'CL-0001', project: 'PLTS Atap Gudang Karawang', category: 'C&I', dept: 'STA', value: 2295000000,
      receivedDate: '2026-10-21', status: 'Review Reviewer', createdBy: 'U-009', createdAt: W('2026-10-21', '14:00'), proposalRef: 'Proposal_SEN_Karawang_v2_final.pdf',
      files: [{ v: 1, name: 'SPK_SEN_112.pdf', note: 'Diterima dari klien via email', at: W('2026-10-21', '14:00'), by: 'U-009' }],
      initialReview: { result: 'Sesuai', note: 'Ruang lingkup & nilai sesuai hasil negosiasi 12/10/2026.', at: W('2026-10-22', '14:00'), by: 'U-011' },
      rounds: [{ no: 1, version: 1, reviewers: [
        rv('RV-01', '2026-10-26', ''),
        rv('RV-02', '2026-10-26', '2026-10-28', [pt('Timeline proyek', 'Sesuai', 'Pasal 4', 'Durasi 120 hari kalender realistis.'), pt('Manpower plan', 'Sesuai', 'Lampiran C', ''), pt('Teknis pengerjaan proyek di lapangan', 'Sesuai', 'Pasal 5', 'Akses atap gudang tersedia; izin kerja disiapkan klien.'), pt('Aspek lain terkait pelaksanaan proyek', 'Sesuai', '', '')]),
        rv('RV-03', '2026-10-26', '2026-10-27', [pt('Pembuatan invoice', 'Sesuai', 'Pasal 7 ayat 1', 'Termin 30/60/10 sesuai proposal.'), pt('Proses penagihan', 'Sesuai', 'Pasal 7 ayat 3', ''), pt('Perpajakan', 'Sesuai', 'Pasal 7 ayat 5', ''), pt('Asuransi proyek', 'Sesuai', 'Pasal 11', 'EAR ditanggung ETrama.')], 'Invoice termin 2 wajib melampirkan BA material tiba bertanda tangan PIC gudang. Tagihan dikirim ke procurement@ dan finance@ klien.'),
      ] }],
      history: [th(W('2026-10-15', '09:00'), 'U-011', 'Draft register dibuat dari tender TDR-2026-0002'), th(W('2026-10-21', '14:00'), 'U-009', 'Register SPK/PKS', 'Status Review Awal · batas H+2'), th(W('2026-10-22', '14:00'), 'U-011', 'Review awal: Sesuai'), th(W('2026-10-26', '10:00'), 'U-011', 'Mengirim dokumen ke reviewer', '3 reviewer · batas H+3 (29/10/2026)'), th(W('2026-10-27', '15:00'), 'U-009', 'Input hasil review: Lead Finance & Accounting'), th(W('2026-10-28', '15:00'), 'U-009', 'Input hasil review: Lead Project')],
    }),
    spk({
      id: 'SPK-2026-0007', docType: 'PKS', docNo: 'PKS/ALM/2026/044', clientCode: 'CL-0005', project: 'O&M PLTS Atap Pabrik Pakan Lampung', category: 'O&M', dept: 'STA', value: 186000000, afterSales: true,
      receivedDate: '2026-10-26', status: 'Review Awal', createdBy: 'U-013', createdAt: W('2026-10-26', '11:10'), proposalRef: 'Proposal_OM_ALM_Lampung.pdf', notes: 'Perpanjangan kontrak O&M tahun ke-2.',
      files: [{ v: 1, name: 'PKS_ALM_044.pdf', note: 'Diterima dari klien via email', at: W('2026-10-26', '11:10'), by: 'U-013' }],
      history: [th(W('2026-10-26', '11:10'), 'U-013', 'Register SPK/PKS', 'Status Review Awal · batas H+7')],
    }),
    spk({
      id: 'SPK-2026-0008', docType: 'Kontrak Kerja', docNo: 'KTR/KPS/2026/009', clientCode: 'CL-0016', project: 'PLTS Atap Klinik Pratama Cibubur', category: 'non-C&I', dept: 'MS', value: 312500000,
      receivedDate: '2026-10-19', status: 'Konfirmasi ke Klien', createdBy: 'U-010', createdAt: W('2026-10-19', '15:00'), proposalRef: 'Proposal_KPS_Cibubur.pdf',
      files: [{ v: 1, name: 'Kontrak_KPS_009.pdf', note: 'Diterima dari klien via WhatsApp', at: W('2026-10-19', '15:00'), by: 'U-010' }],
      initialReview: { result: 'Ada catatan', note: 'Nilai pekerjaan mounting berbeda dari proposal acuan (selisih Rp 6.500.000); diteruskan ke reviewer.', at: W('2026-10-21', '09:00'), by: 'U-012' },
      rounds: [{ no: 1, version: 1, reviewers: [
        rv('RV-01', '2026-10-21', '2026-10-26', [pt('Teknis proyek sesuai spesifikasi yang disepakati (design, metode, kesesuaian hasil site survey)', 'Sesuai', 'Pasal 3', ''), pt('Bill of Material (harga)', 'Sesuai', 'Lampiran A', 'Selisih mounting sudah sesuai revisi BOM.'), pt('Timeline proyek', 'Tidak sesuai', 'Pasal 6 ayat 2', 'Durasi 30 hari kalender tidak realistis; usulan 45 hari kalender termasuk pengadaan inverter.')]),
        rv('RV-02', '2026-10-21', '2026-10-23', okPts('Lead Project')),
        rv('RV-03', '2026-10-21', '2026-10-22', [pt('Pembuatan invoice', 'Tidak sesuai', 'Pasal 8 ayat 1', 'Pelunasan 100% setelah BAST berisiko arus kas; usulan DP 30%, 60% material tiba, 10% BAST.'), pt('Proses penagihan', 'Sesuai', 'Pasal 8 ayat 2', ''), pt('Perpajakan', 'Sesuai', 'Pasal 8 ayat 4', ''), pt('Asuransi proyek', 'Sesuai', 'Pasal 12', '')], 'Bila klien menyetujui DP 30%, invoice DP diterbitkan setelah kontrak ditandatangani. Faktur pajak atas nama yayasan pengelola klinik.'),
      ], recapAt: W('2026-10-29', '10:00'), scan: { name: 'Lembar_Review_KPS_ttd.pdf', at: W('2026-10-29', '14:00'), by: 'U-010' } }],
      history: [th(W('2026-10-19', '15:00'), 'U-010', 'Register SPK/PKS', 'Status Review Awal · batas H+7'), th(W('2026-10-21', '09:00'), 'U-012', 'Review awal: Ada catatan', 'Nilai pekerjaan mounting berbeda dari proposal acuan.'), th(W('2026-10-21', '10:00'), 'U-012', 'Mengirim dokumen ke reviewer', '3 reviewer'), th(W('2026-10-29', '10:00'), 'U-010', 'Rekap Lembar Review', '2 poin Tidak sesuai · status Konfirmasi ke Klien (batas H+1)'), th(W('2026-10-29', '14:00'), 'U-010', 'Upload scan Lembar Review bertanda tangan')],
    }),
    spk({
      id: 'SPK-2026-0005', docType: 'SPK', docNo: 'SPK/HSI/2026/10/044', clientCode: 'CL-0004', project: 'PLTS Atap Hotel Kuta', category: 'non-C&I', dept: 'STA', value: 735150000,
      receivedDate: '2026-10-12', status: 'Menunggu Persetujuan Direksi', createdBy: 'U-009', createdAt: W('2026-10-12', '13:00'), proposalRef: 'Proposal_HSI_Kuta.pdf',
      files: [{ v: 1, name: 'SPK_HSI_044.pdf', note: 'Diterima dari klien via email', at: W('2026-10-12', '13:00'), by: 'U-009' }, { v: 2, name: 'SPK_HSI_044_rev1.pdf', note: 'Revisi klien: durasi pekerjaan 45 hari kalender.', at: W('2026-10-22', '10:00'), by: 'U-009' }],
      initialReview: { result: 'Sesuai', note: '', at: W('2026-10-13', '15:00'), by: 'U-011' },
      rounds: [
        { no: 1, version: 1, reviewers: [rv('RV-01', '2026-10-14', '2026-10-16', okPts('Lead Engineering & Commercial')), rv('RV-02', '2026-10-14', '2026-10-16', [pt('Timeline proyek', 'Tidak sesuai', 'Pasal 5 ayat 1', 'Durasi 30 hari kalender tidak cukup untuk pekerjaan di atap hotel beroperasi.', 'Klien setuju durasi 45 hari kalender (SPK revisi v2).'), pt('Manpower plan', 'Sesuai', 'Lampiran C', ''), pt('Teknis pengerjaan proyek di lapangan', 'Sesuai', 'Pasal 6', ''), pt('Aspek lain terkait pelaksanaan proyek', 'Sesuai', '', '')]), rv('RV-03', '2026-10-14', '2026-10-15', okPts('Lead Finance & Accounting', 'Pasal 8 ayat'), 'Pembayaran via transfer ke rekening Mandiri; invoice dikirim ke accounting@ klien.')], recapAt: W('2026-10-19', '10:00'), scan: { name: 'Lembar_Review_HSI_r1_ttd.pdf', at: W('2026-10-19', '15:00'), by: 'U-009' }, clientConfirm: { date: '2026-10-20', channel: 'Email', result: 'Klien menerima review', note: 'Klien menerbitkan SPK revisi.', at: W('2026-10-20', '10:00'), by: 'U-011' } },
        { no: 2, version: 2, reviewers: [rv('RV-01', '2026-10-22', '2026-10-26', okPts('Lead Engineering & Commercial')), rv('RV-02', '2026-10-22', '2026-10-26', okPts('Lead Project')), rv('RV-03', '2026-10-22', '2026-10-23', okPts('Lead Finance & Accounting', 'Pasal 8 ayat'), 'Pembayaran via transfer ke rekening Mandiri; invoice dikirim ke accounting@ klien.')], recapAt: W('2026-10-27', '10:00'), scan: { name: 'Lembar_Review_HSI_r2_ttd.pdf', at: W('2026-10-28', '09:30'), by: 'U-009' }, submittedAt: W('2026-10-28', '10:00') },
      ],
      history: [th(W('2026-10-12', '13:00'), 'U-009', 'Register SPK/PKS'), th(W('2026-10-19', '10:00'), 'U-009', 'Rekap Lembar Review', '1 poin Tidak sesuai'), th(W('2026-10-20', '10:00'), 'U-011', 'Mencatat konfirmasi ke klien: Klien menerima review'), th(W('2026-10-22', '10:00'), 'U-009', 'Upload SPK/PKS revisi (versi 2)', 'Review diulang dari pengiriman ke reviewer'), th(W('2026-10-27', '10:00'), 'U-009', 'Rekap Lembar Review putaran 2', 'Semua poin Sesuai'), th(W('2026-10-28', '10:00'), 'U-009', 'Upload Lembar Review bertanda tangan & ajukan ke Direksi')],
    }),
    spk({
      id: 'SPK-2026-0004', docType: 'PKS', docNo: 'PKS/UCB/2026/017', clientCode: 'CL-0006', project: 'PLTS Atap Perpustakaan Pusat', category: 'non-C&I', dept: 'STA', value: 1480000000,
      receivedDate: '2026-10-05', status: 'Menunggu Tanda Tangan', createdBy: 'U-013', createdAt: W('2026-10-05', '10:00'),
      files: [{ v: 1, name: 'PKS_UCB_017.pdf', note: 'Diterima dari klien (hard copy, di-scan)', at: W('2026-10-05', '10:00'), by: 'U-013' }],
      initialReview: { result: 'Sesuai', note: '', at: W('2026-10-12', '10:00'), by: 'U-011' },
      rounds: [{ no: 1, version: 1, reviewers: [rv('RV-01', '2026-10-13', '2026-10-15', okPts('Lead Engineering & Commercial')), rv('RV-02', '2026-10-13', '2026-10-16', okPts('Lead Project')), rv('RV-03', '2026-10-13', '2026-10-14', okPts('Lead Finance & Accounting', 'Pasal 9 ayat'), 'Termin mengikuti PKS: DP 20%, progres 50%, BAST 25%, retensi 5% (6 bulan).')], recapAt: W('2026-10-19', '10:00'), scan: { name: 'Lembar_Review_UCB_ttd.pdf', at: W('2026-10-21', '10:00'), by: 'U-013' }, submittedAt: W('2026-10-21', '10:05') }],
      directorApproval: { date: '2026-10-27', note: 'Direktur menyetujui penandatanganan; dokumen dikirim ke rektorat untuk TTD klien.', at: W('2026-10-27', '15:00'), by: 'U-011' },
      history: [th(W('2026-10-05', '10:00'), 'U-013', 'Register SPK/PKS'), th(W('2026-10-19', '10:00'), 'U-013', 'Rekap Lembar Review', 'Semua poin Sesuai'), th(W('2026-10-21', '10:05'), 'U-013', 'Upload Lembar Review bertanda tangan & ajukan ke Direksi'), th(W('2026-10-27', '15:00'), 'U-011', 'Mencatat persetujuan Direksi')],
    }),
    spk({
      id: 'SPK-2026-0003', docType: 'SPK', docNo: 'SPK/GDP/2026/10/09', clientCode: 'CL-0009', project: 'PLTS Atap Cold Storage Marunda Tahap 2', category: 'C&I', dept: 'STA', value: 642800000,
      receivedDate: '2026-10-13', status: 'Disahkan', createdBy: 'U-009', createdAt: W('2026-10-13', '09:30'), proposalRef: 'Proposal_GDP_Marunda_T2.pdf',
      files: [{ v: 1, name: 'SPK_GDP_09.pdf', note: 'Diterima dari klien via email', at: W('2026-10-13', '09:30'), by: 'U-009' }],
      initialReview: { result: 'Sesuai', note: '', at: W('2026-10-14', '11:00'), by: 'U-011' },
      rounds: [{ no: 1, version: 1, reviewers: [rv('RV-01', '2026-10-15', '2026-10-19', okPts('Lead Engineering & Commercial')), rv('RV-02', '2026-10-15', '2026-10-19', okPts('Lead Project')), rv('RV-03', '2026-10-15', '2026-10-16', okPts('Lead Finance & Accounting', 'Pasal 6 ayat'), 'Termin DP 30% / material tiba 60% / BAST 10%. Jatuh tempo 45 hari sesuai kebijakan klien. Invoice ke ap@gudangdingin.example.')], recapAt: W('2026-10-20', '10:00'), scan: { name: 'Lembar_Review_GDP_ttd.pdf', at: W('2026-10-21', '10:00'), by: 'U-009' }, submittedAt: W('2026-10-21', '10:10') }],
      directorApproval: { date: '2026-10-23', note: '', at: W('2026-10-23', '14:00'), by: 'U-011' },
      final: { file: 'SPK_GDP_09_final_ttd.pdf', signedDate: '2026-10-29', at: W('2026-10-29', '16:20'), by: 'U-009' },
      handover: { leads: [{ title: 'Lead Engineering & Commercial', date: '2026-10-30' }, { title: 'Lead Project', date: '2026-10-30' }], at: W('2026-10-30', '10:00'), by: 'U-011' },
      financeOpened: [{ userId: 'U-004', at: W('2026-10-30', '13:05') }],
      history: [th(W('2026-10-13', '09:30'), 'U-009', 'Register SPK/PKS'), th(W('2026-10-20', '10:00'), 'U-009', 'Rekap Lembar Review', 'Semua poin Sesuai'), th(W('2026-10-23', '14:00'), 'U-011', 'Mencatat persetujuan Direksi'), th(W('2026-10-29', '16:20'), 'U-009', 'Upload dokumen final bertanda tangan', 'Status Disahkan · notifikasi ke Finance'), th(W('2026-10-30', '10:00'), 'U-011', 'Mencatat serah terima ke Lead terkait')],
    }),
    spk({
      id: 'SPK-2026-0009', docType: 'Kontrak Kerja', docNo: 'KTR/MLP/2026/045', clientCode: 'CL-0002', project: 'O&M PLTS Atap Gudang Surabaya (2 tahun)', category: 'O&M', dept: 'STA', value: 228000000, afterSales: true,
      receivedDate: '2026-10-14', status: 'Disahkan', createdBy: 'U-013', createdAt: W('2026-10-14', '10:00'),
      files: [{ v: 1, name: 'Kontrak_MLP_OM_045.pdf', note: 'Diterima dari klien via email', at: W('2026-10-14', '10:00'), by: 'U-013' }],
      initialReview: { result: 'Sesuai', note: '', at: W('2026-10-19', '10:00'), by: 'U-011' },
      rounds: [{ no: 1, version: 1, reviewers: [rv('RV-04', '2026-10-19', '2026-10-21', okPts('Lead After Sales & Residential')), rv('RV-03', '2026-10-19', '2026-10-20', okPts('Lead Finance & Accounting', 'Pasal 5 ayat'), 'Tagihan O&M per kuartal di muka (8 termin). Invoice dilampiri laporan kunjungan pemeliharaan.')], recapAt: W('2026-10-22', '10:00'), scan: { name: 'Lembar_Review_MLP_OM_ttd.pdf', at: W('2026-10-23', '10:00'), by: 'U-013' }, submittedAt: W('2026-10-23', '10:05') }],
      directorApproval: { date: '2026-10-27', note: '', at: W('2026-10-27', '11:00'), by: 'U-011' },
      final: { file: 'Kontrak_MLP_OM_045_final_ttd.pdf', signedDate: '2026-10-30', at: W('2026-10-30', '16:05'), by: 'U-013' },
      history: [th(W('2026-10-14', '10:00'), 'U-013', 'Register SPK/PKS'), th(W('2026-10-22', '10:00'), 'U-013', 'Rekap Lembar Review', 'Semua poin Sesuai'), th(W('2026-10-27', '11:00'), 'U-011', 'Mencatat persetujuan Direksi'), th(W('2026-10-30', '16:05'), 'U-013', 'Upload dokumen final bertanda tangan', 'Status Disahkan · notifikasi ke Finance')],
    }),
    spk({
      id: 'SPK-2026-0002', docType: 'SPK', docNo: 'SPK/KIDJ/2026/09/003', clientCode: 'CL-0015', project: 'PLTS Atap Kantor Pengelola Deltamas', category: 'non-C&I', dept: 'MS', value: 498000000,
      receivedDate: '2026-09-28', status: 'Dibatalkan', createdBy: 'U-010', createdAt: W('2026-09-28', '10:00'),
      files: [{ v: 1, name: 'SPK_KIDJ_003.pdf', note: 'Diterima dari klien via email', at: W('2026-09-28', '10:00'), by: 'U-010' }],
      initialReview: { result: 'Sesuai', note: '', at: W('2026-09-29', '10:00'), by: 'U-012' },
      rounds: [{ no: 1, version: 1, reviewers: [rv('RV-01', '2026-09-29', '2026-10-01', okPts('Lead Engineering & Commercial')), rv('RV-02', '2026-09-29', '2026-10-01', okPts('Lead Project')), rv('RV-03', '2026-09-29', '2026-09-30', okPts('Lead Finance & Accounting', 'Pasal 7 ayat')), rv('RV-05', '2026-09-29', '2026-10-02', [pt('Ketentuan SPK/PKS yang menyangkut ruang lingkup departemen', 'Tidak sesuai', 'Pasal 14 ayat 2', 'Denda keterlambatan 1‰ per hari tanpa batas maksimal; usulan maksimal 5% dari nilai kontrak.', 'Klien tidak bersedia membatasi denda.')])], recapAt: W('2026-10-05', '10:00'), scan: { name: 'Lembar_Review_KIDJ_ttd.pdf', at: W('2026-10-05', '14:00'), by: 'U-010' }, clientConfirm: { date: '2026-10-06', channel: 'Meeting', result: 'Klien menolak', note: 'Klien mempertahankan klausul denda.', at: W('2026-10-06', '15:00'), by: 'U-012' }, renego: { date: '2026-10-09', participants: 'Nadia Kusumawati (ETrama); Legal & Procurement klien', result: 'Klien tetap menolak', note: 'Klien tidak bersedia membatasi denda keterlambatan.', file: 'Notulen_Negosiasi_Ulang_KIDJ.pdf', at: W('2026-10-09', '16:00'), by: 'U-012' }, decision: { choice: 'Batal', reason: 'Risiko denda keterlambatan tanpa batas maksimal tidak dapat diterima Direksi.', at: W('2026-10-13', '10:00'), by: 'U-012' } }],
      history: [th(W('2026-09-28', '10:00'), 'U-010', 'Register SPK/PKS'), th(W('2026-10-05', '10:00'), 'U-010', 'Rekap Lembar Review', '1 poin Tidak sesuai'), th(W('2026-10-06', '15:00'), 'U-012', 'Mencatat konfirmasi ke klien: Klien menolak'), th(W('2026-10-09', '16:00'), 'U-012', 'Mencatat negosiasi ulang: Klien tetap menolak'), th(W('2026-10-13', '10:00'), 'U-012', 'Keputusan internal dengan Direksi: Batal', 'Risiko denda keterlambatan tanpa batas maksimal tidak dapat diterima Direksi.')],
    }),
  ];

  return {
    today, roles, financeRoleOrder, crmRoleOrder, levels, permissions, permissionLabels, rolesList, menuLabels, MENU_KEYS, ACTIONS,
    users, clients, vendors, stafBD, salesOrders, invoices, bast, purchaseOrders, vendorInvoices, vendorPayments,
    logs, notifications, settings,
    crmReviewers, crmReviewPoints, crmChecklistTemplates, tenders, spks,
  };
})();
