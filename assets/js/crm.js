/*
 * ETrama — lapisan domain CRM Module 1.0 (PRD ETRAMA CRM 1.0 & Super Admin 1.1).
 *   Konstanta, SLA (hari kerja + batas klien), izin Staf / Lead / Super Admin per departemen,
 *   langkah tertunda (dipakai detail, dashboard, report), aksi tender & SPK/PKS, pengingat otomatis,
 *   serta serah terima ke Finance (Kotak Masuk SPK/PKS → Sales Order).
 * Tidak ada alur approval di dalam sistem (PRD §3.4 e): keputusan di luar sistem hanya DICATAT.
 * Membutuhkan: mock-data.js, ui.js, domain.js (DB, Cal, View). layout.js opsional (user aktif).
 */
(function () {
  const { esc, formatRupiah: rp, formatDate, formatDateTime } = UI;

  /* =====================================================================
   * Konstanta (PRD §3.3)
   * ===================================================================== */
  const DEPTS = { STA: 'Sales & Tender Administration', MS: 'Marketing Specialist' };
  const DEPT_SHORT = { STA: 'Sales & Tender', MS: 'Marketing Specialist' };
  const CLIENT_CATEGORIES = ['Klien eksisting C&I', 'Klien eksisting non-C&I', 'Klien baru', 'O&M', 'RUPTL', 'Residensial', 'Digital Marketing'];
  const PROJECT_CATEGORIES = ['C&I', 'non-C&I', 'O&M', 'RUPTL', 'Residensial', 'Digital Marketing'];
  const SOURCES = ['Email', 'WhatsApp atau media lain', 'Kunjungan', 'Pameran dan expo', 'Referral', 'Digital marketing'];
  const DOC_GROUPS = ['Administratif', 'Legal', 'Teknis', 'Komersial', 'Lainnya'];
  const CHANNELS = ['Email', 'WhatsApp', 'Portal e-procurement klien', 'Kurir / hard copy', 'Meeting', 'Telepon'];
  const ASPECTS = ['Teknis', 'Administratif', 'Komersial', 'Legalitas', 'Lainnya'];
  const DOC_TYPES = ['SPK', 'PKS', 'Kontrak Kerja'];
  const REVIEWER_TITLES = ['Lead Engineering & Commercial', 'Lead Project', 'Lead Finance & Accounting', 'Lead After Sales & Residential', 'Lead departemen lain'];
  // Alur tender mengikuti voice note klien 04/12/2026: info → detail + jadwal → skor prioritas → rapat Direksi → proposal → verifikasi → negosiasi → hasil.
  const TENDER_STATUS = ['Input Detail', 'Menunggu Keputusan', 'Ikut Tender', 'Penyusunan Proposal', 'Proposal Terkirim', 'Verifikasi', 'Negosiasi', 'Menang', 'Tidak Ikut', 'Tidak Lolos', 'Tidak Menang'];
  const TENDER_CLOSED = ['Menang', 'Tidak Ikut', 'Tidak Lolos', 'Tidak Menang'];
  /*
   * R3 — Penilaian prioritas tender (skor otomatis dari detail tender).
   * ASUMSI: kriteria, bobot, dan ambang di bawah adalah CONTOH untuk prototipe; menunggu konfirmasi klien.
   * Kriteria `auto` terisi dari data tender (nilai estimasi & kategori klien); sisanya dipilih Staf.
   */
  const PRIORITY_CRITERIA = [
    { key: 'nilai', label: 'Nilai proyek (estimasi)', weight: 30, auto: true, options: [['Rp 2 M ke atas', 100], ['Rp 1 M – < Rp 2 M', 70], ['Di bawah Rp 1 M / belum diketahui', 40]] },
    { key: 'kategori', label: 'Kategori klien', weight: 20, auto: true, options: [['Klien eksisting C&I', 100], ['Klien eksisting non-C&I / RUPTL', 80], ['O&M', 60], ['Klien baru', 50], ['Residensial / Digital Marketing', 40]] },
    { key: 'peluang', label: 'Peluang menang', weight: 25, options: [['Tinggi — spesifikasi sesuai, pesaing sedikit', 100], ['Sedang', 60], ['Rendah — banyak pesaing / spesifikasi kurang cocok', 30]] },
    { key: 'kesiapan', label: 'Kesiapan tim & dokumen', weight: 15, options: [['Siap', 100], ['Perlu persiapan', 60], ['Belum siap', 20]] },
    { key: 'lokasi', label: 'Lokasi proyek', weight: 10, options: [['Dalam area operasional', 100], ['Luar area, masih Jawa–Bali', 60], ['Luar Jawa–Bali', 30]] },
  ];
  const PRIORITY_LEVELS = [['Tinggi', 75], ['Sedang', 50], ['Rendah', 0]];
  /** Jawaban otomatis dari data tender (indeks opsi). */
  function priorityAuto(t) {
    const v = Number(t.estValue) || 0;
    const nilai = v >= 2e9 ? 0 : v >= 1e9 ? 1 : 2;
    const c = t.category || '';
    const kategori = c === 'Klien eksisting C&I' ? 0 : c === 'Klien eksisting non-C&I' || c === 'RUPTL' ? 1 : c === 'O&M' ? 2 : c === 'Klien baru' ? 3 : 4;
    return { nilai, kategori };
  }
  /** answers: { key: indeksOpsi } → { score, level, rows } */
  function priorityScore(answers) {
    const rows = PRIORITY_CRITERIA.map((c) => { const i = answers[c.key]; const o = i == null || i === '' ? null : c.options[Number(i)]; return { c, opt: o, pts: o ? Math.round((o[1] * c.weight) / 100) : 0 }; });
    const score = rows.reduce((a, r) => a + r.pts, 0);
    const complete = rows.every((r) => r.opt);
    const level = (PRIORITY_LEVELS.find(([, min]) => score >= min) || ['Rendah'])[0];
    return { score, level, rows, complete };
  }
  // Alur SPK/PKS (voice note R10): review reviewer → Lembar Review → semua poin sesuai → klien kirim SPK terbaru → Disahkan → Finance.
  const SPK_STATUS = ['Review Reviewer', 'Konfirmasi ke Klien', 'Negosiasi', 'Menunggu SPK Final', 'Disahkan', 'SO Dibuat', 'Dibatalkan'];
  const SPK_LOCKED = ['Disahkan', 'SO Dibuat', 'Dibatalkan'];

  /* =====================================================================
   * Waktu & SLA
   * ===================================================================== */
  const nowIso = () => Cal.nowIso();
  const toMs = (v) => new Date(v).getTime();
  const isDateTime = (v) => /T\d{2}:\d{2}/.test(String(v || ''));
  const minDate = (a, b) => (!a ? b : !b ? a : (Cal.dateOf(a) <= Cal.dateOf(b) ? a : b));
  function subWorkdays(s, n) {
    let d = Cal.dateOf(s); let left = n;
    while (left > 0) { d = Cal.addDays(d, -1); if (Cal.isWorkday(d)) left--; }
    return d;
  }
  const slaCfg = (key) => (DB.settings().crmSla || MOCK.settings.crmSla).find((x) => x.key === key) || { days: 0, dir: '+' };
  /** Batas SLA dari titik awal (dir '+') atau dari batas klien (dir '-'). Satuan 'jam' → ISO datetime. */
  function deadline(key, base) {
    if (!base) return '';
    const c = slaCfg(key);
    if (c.unit === 'jam') {
      const t = toMs(isDateTime(base) ? base : `${base}T23:59:00+07:00`) - c.days * 3600000;
      return new Date(t).toISOString().replace(/\.\d{3}Z$/, 'Z');
    }
    return c.dir === '-' ? subWorkdays(base, c.days) : Cal.addWorkdays(base, c.days);
  }
  /**
   * Status SLA sebuah langkah. doneAt kosong = masih berjalan.
   * → { deadline, remaining (hari kerja), hours (bila batas berjam), overdue, near, done, late, tone }
   */
  function slaState(dl, doneAt) {
    if (!dl) return { deadline: '', done: !!doneAt, none: true };
    const timed = isDateTime(dl);
    if (doneAt) {
      const late = timed ? toMs(doneAt) > toMs(dl) : Cal.dateOf(doneAt) > Cal.dateOf(dl);
      const lateBy = timed ? Math.round((toMs(doneAt) - toMs(dl)) / 60000) : Cal.workdaysBetween(dl, doneAt);
      return { deadline: dl, done: true, late, lateBy, tone: late ? 'red' : 'green' };
    }
    if (timed) {
      const diff = toMs(dl) - toMs(nowIso());
      const sameDay = Cal.dateOf(dl) === MOCK.today;
      const remaining = Cal.workdaysBetween(MOCK.today, Cal.dateOf(dl));
      const overdue = diff < 0;
      return { deadline: dl, timed: true, hours: Math.round(diff / 3600000), minutes: Math.round(diff / 60000), remaining, overdue, near: !overdue && (sameDay || remaining <= 1), tone: overdue ? 'red' : (sameDay || remaining <= 1) ? 'yellow' : 'green' };
    }
    const remaining = Cal.workdaysBetween(MOCK.today, dl);
    return { deadline: dl, remaining, overdue: remaining < 0, near: remaining >= 0 && remaining <= 1, tone: remaining < 0 ? 'red' : remaining <= 1 ? 'yellow' : 'green' };
  }
  const TONE = { green: 'bg-[#E0FAEC] text-[#178C4E]', yellow: 'bg-[#FFF3D6] text-[#9A6400]', red: 'bg-[#FFEBEC] text-[#D02533]', gray: 'bg-slate-100 text-slate-600' };
  const pill = (tone, ic, text) => `<span class="pill inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium num ${TONE[tone]}">${UI.icon(ic, 'w-3 h-3')}${text}</span>`;
  /** Chip SLA: sisa / batas hari ini / lewat; untuk langkah selesai: tepat waktu / terlambat. */
  function slaChip(st, opts) {
    const o = opts || {};
    if (!st || st.none) return o.empty != null ? o.empty : '<span class="text-xs text-slate-400">Tanpa batas</span>';
    if (st.done) return st.late ? pill('red', 'alert', st.timed || isDateTime(st.deadline) ? `Terlambat ${fmtMinutes(st.lateBy)}` : `Terlambat ${Math.max(1, st.lateBy)} hari kerja`) : pill('green', 'check', 'Tepat waktu');
    if (st.timed) {
      if (st.overdue) return pill('red', 'alert', `Lewat ${fmtMinutes(-st.minutes)}`);
      if (Cal.dateOf(st.deadline) === MOCK.today) return pill('yellow', 'clock', `Sisa ${fmtMinutes(st.minutes)}`);
    }
    return UI.slaBadge(st.remaining);
  }
  function fmtMinutes(m) { const a = Math.abs(m); return a >= 1440 ? `${Math.round(a / 1440)} hari` : a >= 60 ? `${Math.floor(a / 60)} jam${a % 60 ? ` ${a % 60} menit` : ''}` : `${a} menit`; }
  const fmtDeadline = (dl) => (!dl ? '—' : isDateTime(dl) ? formatDateTime(dl) : formatDate(dl));

  /* =====================================================================
   * User, departemen, izin (PRD §3.4)
   * ===================================================================== */
  const curUser = () => (window.Layout && Layout.user && Layout.user()) || (window.Auth && Auth.sessionUser()) || null;
  function levelOf(u) {
    if (!u) return null;
    if (u.role === 'super_admin') return 'super';
    const r = MOCK.roles[u.role];
    return r && r.crmLevel ? r.crmLevel : null;
  }
  const deptOf = (u) => (u ? u.dept || (MOCK.roles[u.role] || {}).dept || '' : '');
  const leadRole = (dept) => (dept === 'MS' ? 'crm_lead_mkt' : 'crm_lead_sta');
  const stafRole = (dept) => (dept === 'MS' ? 'crm_staf_mkt' : 'crm_admin_tender');
  /*
   * Cakupan lihat per departemen — feedback klien 04/12/2026 (crm/REVISI-CRM-2026-12-04.md, R1), mengubah PRD §3.4 d:
   * Sales (klien eksisting) melihat data Sales & Marketing; Marketing (klien baru) hanya datanya sendiri.
   * ASUMSI: berlaku untuk level Staf; Lead & Super Admin tetap melihat semua departemen (menunggu konfirmasi klien, pertanyaan no. 5).
   * Melihat ≠ mengubah: aksi tetap milik departemen pemilik data (lihat can()).
   */
  const STAF_VIEW_SCOPE = { STA: ['STA', 'MS'], MS: ['MS'] };
  /** Daftar departemen yang datanya boleh dilihat user. */
  function viewDepts(u) {
    const user = u || curUser();
    const lv = levelOf(user);
    if (lv === 'super' || lv === 'lead') return Object.keys(DEPTS);
    if (lv === 'staf') return STAF_VIEW_SCOPE[deptOf(user)] || [deptOf(user)];
    return [];
  }
  /** true bila user melihat lebih dari satu departemen (filter Departemen ditampilkan). */
  const multiDept = (u) => viewDepts(u).length > 1;
  function canView(rec, u) { return !!rec && viewDepts(u).includes(rec.dept); }
  const visible = (list, u) => list.filter((r) => canView(r, u));
  const tenderLocked = (t) => TENDER_CLOSED.includes(t.status) && !(t.status === 'Menang' && !t.spkRequest);
  const spkLocked = (s) => SPK_LOCKED.includes(s.status);
  /**
   * Cek izin aksi. kind: 'staf' (input/upload — Staf, Lead, Super Admin) | 'lead' (catat keputusan — Lead, Super Admin).
   * Mengembalikan '' bila boleh, atau alasan (untuk tooltip tombol disabled).
   * ASUMSI: Lead mencatat untuk departemennya sendiri; departemen lain mode lihat (PRD: Lead "melihat dokumen semua departemen").
   */
  function can(kind, rec, u, opts) {
    const user = u || curUser();
    const lv = levelOf(user);
    const o = opts || {};
    if (!lv) return 'Hanya user CRM yang dapat melakukan aksi ini.';
    if (rec && !o.ignoreLock && (rec.docNo !== undefined ? spkLocked(rec) : tenderLocked(rec))) return 'Dokumen sudah final dan hanya dapat dilihat.';
    if (lv === 'super') return '';
    if (rec && rec.dept !== deptOf(user)) return `Milik departemen ${DEPTS[rec.dept]}. Dicatat oleh tim departemen tersebut.`;
    if (kind === 'lead' && lv !== 'lead') return 'Dicatat oleh Lead. Staf hanya dapat melihat.';
    return '';
  }

  /* =====================================================================
   * Akses data
   * ===================================================================== */
  const tender = (id) => DB.find('tenders', (t) => t.id === id);
  const spk = (id) => DB.find('spks', (s) => s.id === id);
  const clientName = (code) => { const c = DB.client(code); return c ? c.name : code; };
  const reviewer = (id) => DB.find('crmReviewers', (r) => r.id === id);
  const userName = (id) => (id ? DB.user(id).name : '—');
  const nextId = (coll, pattern) => DB.nextNo(pattern, DB.all(coll).map((x) => x.id), MOCK.today);
  const seq = (prefix, arrs) => {
    const nums = arrs.flat().map((x) => parseInt(String(x.id || '').replace(prefix, ''), 10) || 0);
    return prefix + String(Math.max(0, ...nums) + 1).padStart(4, '0');
  };

  /* =====================================================================
   * Tender — turunan
   * ===================================================================== */
  const last = (arr) => (arr && arr.length ? arr[arr.length - 1] : null);
  /** Batas dokumen proposal: administratif/legal/teknis H-1, komersial 3 jam sebelum batas pengiriman. */
  function propItemDue(t, it) {
    if (!t.proposalDeadline) return '';
    return it.group === 'Komersial' ? deadline('p_komersial', t.proposalDeadline) : deadline('p_serah', t.proposalDeadline);
  }
  function checklistSummary(t, stage) {
    const cl = t.propChecklist; // R4: checklist pendaftaran dihapus — checklist hanya untuk dokumen proposal (TOR/RFP)
    if (!cl) return null;
    const its = cl.items;
    const dueOf = (it) => propItemDue(t, it);
    const overdue = its.filter((it) => it.status !== 'Diterima' && slaState(dueOf(it)).overdue);
    const req = its.filter((it) => it.required);
    const lastRec = its.filter((it) => it.receivedDate).map((it) => it.receivedDate).sort().pop() || '';
    return {
      total: its.length, received: its.filter((it) => it.status === 'Diterima').length, required: req.length,
      requiredReceived: req.filter((it) => it.status === 'Diterima').length, complete: req.every((it) => it.status === 'Diterima'),
      overdue: overdue.length, lastReceived: lastRec, dueOf,
    };
  }
  const propReviewOk = (t) => { const r = last(t.propReview); return r && r.result === 'Lengkap'; };

  /** Daftar langkah tertunda tender: { key, label, actor, deadline, state, tab, who } */
  function tenderTasks(t) {
    const out = [];
    const lead = leadName(t.dept);
    const add = (key, label, actor, dl, tab) => out.push({ key, label, actor, who: actor === 'Lead' ? lead : actor === 'Staf' ? userName(t.createdBy) : actor, deadline: dl, state: slaState(dl), tab });
    if (tenderLocked(t)) return out;
    if (t.status === 'Input Detail') add('t_prioritas', t.priority ? 'Lengkapi penilaian prioritas' : 'Lengkapi detail tender & penilaian prioritas', 'Staf', deadline('t_prioritas', t.infoDate), 'daftar');
    if (t.status === 'Menunggu Keputusan' && !t.decision) add('t_keputusan', 'Catat keputusan rapat Direksi (ikut / tidak ikut)', 'Lead', deadline('t_keputusan', t.priority && t.priority.at), 'daftar');
    if (t.status === 'Ikut Tender' && !t.propChecklist) add('p_checklist', t.proposalDeadline ? 'Buat checklist dokumen proposal dari TOR/RFP' : 'Menunggu TOR/RFP untuk checklist proposal', 'Staf', '', 'proposal');
    if (t.status === 'Penyusunan Proposal') {
      const ps = checklistSummary(t, 'Proposal');
      if (ps && !ps.complete) {
        const pend = t.propChecklist.items.filter((it) => it.required && it.status !== 'Diterima').map((it) => propItemDue(t, it)).filter(Boolean).sort((a, b) => toMs(isDateTime(a) ? a : a + 'T00:00:00+07:00') - toMs(isDateTime(b) ? b : b + 'T00:00:00+07:00'));
        add('p_serah', `Melengkapi dokumen proposal (${ps.requiredReceived}/${ps.required} wajib diterima)`, 'Staf', pend[0] || '', 'proposal');
      } else if (ps && !propReviewOk(t)) add('p_review', 'Review kelengkapan proposal', 'Lead', deadline('p_review', ps.lastReceived), 'proposal');
      else if (ps) add('p_kirim', 'Kirim proposal ke klien', 'Staf', t.proposalDeadline, 'proposal');
    }
    if (t.status === 'Proposal Terkirim') add('p_hasil', 'Catat hasil submission proposal', 'Lead', '', 'proposal');
    if (t.status === 'Verifikasi' || t.status === 'Negosiasi') {
      (t.meetings || []).filter((m) => !m.notulenSent).forEach((m) => add('k_notulen', `Kirim notulen meeting ${formatDate(m.date)} ke peserta & Direksi`, 'Lead', deadline('k_notulen', m.date), 'klarifikasi'));
    }
    if (t.status === 'Verifikasi') {
      if (!t.finalPrice) add('k_harga', 'Catat harga final (keputusan Direksi)', 'Lead', '', 'klarifikasi');
      else add('k_evaluasi', 'Catat hasil evaluasi harga dari klien (lolos / tidak)', 'Lead', '', 'klarifikasi');
    }
    if (t.status === 'Negosiasi') add('k_hasil', 'Catat negosiasi & hasil tender (menang / tidak)', 'Lead', '', 'klarifikasi');
    return out;
  }
  function leadName(dept) {
    const u = DB.all('users').find((x) => x.role === leadRole(dept) && x.status === 'Aktif');
    return u ? u.name : `Lead ${DEPT_SHORT[dept]}`;
  }
  const PHASES_T = ['Detail & prioritas', 'Keputusan Direksi', 'Proposal', 'Verifikasi', 'Negosiasi', 'Hasil'];
  function tenderPhase(t) {
    const map = { 'Input Detail': 0, 'Menunggu Keputusan': 1, 'Tidak Ikut': 1, 'Ikut Tender': 2, 'Penyusunan Proposal': 2, 'Proposal Terkirim': 2, 'Tidak Lolos': t.priceResult ? 3 : 2, 'Verifikasi': 3, 'Negosiasi': 4, 'Menang': 5, 'Tidak Menang': 5 };
    return { steps: PHASES_T, idx: map[t.status], failed: ['Tidak Ikut', 'Tidak Lolos', 'Tidak Menang'].includes(t.status), done: t.status === 'Menang' };
  }

  /* =====================================================================
   * SPK/PKS — turunan
   * ===================================================================== */
  const round = (s) => last(s.rounds);
  const version = (s) => last(s.files) || { v: 0 };
  const roundPoints = (r) => (r ? r.reviewers.flatMap((x) => x.points.map((p) => Object.assign({ reviewer: x }, p))) : []);
  const roundComplete = (r) => !!r && r.reviewers.length > 0 && r.reviewers.every((x) => x.receivedDate);
  const roundMismatch = (r) => roundPoints(r).filter((p) => p.result === 'Tidak sesuai');
  /** Siap minta SPK terbaru ke klien: rekap ada, scan Lembar Review bertanda tangan ada, dan semua poin Sesuai atau keputusan "Lanjut". */
  function readyForFinal(s) {
    const r = round(s);
    if (!r || !r.recapAt || r.submittedAt) return false;
    const ok = !roundMismatch(r).length || (r.decision && r.decision.choice === 'Lanjut');
    return ok && !!r.scan;
  }
  function defaultReviewers(s) {
    const act = DB.all('crmReviewers').filter((r) => r.status === 'Aktif');
    const pick = (title) => act.find((r) => r.title === title);
    const titles = s.afterSales ? ['Lead After Sales & Residential', 'Lead Finance & Accounting'] : ['Lead Engineering & Commercial', 'Lead Project', 'Lead Finance & Accounting'];
    return titles.map(pick).filter(Boolean);
  }
  const pointsFor = (title) => {
    const cfg = DB.all('crmReviewPoints');
    const p = cfg.find((x) => x.title === title) || cfg.find((x) => x.title === 'Lead departemen lain');
    return p ? p.points.slice() : [];
  };
  function spkTasks(s) {
    const out = [];
    const lead = leadName(s.dept);
    const add = (key, label, actor, dl, tab, who) => out.push({ key, label, actor, who: who || (actor === 'Lead' ? lead : actor === 'Staf' ? userName(s.createdBy) : actor), deadline: dl, state: slaState(dl), tab });
    const r = round(s);
    switch (s.status) {
      case 'Draft register': add('s_draft', 'Input SPK/PKS dari klien ke register', 'Staf', '', 'proses'); break;
      case 'Review Reviewer':
        if (!r || !r.reviewers.length) add('s_kirim', `Kirim versi ${version(s).v} ke reviewer`, 'Lead', s.rounds.length <= 1 ? deadline('s_kirim', s.receivedDate) : '', 'proses');
        else if (!roundComplete(r)) r.reviewers.filter((x) => !x.receivedDate).forEach((x) => add('s_reviewer', `Review ${x.title}`, 'Lead reviewer', deadline('s_reviewer', x.sentDate), 'proses', x.name));
        else if (!r.recapAt) add('s_rekap', 'Input hasil & rekap Lembar Review', 'Staf', '', 'lembar');
        else if (!r.scan) add('s_scan', 'Upload Lembar Review bertanda tangan', 'Staf', '', 'lembar');
        else add('s_minta', 'Serahkan hasil Lembar Review & minta SPK terbaru ke klien', 'Staf', '', 'proses');
        break;
      case 'Konfirmasi ke Klien':
        if (!r.clientConfirm) add('s_konfirmasi', 'Konfirmasi ketidaksesuaian ke klien', 'Lead', deadline('s_konfirmasi', r.recapAt), 'proses');
        else add('s_revisi', 'Upload SPK/PKS revisi dari klien', 'Staf', '', 'proses');
        break;
      case 'Negosiasi':
        if (!r.renego) add('s_nego', 'Catat negosiasi ulang dengan klien', 'Lead', '', 'proses');
        else if (r.renego.result === 'Klien setuju') add('s_revisi', 'Upload SPK/PKS revisi dari klien', 'Staf', '', 'proses');
        else if (!r.decision) add('s_putus', 'Catat keputusan lanjut / batal (koordinasi Direksi)', 'Lead', '', 'proses');
        else if (!r.scan) add('s_scan', 'Upload Lembar Review bertanda tangan', 'Staf', '', 'lembar');
        else add('s_minta', 'Serahkan hasil Lembar Review & minta SPK terbaru ke klien', 'Staf', '', 'proses');
        break;
      case 'Menunggu SPK Final': add('s_final', 'Upload SPK/PKS terbaru dari klien (final bertanda tangan)', 'Staf', '', 'proses'); break;
      case 'Disahkan':
        if (!s.handover) add('s_serah', 'Catat serah terima ke Lead terkait', 'Lead', deadline('s_serah', s.final.signedDate), 'serah');
        add('s_so', 'Buat Sales Order dari Kotak Masuk SPK/PKS', 'Finance', '', 'serah', 'Staf Finance');
        break;
      default: break;
    }
    return out;
  }
  const PHASES_S = ['Review reviewer', 'Konfirmasi / negosiasi', 'SPK terbaru dari klien', 'Disahkan', 'SO dibuat'];
  function spkPhase(s) {
    const map = { 'Draft register': 0, 'Review Reviewer': 0, 'Konfirmasi ke Klien': 1, 'Negosiasi': 1, 'Menunggu SPK Final': 2, 'Disahkan': 3, 'SO Dibuat': 4, 'Dibatalkan': 1 };
    return { steps: PHASES_S, idx: map[s.status], failed: s.status === 'Dibatalkan', done: s.status === 'SO Dibuat' };
  }
  /** Status SLA ringkas untuk daftar & report: Terlewat / Mendekati / Aman / Selesai. */
  function slaSummary(tasks, closed) {
    if (closed) return { label: 'Selesai', tone: 'gray' };
    const timed = tasks.filter((t) => t.deadline);
    if (timed.some((t) => t.state.overdue)) return { label: 'Terlewat', tone: 'red' };
    if (timed.some((t) => t.state.near)) return { label: 'Mendekati', tone: 'yellow' };
    return { label: 'Aman', tone: 'green' };
  }
  const slaPill = (s) => pill(s.tone, s.tone === 'red' ? 'alert' : s.tone === 'yellow' ? 'clock' : s.tone === 'gray' ? 'minus' : 'check', s.label);

  /* =====================================================================
   * Mutasi bersama: riwayat dokumen + log history + notifikasi
   * ===================================================================== */
  function record(coll, id, action, note, changes, mutate) {
    const u = curUser();
    let saved = null;
    DB.update(coll, (x) => x.id === id, (x) => {
      if (mutate) mutate(x);
      x.history = x.history || [];
      x.history.push({ at: nowIso(), by: u ? u.id : 'U-000', action, note: note || '' });
      saved = x;
    });
    DB.log({ action, docNo: id, module: coll === 'tenders' ? 'CRM · Tender' : 'CRM · SPK/PKS', reason: note || '', changes: changes || [] });
    return saved;
  }
  function notify(roles, title, docNo, href, type) {
    DB.notify({ type: type || 'tender', roles, title, docNo, href, portal: 'crm' });
  }
  const statusChange = (a, b) => [{ field: 'Status', before: a, after: b }];

  /* =====================================================================
   * Aksi tender (PRD §3.6.2 a–d)
   * ===================================================================== */
  const T = {
    create(data) {
      const u = curUser();
      const id = nextId('tenders', 'TDR-{YYYY}-{####}');
      const t = Object.assign({
        id, status: 'Input Detail', createdBy: u.id, createdAt: nowIso(), torFiles: [], proposalDeadline: '', estValue: null,
        priority: null, decision: null, surveyDate: '', noSurvey: false, aanwijzingDate: '', propChecklist: null, propReview: [], submission: null, submissionResult: null,
        meetings: [], proposalVersions: [], finalPrice: null, priceResult: null, negotiations: [], outcome: null, spkRequest: null,
        history: [{ at: nowIso(), by: u.id, action: 'Mencatat info tender', note: '' }],
      }, data);
      DB.insert('tenders', t, true);
      DB.log({ action: 'Mencatat info tender', docNo: id, module: 'CRM · Tender', changes: statusChange('—', 'Input Detail') });
      notify([leadRole(t.dept)], 'Tender baru dicatat · Staf melengkapi detail & penilaian prioritas', id, `crm/tender-detail.html?id=${id}`, 'tender');
      return t;
    },
    update(id, data, changes) { return record('tenders', id, 'Mengubah info tender', '', changes, (t) => Object.assign(t, data)); },
    setDeadlines(id, data, changes, note) { return record('tenders', id, 'Mengubah jadwal tender', note, changes, (t) => Object.assign(t, data)); },
    addTor(id, files) { return record('tenders', id, 'Upload file TOR/RFP', files.join(', '), [], (t) => { t.torFiles = (t.torFiles || []).concat(files); }); },
    createChecklist(id, stage, rows) {
      const key = stage === 'Proposal' ? 'propChecklist' : 'regChecklist';
      const u = curUser();
      const t = record('tenders', id, `Membuat checklist dokumen ${stage === 'Proposal' ? 'proposal' : 'pendaftaran'}`, `${rows.length} dokumen`, [], (x) => {
        x[key] = { createdAt: nowIso(), by: u.id, items: rows.map((r, i) => Object.assign({ id: r.id || `CU-${i + 1}`, status: 'Belum Diterima', receivedDate: '', file: '', by: '' }, r)) };
        if (stage === 'Proposal' && x.status === 'Ikut Tender') x.status = 'Penyusunan Proposal';
      });
      return t;
    },
    addItem(id, stage, row) {
      const key = stage === 'Proposal' ? 'propChecklist' : 'regChecklist';
      return record('tenders', id, 'Menambah dokumen checklist', `${row.name} (${row.group})`, [], (t) => {
        const n = t[key].items.length + 1;
        t[key].items.push(Object.assign({ id: `CU-${Date.now() % 100000}-${n}`, status: 'Belum Diterima', receivedDate: '', file: '', by: '' }, row));
      });
    },
    removeItem(id, stage, itemId) {
      const key = stage === 'Proposal' ? 'propChecklist' : 'regChecklist';
      const it = tender(id)[key].items.find((x) => x.id === itemId);
      return record('tenders', id, 'Menghapus dokumen checklist', it ? it.name : '', [], (t) => { t[key].items = t[key].items.filter((x) => x.id !== itemId); });
    },
    receiveItem(id, stage, itemId, data) {
      const key = stage === 'Proposal' ? 'propChecklist' : 'regChecklist';
      const u = curUser();
      let name = '';
      const t = record('tenders', id, 'Menginput dokumen diterima', '', [], (x) => {
        const it = x[key].items.find((i) => i.id === itemId);
        name = it.name;
        Object.assign(it, { status: 'Diterima', receivedDate: data.date, file: data.file, by: u.id });
      });
      t.history[t.history.length - 1].note = `${name} · diterima ${formatDate(data.date)}`;
      DB.save('tenders', DB.all('tenders'));
      const s = checklistSummary(t, stage);
      if (s.complete) notify([leadRole(t.dept)], `Dokumen ${stage === 'Proposal' ? 'proposal' : 'pendaftaran'} wajib lengkap · review kelengkapan (H+0)`, id, `crm/tender-detail.html?id=${id}${stage === 'Proposal' ? '&tab=proposal' : ''}`, 'tender');
      return t;
    },
    unreceiveItem(id, stage, itemId) {
      const key = stage === 'Proposal' ? 'propChecklist' : 'regChecklist';
      return record('tenders', id, 'Membatalkan status dokumen diterima', '', [], (t) => { const it = t[key].items.find((i) => i.id === itemId); Object.assign(it, { status: 'Belum Diterima', receivedDate: '', file: '', by: '' }); });
    },
    /** R3: Staf mengisi penilaian → skor & level prioritas dihitung otomatis → menunggu keputusan rapat Direksi. */
    priority(id, data) {
      const u = curUser();
      const before = tender(id).status;
      const to = before === 'Input Detail' ? 'Menunggu Keputusan' : before;
      const t = record('tenders', id, `Menghitung prioritas tender: ${data.level} (skor ${data.score})`, data.note, to !== before ? statusChange(before, to) : [], (x) => { x.priority = Object.assign({ at: nowIso(), by: u.id }, data); x.status = to; });
      notify([leadRole(t.dept)], `Prioritas ${data.level} (skor ${data.score}) · catat keputusan rapat Direksi`, id, `crm/tender-detail.html?id=${id}`, 'tender');
      return t;
    },
    decision(id, data) {
      const u = curUser();
      const before = tender(id).status;
      const to = data.choice === 'Ikut' ? 'Ikut Tender' : 'Tidak Ikut';
      const t = record('tenders', id, `Mencatat keputusan rapat Direksi: ${data.choice === 'Ikut' ? 'Ikut tender' : 'Tidak ikut'}`, data.note, statusChange(before, to), (x) => {
        x.decision = Object.assign({ at: nowIso(), by: u.id }, data);
        x.status = to;
      });
      if (data.choice === 'Ikut') notify([stafRole(t.dept)], 'Direksi memutuskan ikut tender · catat site survey (bila ada) & buat checklist dari TOR/RFP', id, `crm/tender-detail.html?id=${id}&tab=proposal`, 'tender');
      return t;
    },
    propReview(id, result, note) {
      const u = curUser();
      const t = record('tenders', id, `Review kelengkapan proposal: ${result}`, note, [], (x) => { x.propReview.push({ result, note, at: nowIso(), by: u.id }); });
      notify([stafRole(t.dept)], result === 'Lengkap' ? 'Proposal Lengkap · siap dikirim ke klien' : 'Proposal dinyatakan Kurang oleh Lead', id, `crm/tender-detail.html?id=${id}&tab=proposal`, result === 'Lengkap' ? 'tender' : 'sla');
      return t;
    },
    submit(id, data) {
      const u = curUser();
      const t0 = tender(id);
      const late = t0.proposalDeadline ? toMs(data.at) > toMs(t0.proposalDeadline) : false;
      return record('tenders', id, 'Mencatat pengiriman proposal ke klien', `${late ? 'TERLAMBAT' : 'Tepat waktu'} · ${data.channel}`, statusChange(t0.status, 'Proposal Terkirim'), (t) => {
        t.submission = Object.assign({ late, by: u.id, recAt: nowIso() }, data);
        t.status = 'Proposal Terkirim';
        if (!t.proposalVersions.length) t.proposalVersions.push({ v: 1, kind: 'Proposal awal', file: data.proposalFile || data.proof, note: '', at: data.at, by: u.id });
      });
    },
    submissionResult(id, data) {
      const u = curUser();
      const to = data.result === 'Lolos' ? 'Verifikasi' : 'Tidak Lolos';
      return record('tenders', id, `Mencatat hasil submission: ${data.result === 'Lolos' ? 'Lulus — lanjut tahap Verifikasi' : 'Tidak lulus'}`, data.note, statusChange(tender(id).status, to), (t) => { t.submissionResult = Object.assign({ at: nowIso(), by: u.id }, data); t.status = to; });
    },
    addMeeting(id, data) {
      const u = curUser();
      const mid = seq('MT-', DB.all('tenders').map((x) => x.meetings || []));
      return record('tenders', id, 'Mencatat meeting klarifikasi', `${formatDate(data.date)} · ${data.aspects.join(', ')}`, [], (t) => { t.meetings.push(Object.assign({ id: mid, notulenSent: '', at: nowIso(), by: u.id }, data)); });
    },
    notulenSent(id, mid, date) {
      return record('tenders', id, 'Mencatat pengiriman notulen ke peserta & Direksi', formatDate(date), [], (t) => { t.meetings.find((m) => m.id === mid).notulenSent = date; });
    },
    addVersion(id, data) {
      const u = curUser();
      return record('tenders', id, `Upload revisi proposal (versi ${(tender(id).proposalVersions.length || 0) + 1})`, `${data.kind} · ${data.file}`, [], (t) => {
        t.proposalVersions.push(Object.assign({ v: t.proposalVersions.length + 1, at: nowIso(), by: u.id }, data));
      });
    },
    finalPrice(id, value) {
      const u = curUser();
      const before = tender(id).finalPrice;
      return record('tenders', id, 'Mencatat harga final', rp(value), [{ field: 'Harga final', before: before ? rp(before.value) : '—', after: rp(value) }], (t) => { t.finalPrice = { value, at: nowIso(), by: u.id }; });
    },
    /** R8: setelah harga final, klien mengumumkan hasil evaluasi harga. Tidak lolos → tender ditutup; lolos → Negosiasi. */
    priceResult(id, data) {
      const u = curUser();
      const to = data.result === 'Lolos' ? 'Negosiasi' : 'Tidak Lolos';
      const t = record('tenders', id, `Mencatat hasil evaluasi harga: ${data.result === 'Lolos' ? 'Lolos — lanjut negosiasi' : 'Tidak lolos'}`, data.note, statusChange(tender(id).status, to), (x) => { x.priceResult = Object.assign({ at: nowIso(), by: u.id }, data); x.status = to; });
      notify([stafRole(t.dept)], data.result === 'Lolos' ? 'Harga final lolos evaluasi klien · tahap Negosiasi' : 'Harga final tidak lolos evaluasi klien · tender ditutup', id, `crm/tender-detail.html?id=${id}&tab=klarifikasi`, 'tender');
      return t;
    },
    addNegotiation(id, data) {
      const u = curUser();
      const nid = seq('NG-', DB.all('tenders').map((x) => x.negotiations || []));
      const t0 = tender(id);
      return record('tenders', id, 'Mencatat negosiasi', `Nilai kesepakatan ${rp(data.value)}`, t0.status !== 'Negosiasi' ? statusChange(t0.status, 'Negosiasi') : [], (t) => { t.negotiations.push(Object.assign({ id: nid, at: nowIso(), by: u.id }, data)); t.status = 'Negosiasi'; });
    },
    outcome(id, data) {
      const u = curUser();
      const to = data.result === 'Menang' ? 'Menang' : 'Tidak Menang';
      const t = record('tenders', id, `Mencatat hasil tender: ${data.result}`, data.note, statusChange(tender(id).status, to), (x) => { x.outcome = Object.assign({ at: nowIso(), by: u.id }, data); x.status = to; });
      // Menang → draft register SPK/PKS dibuat otomatis; Staf menginput SPK dari klien saat diterima.
      if (to === 'Menang') T.requestSpk(id, data.date);
      return tender(id) || t;
    },
    /** Menang → catat tanggal permintaan SPK/PKS ke klien + buat draft register (client, proyek, nilai terisi). */
    requestSpk(id, date) {
      const u = curUser();
      const t0 = tender(id);
      const spkId = nextId('spks', 'REG-{YYYY}-{####}');
      const lastNego = last(t0.negotiations);
      const value = lastNego ? lastNego.value : t0.finalPrice ? t0.finalPrice.value : t0.estValue || 0;
      const catMap = { 'Klien eksisting C&I': 'C&I', 'Klien eksisting non-C&I': 'non-C&I', 'Klien baru': '', 'O&M': 'O&M', 'RUPTL': 'RUPTL', 'Residensial': 'Residensial', 'Digital Marketing': 'Digital Marketing' };
      DB.insert('spks', {
        id: spkId, docType: '', docNo: '', tenderId: id, clientCode: t0.clientCode, project: t0.name.replace(/^(Tender|Penawaran|Proposal)\s+/i, ''), category: catMap[t0.category] || '', dept: t0.dept, value,
        receivedDate: '', status: 'Draft register', createdBy: u.id, createdAt: nowIso(), afterSales: t0.category === 'O&M' || t0.category === 'Residensial', proposalRef: (last(t0.proposalVersions) || {}).file || '', notes: '',
        files: [], rounds: [], final: null, handover: null, financeOpened: [], soNo: '', soAt: '',
        history: [{ at: nowIso(), by: u.id, action: `Draft register dibuat dari tender ${id}`, note: `Client, proyek, dan nilai ${rp(value)} terisi otomatis` }],
      }, true);
      DB.log({ action: 'Membuat draft register SPK/PKS', docNo: spkId, module: 'CRM · SPK/PKS', reason: `Dari tender ${id}` });
      record('tenders', id, 'Draft register SPK/PKS dibuat · menunggu SPK dari klien', `Draft register ${spkId}`, [], (t) => { t.spkRequest = { date, at: nowIso(), by: u.id, spkId }; });
      notify([stafRole(t0.dept)], 'Tender menang · input SPK/PKS dari klien ke register saat dokumen diterima', `Draft register ${spkId}`, `crm/spk-form.html?id=${spkId}`, 'spk');
      return spkId;
    },
  };

  /* =====================================================================
   * Aksi SPK/PKS (PRD §3.6.2 e)
   * ===================================================================== */
  /** Nomor dokumen unik per jenis dokumen (PRD: "Nomor dokumen sudah terdaftar"). */
  const docNoTaken = (type, no, exceptId) => DB.all('spks').some((s) => s.id !== exceptId && s.docType === type && String(s.docNo).trim().toLowerCase() === String(no).trim().toLowerCase());
  const S = {
    register(data, draftId) {
      const u = curUser();
      const id = draftId || nextId('spks', 'REG-{YYYY}-{####}');
      const base = { files: [{ v: 1, name: data.file, note: data.fileNote || 'Diterima dari klien', at: nowIso(), by: u.id }], status: 'Review Reviewer', rounds: [], final: null, handover: null, financeOpened: [], soNo: '', soAt: '' };
      const fields = Object.assign({}, data); delete fields.file; delete fields.fileNote;
      const note = `Status Review Reviewer · kirim ke reviewer paling lambat ${formatDate(deadline('s_kirim', fields.receivedDate))}`;
      if (draftId) {
        record('spks', id, 'Input SPK/PKS dari klien', note, statusChange('Draft register', 'Review Reviewer'), (s) => Object.assign(s, fields, base));
      } else {
        DB.insert('spks', Object.assign({ id, createdBy: u.id, createdAt: nowIso(), tenderId: '', afterSales: false, proposalRef: '', notes: '', history: [{ at: nowIso(), by: u.id, action: 'Input SPK/PKS dari klien', note }] }, fields, base), true);
        DB.log({ action: 'Input SPK/PKS dari klien', docNo: id, module: 'CRM · SPK/PKS', reason: `${fields.docType} ${fields.docNo}`, changes: statusChange('—', 'Review Reviewer') });
      }
      notify([leadRole(fields.dept)], `${fields.docType} dari klien diterima · kirim ke reviewer (H+${slaCfg('s_kirim').days})`, fields.docNo, `crm/spk-detail.html?id=${id}`, 'spk');
      return id;
    },
    updateInfo(id, data, changes) { return record('spks', id, 'Mengubah data register', '', changes, (s) => Object.assign(s, data)); },
    /** list: [{ reviewerId, sentDate }] — poin default di-snapshot saat dikirim (perubahan setting hanya untuk dokumen baru). */
    sendToReviewers(id, list) {
      const s0 = spk(id);
      const ver = version(s0).v;
      const rows = list.map((x) => { const r = reviewer(x.reviewerId); return { reviewerId: r.id, name: r.name, title: r.title, sentDate: x.sentDate, receivedDate: '', points: [], billingNote: '', defaultPoints: pointsFor(r.title) }; });
      const res = record('spks', id, 'Mengirim dokumen ke reviewer', `${rows.length} reviewer · batas H+${slaCfg('s_reviewer').days} (${rows.map((r) => r.title.replace('Lead ', '')).join(', ')})`, s0.status !== 'Review Reviewer' ? statusChange(s0.status, 'Review Reviewer') : [], (s) => {
        const r = round(s);
        if (r && !r.reviewers.length && r.version === ver) r.reviewers = rows;
        else s.rounds.push({ no: s.rounds.length + 1, version: ver, reviewers: rows });
        s.status = 'Review Reviewer';
      });
      notify([stafRole(res.dept)], 'Dokumen dikirim ke reviewer · input hasil review saat diterima', res.docNo, `crm/spk-detail.html?id=${id}`, 'spk');
      return res;
    },
    inputReview(id, reviewerId, data) {
      return record('spks', id, `Input hasil review: ${reviewer(reviewerId) ? reviewer(reviewerId).title : reviewerId}`, `${data.points.filter((p) => p.result === 'Tidak sesuai').length} poin Tidak sesuai`, [], (s) => {
        const x = round(s).reviewers.find((r) => r.reviewerId === reviewerId);
        Object.assign(x, { receivedDate: data.receivedDate, points: data.points, billingNote: data.billingNote || '' });
      });
    },
    addReviewer(id, reviewerId, sentDate) {
      const r = reviewer(reviewerId);
      return record('spks', id, 'Menambah reviewer', `${r.title} (${r.name})`, [], (s) => { round(s).reviewers.push({ reviewerId: r.id, name: r.name, title: r.title, sentDate, receivedDate: '', points: [], billingNote: '', defaultPoints: pointsFor(r.title) }); });
    },
    recap(id) {
      const s0 = spk(id);
      const mism = roundMismatch(round(s0)).length;
      const to = mism ? 'Konfirmasi ke Klien' : s0.status;
      const s = record('spks', id, 'Rekap Lembar Review', mism ? `${mism} poin Tidak sesuai · Konfirmasi ke Klien (batas H+${slaCfg('s_konfirmasi').days})` : 'Semua poin Sesuai', mism ? statusChange(s0.status, to) : [], (x) => { round(x).recapAt = nowIso(); x.status = to; });
      if (mism) notify([leadRole(s.dept)], `Lembar Review: ${mism} poin Tidak sesuai · konfirmasi ke klien (H+${slaCfg('s_konfirmasi').days})`, s.docNo, `crm/spk-detail.html?id=${id}`, 'sla');
      return s;
    },
    uploadScan(id, file) { const u = curUser(); return record('spks', id, 'Upload scan Lembar Review bertanda tangan', file, [], (s) => { round(s).scan = { name: file, at: nowIso(), by: u.id }; }); },
    clientConfirm(id, data, respons) {
      const u = curUser();
      const s0 = spk(id);
      const to = data.result === 'Klien menolak' ? 'Negosiasi' : s0.status;
      return record('spks', id, `Mencatat konfirmasi ke klien: ${data.result}`, data.note, to !== s0.status ? statusChange(s0.status, to) : [], (s) => {
        const r = round(s);
        r.clientConfirm = Object.assign({ at: nowIso(), by: u.id }, data);
        (respons || []).forEach((x) => { const rv = r.reviewers.find((y) => y.reviewerId === x.reviewerId); if (rv && rv.points[x.idx]) rv.points[x.idx].respon = x.respon; });
        s.status = to;
      });
    },
    renegotiate(id, data, respons) {
      const u = curUser();
      return record('spks', id, `Mencatat negosiasi ulang: ${data.result}`, data.note, [], (s) => {
        const r = round(s);
        r.renego = Object.assign({ at: nowIso(), by: u.id }, data);
        (respons || []).forEach((x) => { const rv = r.reviewers.find((y) => y.reviewerId === x.reviewerId); if (rv && rv.points[x.idx] && x.respon) rv.points[x.idx].respon = x.respon; });
      });
    },
    decide(id, choice, reason) {
      const u = curUser();
      const s0 = spk(id);
      return record('spks', id, `Keputusan internal dengan Direksi: ${choice}`, reason, choice === 'Batal' ? statusChange(s0.status, 'Dibatalkan') : [], (s) => {
        round(s).decision = { choice, reason, at: nowIso(), by: u.id };
        if (choice === 'Batal') s.status = 'Dibatalkan';
      });
    },
    /** Klien menerima / setuju → revisi diupload sebagai versi baru, review diulang dari pengiriman ke reviewer. */
    uploadRevision(id, file, note) {
      const u = curUser();
      const s0 = spk(id);
      const v = version(s0).v + 1;
      const s = record('spks', id, `Upload SPK/PKS revisi (versi ${v})`, `${file}${note ? ' · ' + note : ''} · review diulang dari pengiriman ke reviewer`, statusChange(s0.status, 'Review Reviewer'), (x) => {
        x.files.push({ v, name: file, note: note || 'Revisi dari klien', at: nowIso(), by: u.id });
        x.rounds.push({ no: x.rounds.length + 1, version: v, reviewers: [] });
        x.status = 'Review Reviewer';
      });
      notify([leadRole(s.dept)], `Versi ${v} diterima · kirim ulang ke reviewer`, s.docNo, `crm/spk-detail.html?id=${id}`, 'spk');
      return s;
    },
    /** Semua poin sesuai (atau keputusan Lanjut) + Lembar Review bertanda tangan → hasil diserahkan ke klien, klien diminta mengirim SPK terbaru. */
    requestFinal(id, data) {
      const u = curUser();
      const s0 = spk(id);
      const s = record('spks', id, 'Menyerahkan hasil Lembar Review & meminta SPK terbaru ke klien', `${formatDate(data.date)} via ${data.channel}${data.note ? ' · ' + data.note : ''}`, statusChange(s0.status, 'Menunggu SPK Final'), (x) => { round(x).submittedAt = nowIso(); round(x).finalRequest = Object.assign({ at: nowIso(), by: u.id }, data); x.status = 'Menunggu SPK Final'; });
      notify([leadRole(s.dept)], 'Hasil Lembar Review diserahkan ke klien · menunggu SPK terbaru', s.docNo, `crm/spk-detail.html?id=${id}`, 'spk');
      return s;
    },
    /** Dokumen final → Disahkan, diarsipkan (terkunci), notifikasi Finance & Lead (serah terima H+1). */
    uploadFinal(id, data) {
      const u = curUser();
      const s = record('spks', id, 'Upload SPK/PKS terbaru dari klien', `Diterima ${formatDate(data.signedDate)} · status Disahkan, diarsipkan`, statusChange(spk(id).status, 'Disahkan'), (x) => {
        x.final = Object.assign({ at: nowIso(), by: u.id }, data);
        x.status = 'Disahkan';
      });
      DB.notify({ type: 'spk', roles: ['staf', 'lead'], title: 'SPK/PKS disahkan, siap dibuat Sales Order', docNo: s.docNo, href: `finance/spk-inbox.html?id=${id}` });
      notify([leadRole(s.dept)], `SPK/PKS disahkan · serah terima ke Lead terkait (H+${slaCfg('s_serah').days})`, s.docNo, `crm/spk-detail.html?id=${id}&tab=serah`, 'serah');
      return s;
    },
    handover(id, leads) {
      const u = curUser();
      return record('spks', id, 'Mencatat serah terima ke Lead terkait', leads.map((l) => `${l.title} ${formatDate(l.date)}`).join('; '), [], (s) => { s.handover = { leads, at: nowIso(), by: u.id }; }, true);
    },
  };
  // Serah terima boleh dicatat saat dokumen sudah Disahkan (terkunci untuk perubahan isi, bukan untuk pencatatan serah terima).

  /* =====================================================================
   * Integrasi Finance (Kotak Masuk SPK/PKS → Sales Order)
   * ===================================================================== */
  const Finance = {
    inbox: () => DB.all('spks').filter((s) => s.status === 'Disahkan' && !s.soNo),
    /** Catat user Finance yang membuka dokumen final (PRD: "sistem mencatat penerima yang sudah membuka"). */
    markOpened(id, user) {
      const s = spk(id);
      if (!s || !user || s.financeOpened.some((x) => x.userId === user.id)) return;
      DB.update('spks', (x) => x.id === id, (x) => { x.financeOpened.push({ userId: user.id, at: nowIso() }); });
      DB.log({ action: 'Membuka SPK/PKS final di Kotak Masuk', docNo: id, module: 'Sales Order' }, user);
    },
    billingNotes: (s) => s.rounds.flatMap((r) => r.reviewers.filter((x) => x.billingNote).map((x) => ({ round: r.no, name: x.name, title: x.title, note: x.billingNote }))),
    financePoints: (s) => { const r = round(s); return r ? r.reviewers.filter((x) => x.title === 'Lead Finance & Accounting').flatMap((x) => x.points.map((p) => Object.assign({ reviewer: x }, p))) : []; },
    /** Setelah SO tersimpan: status SO Dibuat + tautan; satu SPK/PKS ↔ satu SO. */
    linkSo(id, soNo, user) {
      DB.update('spks', (x) => x.id === id, (x) => {
        x.soNo = soNo; x.soAt = nowIso(); x.soBy = user.id; x.status = 'SO Dibuat';
        x.history.push({ at: nowIso(), by: user.id, action: 'Sales Order dibuat di Finance', note: soNo });
      });
      const s = spk(id);
      DB.log({ action: 'Menautkan SPK/PKS ke Sales Order', docNo: id, module: 'CRM · SPK/PKS', reason: soNo, changes: statusChange('Disahkan', 'SO Dibuat') }, user);
      notify([leadRole(s.dept)], `Sales Order ${soNo} dibuat dari ${s.docType} ini`, s.docNo, `crm/spk-detail.html?id=${id}&tab=serah`, 'serah');
    },
  };

  /* =====================================================================
   * Pengingat otomatis H-1 & lewat batas (PRD §3.6.1 c poin 2)
   * ===================================================================== */
  function syncReminders() {
    if (!window.DB || !DB.all('tenders')) return;
    const notifs = DB.all('notifications');
    const has = new Set(notifs.map((n) => n.key).filter(Boolean));
    const add = [];
    const push = (rec, task, href, isSpk) => {
      if (!task.deadline) return;
      const st = task.state;
      const kind = st.overdue ? 'lewat' : (!st.timed && st.remaining === 1) || (st.timed && st.near) ? 'h1' : '';
      if (!kind) return;
      const key = `${rec.id}|${task.key}|${task.label}|${kind}|${task.deadline}`;
      if (has.has(key)) return;
      has.add(key);
      const roles = [leadRole(rec.dept)].concat(task.actor === 'Staf' || task.actor === 'Departemen terkait' ? [stafRole(rec.dept)] : []);
      add.push({ id: `N-R${Math.abs(hash(key))}`, key, type: kind === 'lewat' ? 'sla' : 'deadline', roles, portal: 'crm', title: `${kind === 'lewat' ? 'Lewat SLA' : 'Pengingat H-1'}: ${task.label}`, docNo: isSpk ? rec.docNo || rec.id : rec.id, time: `${MOCK.today}T07:00:00+07:00`, read: false, href });
    };
    DB.all('tenders').forEach((t) => tenderTasks(t).forEach((k) => push(t, k, `crm/tender-detail.html?id=${t.id}${k.tab && k.tab !== 'daftar' ? `&tab=${k.tab}` : ''}`)));
    DB.all('spks').forEach((s) => spkTasks(s).forEach((k) => push(s, k, `crm/spk-detail.html?id=${s.id}`, true)));
    if (add.length) DB.save('notifications', add.concat(notifs));
  }
  function hash(s) { let h = 0; for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0; return h; }

  /* =====================================================================
   * Report (PRD §3.6.2 f) — tanggal tiap tahap + lama tahap (hari kerja)
   * ===================================================================== */
  const wd = (a, b) => (a && b ? Math.max(0, Cal.workdaysBetween(Cal.dateOf(a), Cal.dateOf(b))) : null);
  function tenderReport(t) {
    const tasks = tenderTasks(t);
    const stages = [
      ['Info diterima', t.infoDate], ['Prioritas dihitung', t.priority && t.priority.at], ['Keputusan Direksi', t.decision && t.decision.date],
      ['Proposal terkirim', t.submission && t.submission.at], ['Hasil submission', t.submissionResult && t.submissionResult.date], ['Harga final', t.finalPrice && t.finalPrice.at],
      ['Evaluasi harga', t.priceResult && t.priceResult.date], ['Hasil tender', t.outcome && t.outcome.date],
    ].map(([label, at]) => ({ label, at: at ? Cal.dateOf(at) : '' }));
    stages.forEach((s, i) => { const prev = stages.slice(0, i).reverse().find((x) => x.at); s.days = s.at && prev ? wd(prev.at, s.at) : null; });
    const endAt = [...stages].reverse().find((x) => x.at);
    const value = (last(t.negotiations) || {}).value || (t.finalPrice || {}).value || t.estValue || 0;
    return { stages, totalDays: wd(t.infoDate, TENDER_CLOSED.includes(t.status) && endAt ? endAt.at : MOCK.today), value, sla: slaSummary(tasks, TENDER_CLOSED.includes(t.status)), tasks };
  }
  function spkReport(s) {
    const tasks = spkTasks(s);
    const r1 = s.rounds[0];
    const lastR = round(s);
    const stages = [
      ['Diterima dari klien', s.receivedDate], ['Kirim ke reviewer', r1 && r1.reviewers[0] && r1.reviewers[0].sentDate],
      ['Rekap Lembar Review', lastR && lastR.recapAt], ['Konfirmasi klien', (s.rounds.find((r) => r.clientConfirm) || {}).clientConfirm && s.rounds.find((r) => r.clientConfirm).clientConfirm.date],
      ['Minta SPK terbaru', (s.rounds.find((r) => r.submittedAt) || {}).submittedAt], ['SPK terbaru diterima', s.final && s.final.signedDate], ['Serah terima', s.handover && s.handover.at], ['Sales Order', s.soAt],
    ].map(([label, at]) => ({ label, at: at ? Cal.dateOf(at) : '' }));
    stages.forEach((x, i) => { const prev = stages.slice(0, i).reverse().find((y) => y.at); x.days = x.at && prev ? wd(prev.at, x.at) : null; });
    const endAt = [...stages].reverse().find((x) => x.at);
    return { stages, totalDays: s.receivedDate ? wd(s.receivedDate, spkLocked(s) && endAt ? endAt.at : MOCK.today) : null, sla: slaSummary(tasks, ['SO Dibuat', 'Dibatalkan'].includes(s.status)), tasks };
  }

  /* =====================================================================
   * Helper tampilan
   * ===================================================================== */
  const V = {
    tenderLink: (id, label) => View.docLink(`crm/tender-detail.html?id=${encodeURIComponent(id)}`, label || id),
    // R9 (revisi 04/12/2026): SPK/PKS adalah dokumen klien — label utama = nomor dokumen klien; ID internal hanya "ID register".
    spkLink: (id, label) => { const s = DB.all('spks').find((x) => x.id === id); return View.docLink(`crm/spk-detail.html?id=${encodeURIComponent(id)}`, label || (s && s.docNo) || `Draft register ${id}`); },
    regId: (id) => `<span class="text-xs text-slate-500">ID register <span class="font-mono">${esc(id)}</span></span>`,
    deptChip: (d) => `<span class="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ${d === 'MS' ? 'bg-violet-50 text-violet-700' : 'bg-sky-50 text-sky-700'}"><span class="h-1.5 w-1.5 rounded-full ${d === 'MS' ? 'bg-violet-500' : 'bg-sky-500'}"></span>${esc(DEPT_SHORT[d] || d)}</span>`,
    /** Stepper fase (selesai hijau, aktif biru, gagal merah). */
    phases(p) {
      return `<ol class="flex flex-wrap items-center gap-y-3">${p.steps.map((s, i) => {
        const done = i < p.idx || (p.done && i <= p.idx);
        const active = i === p.idx && !p.done;
        const cls = done ? 'bg-[#1FA35A] text-white' : active ? (p.failed ? 'bg-[#E5484D] text-white' : 'bg-brand-blue text-white ring-4 ring-brand-soft') : 'border border-slate-200 bg-white text-slate-500';
        return `<li class="flex items-center"><span class="flex items-center gap-2"><span class="grid h-7 w-7 place-items-center rounded-full text-xs font-semibold ${cls}">${done ? UI.icon('check', 'w-3.5 h-3.5') : active && p.failed ? UI.icon('x', 'w-3.5 h-3.5') : i + 1}</span><span class="text-xs font-medium ${active ? 'text-slate-900' : 'text-slate-500'}">${esc(s)}</span></span>${i < p.steps.length - 1 ? `<span class="mx-2.5 h-px w-5 sm:w-8 ${done ? 'bg-[#1FA35A]' : 'bg-slate-200'}" aria-hidden="true"></span>` : ''}</li>`;
      }).join('')}</ol>`;
    },
    /** Tombol aksi yang menghormati izin: aktif, atau disabled + tooltip alasan. */
    action(label, attrs, reason, cls) {
      const c = cls || 'btn btn-primary btn-sm';
      return reason ? UI.disabledButton(label, reason, c) : `<button type="button" class="${c}" ${attrs}>${label}</button>`;
    },
    file: (name) => (name ? `<button type="button" class="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 shadow-sm hover:border-brand-blue hover:text-brand-blue" data-open-file="${esc(name)}" title="Buka ${esc(name)}">${UI.icon('file', 'w-3.5 h-3.5 text-slate-500')}<span class="truncate">${esc(name)}</span></button>` : '<span class="text-xs text-slate-400">—</span>'),
    who: (id, at) => `<span class="text-xs text-slate-500 num">${esc(userName(id))}${at ? ' · ' + formatDateTime(at) : ''}</span>`,
    /** Sub-navigasi halaman pengaturan CRM (Super Admin: kelola; Lead CRM: lihat via ?portal=crm). */
    configTabs(active, portal) {
      const q = portal === 'crm' ? '?portal=crm' : '';
      const tabs = [['reviewer', 'Reviewer & poin review', 'super-admin/crm-reviewer.html'], ['checklist', 'Template checklist', 'super-admin/crm-checklist.html'], ['sla', 'SLA CRM', 'super-admin/crm-sla.html']]
        .concat(portal === 'crm' ? [] : [['user', 'Jabatan & departemen ↗', 'super-admin/user-management.html']]);
      return `<nav class="flex gap-1 overflow-x-auto border-b border-slate-200" aria-label="Pengaturan CRM">${tabs.map(([k, l, h]) => `<a href="${Layout.url(h)}${k === 'user' ? '' : q}" class="-mb-px inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold ${k === active ? 'border-brand-blue text-brand-blue' : 'border-transparent text-slate-500 hover:text-slate-800'}" ${k === active ? 'aria-current="page"' : ''}>${l}</a>`).join('')}</nav>`;
    },
    readOnlyNote: () => `<div class="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-100 px-4 py-3 text-sm text-slate-700">${UI.icon('lock', 'w-4 h-4 mt-0.5')}<p>Mode lihat. Pengaturan CRM dikelola Super Admin (PRD CRM §3.4 d: Lead — Lihat).</p></div>`,
    /** Keterangan cakupan data di atas daftar untuk Staf (R1). noun: 'tender' | 'SPK/PKS'. */
    /** R2/R5 (revisi 04/12/2026): jadwal tender — submission deadline, site survey (opsional), aanwijzing. */
    scheduleItems(t) {
      return [
        { key: 'proposalDeadline', label: 'Submission deadline', icon: 'send', value: t.proposalDeadline ? fmtDeadline(t.proposalDeadline) : '', empty: 'Belum diisi · menunggu TOR/RFP', chip: t.proposalDeadline ? slaChip(slaState(t.proposalDeadline, t.submission && t.submission.at)) : '' },
        { key: 'surveyDate', label: 'Site survey', icon: 'mapPin', value: t.noSurvey ? '' : t.surveyDate ? formatDate(t.surveyDate) : '', empty: t.noSurvey ? 'Tidak ada site survey' : 'Belum diisi', chip: '' },
        { key: 'aanwijzingDate', label: 'Aanwijzing', icon: 'users', value: t.aanwijzingDate ? formatDate(t.aanwijzingDate) : '', empty: 'Belum diisi', chip: '' },
      ];
    },
    schedule(t) {
      const past = (d) => d && d < MOCK.today;
      return `<div class="grid gap-3 sm:grid-cols-3">${V.scheduleItems(t).map((it) => {
        const done = it.key !== 'proposalDeadline' && it.value && past(t[it.key]);
        return `<div class="rounded-xl border ${it.value ? 'border-slate-200 bg-white' : 'border-dashed border-slate-300 bg-slate-50/60'} px-4 py-3">
          <p class="flex items-center gap-1.5 text-xs font-medium text-slate-500">${UI.icon(it.icon, 'w-3.5 h-3.5')}${it.label}</p>
          <p class="mt-1 flex flex-wrap items-center gap-2 text-sm font-semibold num ${it.value ? 'text-slate-900' : 'font-normal text-slate-500'}">${it.value || esc(it.empty)}${it.chip}${done ? '<span class="text-xs font-normal text-slate-500">· sudah lewat</span>' : ''}</p></div>`;
      }).join('')}</div>`;
    },
    scopeNote(u, noun) {
      if (levelOf(u) !== 'staf') return '';
      const own = deptOf(u);
      const others = viewDepts(u).filter((d) => d !== own);
      const text = others.length
        ? `Menampilkan ${noun} <b class="font-semibold text-slate-800">${esc(DEPTS[own])}</b> dan <b class="font-semibold text-slate-800">${others.map((d) => esc(DEPTS[d])).join(', ')}</b>. Data ${others.map((d) => esc(DEPT_SHORT[d])).join(', ')} hanya dapat dilihat; aksinya dicatat tim departemen tersebut.`
        : `Menampilkan ${noun} departemen <b class="font-semibold text-slate-800">${esc(DEPTS[own])}</b>.`;
      return `<p class="flex items-start gap-2 text-sm text-slate-600">${UI.icon('info', 'w-4 h-4 mt-0.5 shrink-0 text-slate-400')}<span>${text}</span></p>`;
    },
    /** Banner di detail dokumen milik departemen lain (Staf Sales, Lead): mode lihat. */
    otherDeptNote(rec, u) {
      const user = u || curUser();
      const lv = levelOf(user);
      if (!rec || lv === 'super' || !lv || rec.dept === deptOf(user)) return '';
      return `<div class="flex items-start gap-3 rounded-xl border border-violet-200 bg-violet-50 px-4 py-3 text-sm text-violet-900">${UI.icon('eye', 'w-4 h-4 mt-0.5 shrink-0')}<p><b>Mode lihat.</b> Dokumen ini milik departemen ${esc(DEPTS[rec.dept])}. Input dan pencatatan dilakukan tim departemen tersebut.</p></div>`;
    },
    /** Pesan saat dokumen di luar cakupan lihat user. */
    noAccessText(u) {
      const user = u || curUser();
      const scope = viewDepts(user);
      return scope.length ? `Akun ${esc(DEPT_SHORT[deptOf(user)] || '')} hanya dapat melihat dokumen ${scope.map((d) => esc(DEPTS[d])).join(' dan ')}.` : 'Hanya user CRM yang dapat melihat dokumen ini.';
    },
    taskRow(task) {
      return `<div class="flex flex-wrap items-center gap-x-3 gap-y-1"><span class="text-sm font-medium text-slate-900">${esc(task.label)}</span>${task.deadline ? slaChip(task.state) : ''}</div><p class="mt-0.5 text-xs text-slate-500">${esc(task.actor)}${task.who && task.who !== task.actor ? ` · ${esc(task.who)}` : ''}${task.deadline ? ` · batas ${fmtDeadline(task.deadline)}` : ''}</p>`;
    },
  };
  /* =====================================================================
   * Form bersama
   * ===================================================================== */
  const opt = (list, cur, ph) => (ph ? `<option value="">${esc(ph)}</option>` : '') + list.map((v) => (Array.isArray(v) ? `<option value="${esc(v[0])}" ${v[0] === cur ? 'selected' : ''}>${esc(v[1])}</option>` : `<option ${v === cur ? 'selected' : ''}>${esc(v)}</option>`)).join('');
  const dtLocal = (iso) => (iso ? new Date(toMs(iso) + 7 * 3600000).toISOString().slice(0, 16) : '');
  const fromLocal = (v) => (v ? `${v}:00+07:00` : '');
  /** Departemen yang boleh dipilih user (Staf & Lead: departemennya; Super Admin: semua). */
  const deptOptions = (u) => (levelOf(u) === 'super' ? Object.keys(DEPTS) : [deptOf(u)]);
  /** Form catat / ubah info tender (PRD §3.3 a, US a poin 1–3). */
  function tenderForm(existing, onSaved) {
    const u = curUser();
    const t = existing || {};
    const clients = DB.all('clients').filter((c) => c.status === 'Aktif' || c.code === t.clientCode);
    const depts = deptOptions(u);
    let dzTor = null;
    UI.formModal({
      title: existing ? `Ubah info tender ${t.id}` : 'Catat info tender', size: 'xl',
      description: existing ? 'Perubahan tercatat di riwayat tender dan log history.' : 'Info dari email, WhatsApp, kunjungan, pameran, referral, atau digital marketing. Prospek yang diterima karyawan lain juga dicatat di sini.',
      submitText: existing ? 'Simpan perubahan' : 'Simpan tender',
      body: `<div class="grid gap-4 sm:grid-cols-2">
        <div data-field class="sm:col-span-2"><label class="label" for="tf-name">Nama tender <span class="req">*</span></label><input id="tf-name" class="input" required value="${esc(t.name || '')}" placeholder="mis. Tender PLTS Atap Gudang Karawang"></div>
        <div data-field class="sm:col-span-2"><label class="label" for="tf-client">Client <span class="req">*</span></label><select id="tf-client" class="input" required>${opt(clients.map((c) => [c.code, `${c.name} · ${c.code}`]), t.clientCode, 'Pilih client…')}</select><p class="hint">Dari Master Data Client Finance 1.0 (hanya client aktif). Calon klien baru ditambahkan Super Admin di Master Client.</p></div>
        <div data-field><label class="label" for="tf-cat">Kategori klien <span class="req">*</span></label><select id="tf-cat" class="input" required>${opt(CLIENT_CATEGORIES, t.category, 'Pilih kategori…')}</select></div>
        <div data-field><label class="label" for="tf-dept">Departemen penanggung jawab <span class="req">*</span></label><select id="tf-dept" class="input" required ${depts.length === 1 ? 'disabled' : ''}>${opt(depts.map((d) => [d, DEPTS[d]]), t.dept || depts[0])}</select><p class="hint">Menentukan Lead penerima notifikasi dan staf yang bertugas.</p></div>
        <div data-field><label class="label" for="tf-src">Sumber informasi <span class="req">*</span></label><select id="tf-src" class="input" required>${opt(SOURCES, t.source, 'Pilih sumber…')}</select></div>
        <div data-field><label class="label" for="tf-info">Tanggal info diterima <span class="req">*</span></label><input id="tf-info" type="date" class="input" required max="${MOCK.today}" value="${esc(t.infoDate || MOCK.today)}"><p class="hint">Dasar SLA pengisian penilaian prioritas.</p></div>
        <div><label class="label" for="tf-val">Nilai perkiraan <span class="text-xs font-normal text-slate-500">opsional</span></label><input id="tf-val" inputmode="numeric" data-rp class="input num" value="${t.estValue ? rp(t.estValue) : ''}" placeholder="Rp 0"><p class="hint">Dipakai untuk skor prioritas otomatis.</p></div>
        <fieldset class="sm:col-span-2 rounded-xl border border-slate-200 p-4">
          <legend class="px-1 text-sm font-semibold text-slate-900">Jadwal tender</legend>
          <p class="text-xs text-slate-500">Semua opsional. Isi yang sudah diketahui; sisanya bisa dilengkapi belakangan lewat <b>Ubah jadwal</b> di detail tender.</p>
          <div class="mt-3 grid gap-4 sm:grid-cols-3">
            <div><label class="label" for="tf-prop">Submission deadline</label><input id="tf-prop" type="datetime-local" class="input" value="${esc(dtLocal(t.proposalDeadline))}"><p class="hint">Batas pengiriman proposal (WIB).</p></div>
            <div><label class="label" for="tf-survey">Tanggal site survey</label><input id="tf-survey" type="date" class="input" value="${esc(t.surveyDate || '')}" ${t.noSurvey ? 'disabled' : ''}><label class="mt-2 flex items-center gap-2 text-xs text-slate-600"><input id="tf-nosurvey" type="checkbox" class="rounded border-slate-300 text-brand-blue" ${t.noSurvey ? 'checked' : ''}>Tidak ada site survey</label></div>
            <div><label class="label" for="tf-aan">Tanggal aanwijzing</label><input id="tf-aan" type="date" class="input" value="${esc(t.aanwijzingDate || '')}"></div>
          </div>
        </fieldset>
        ${existing ? '' : '<div class="sm:col-span-2" id="tf-tor"></div>'}
        <div id="tf-sla" class="sm:col-span-2"></div>
      </div>`,
      onOpen(w) {
        if (!existing) dzTor = UI.dropzone(w.querySelector('#tf-tor'), { id: 'tor-file', label: 'File TOR / RFP (opsional, dapat ditambah setelah tender dibuat)', multiple: true, accept: ['pdf'], hint: 'PDF · maks. 10 MB per file' });
        if (!existing) w.querySelector('#tf-sla').innerHTML = `<div class="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50/60 px-4 py-3 text-sm text-blue-900">${UI.icon('info', 'w-4 h-4 mt-0.5 shrink-0')}<p>Setelah disimpan, lengkapi <b>penilaian prioritas</b> di detail tender (maks. H+${slaCfg('t_prioritas').days} hari kerja sejak info diterima). Skor dihitung otomatis lalu dibawa ke rapat Direksi untuk keputusan ikut / tidak ikut.</p></div>`;
        const ns = w.querySelector('#tf-nosurvey'); const sd = w.querySelector('#tf-survey');
        ns.addEventListener('change', () => { sd.disabled = ns.checked; if (ns.checked) sd.value = ''; });
      },
      onSubmit(form) {
        if (!UI.validateRequired(form)) return false;
        const g = (id) => form.querySelector(id).value.trim();
        const info = g('#tf-info');
        if (info > MOCK.today) { UI.fieldError(form.querySelector('#tf-info'), 'Tanggal info tidak boleh setelah hari ini'); return false; }
        const data = { name: g('#tf-name'), clientCode: g('#tf-client'), category: g('#tf-cat'), dept: form.querySelector('#tf-dept').value, source: g('#tf-src'), infoDate: info, proposalDeadline: fromLocal(g('#tf-prop')), surveyDate: g('#tf-survey'), noSurvey: form.querySelector('#tf-nosurvey').checked, aanwijzingDate: g('#tf-aan'), estValue: UI.rpDigits(g('#tf-val')) || null };
        if (existing) {
          const labels = { name: 'Nama tender', clientCode: 'Client', category: 'Kategori klien', dept: 'Departemen', source: 'Sumber informasi', infoDate: 'Tanggal info diterima', proposalDeadline: 'Submission deadline', surveyDate: 'Tanggal site survey', noSurvey: 'Site survey', aanwijzingDate: 'Tanggal aanwijzing', estValue: 'Nilai perkiraan' };
          const show = (k, v) => (k === 'clientCode' ? clientName(v) : k === 'dept' ? DEPTS[v] : k === 'estValue' ? (v ? rp(v) : '—') : k === 'noSurvey' ? (v ? 'Tidak ada' : 'Ada') : k.endsWith('Date') ? (v ? formatDate(v) : '—') : k === 'proposalDeadline' ? fmtDeadline(v) : v || '—');
          const changes = Object.keys(data).filter((k) => String(t[k] || '') !== String(data[k] || '')).map((k) => ({ field: labels[k], before: show(k, t[k]), after: show(k, data[k]) }));
          if (!changes.length) { UI.toast('Tidak ada perubahan.', { type: 'info' }); return true; }
          T.update(t.id, data, changes);
          UI.toast('Info tender diperbarui.');
          if (onSaved) onSaved(t.id);
        } else {
          data.torFiles = dzTor ? dzTor.files().map((f) => f.name) : [];
          const nt = T.create(data);
          UI.toast(`${nt.id} dicatat (status Input Detail). Lanjutkan penilaian prioritas.`);
          if (onSaved) onSaved(nt.id);
        }
        return true;
      },
    });
  }

  // Simulasi buka file (prototipe tidak menyimpan file sungguhan).
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-open-file]');
    if (!b) return;
    UI.toast(`Membuka ${b.dataset.openFile} (simulasi: file tersimpan terenkripsi, hanya untuk user berwenang).`, { type: 'info', title: 'Pratinjau dokumen' });
  });

  window.CRM = {
    DEPTS, DEPT_SHORT, CLIENT_CATEGORIES, PROJECT_CATEGORIES, SOURCES, DOC_GROUPS, CHANNELS, ASPECTS, DOC_TYPES, REVIEWER_TITLES,
    TENDER_STATUS, TENDER_CLOSED, SPK_STATUS, SPK_LOCKED,
    slaCfg, deadline, slaState, slaChip, fmtDeadline, subWorkdays, isDateTime,
    levelOf, deptOf, leadRole, stafRole, viewDepts, multiDept, canView, visible, can, tenderLocked, spkLocked,
    tender, spk, clientName, reviewer, userName, leadName,
    PRIORITY_CRITERIA, PRIORITY_LEVELS, priorityAuto, priorityScore,
    propItemDue, checklistSummary, propReviewOk, tenderTasks, tenderPhase,
    round, version, roundPoints, roundComplete, roundMismatch, readyForFinal, defaultReviewers, pointsFor, spkTasks, spkPhase,
    slaSummary, slaPill, tenderReport, spkReport, docNoTaken,
    T, S, Finance, V, syncReminders, last,
    forms: { tender: tenderForm, opt, dtLocal, fromLocal, deptOptions },
  };
  try { syncReminders(); } catch (e) { /* pengingat tidak boleh menghentikan halaman */ }
})();
