export const BALANCE = {
  STORAGE_KEY: "vice_command_state_v1",
  MAX_DAYS: 30,
  MAX_BUDGET: 1500, // Rp 1.500 Juta (1.5 Miliar)
  DEFAULT_SECTOR: "it_govtech",
  INITIAL_METRICS: {
    uptime: 86,
    trust: 82,
    morale: 82,
    budget: 1500
  },
  INITIAL_TECH_DEBT: 10,
  TECH_DEBT_DRIFT_THRESHOLD: 55,
  TECH_DEBT_DRIFT_CHANCE: 0.35,
  TECH_DEBT_DRIFT_UPTIME_PENALTY: -3,
  DEFAULT_RCA_COST: { uptime: -2, budget: -25 },
  ACTS: {
    1: { name: "Act I: Stabilization", minDay: 1, maxDay: 10 },
    2: { name: "Act II: Escalation", minDay: 11, maxDay: 20 },
    3: { name: "Act III: National Peak", minDay: 21, maxDay: 30 }
  },
  SECTORS: {
    it_govtech: {
      id: "it_govtech",
      name: "Digital & GovTech Nasional",
      badge: "IT / GOVTECH",
      subtitle: "Stabilisasi Platform Digital Nasional 30 Hari",
      labels: {
        uptime: "System Uptime & Integrity",
        trust: "Stakeholder & Political Trust",
        morale: "Team Morale & Burnout",
        budget: "Budget & Runway",
        debt: "Technical Debt",
        error: "Error Rate (Est.)",
        rcaVerb: "Root Cause Analysis (RCA)",
        refactorLabel: "REFACTOR TD"
      }
    },
    mrt_transport: {
      id: "mrt_transport",
      name: "MRT & Transportasi Massal",
      badge: "MRT / TRANSIT",
      subtitle: "Konstruksi Terowongan, Persinyalan & Uji Operasi",
      labels: {
        uptime: "Kesiapan & Keselamatan Rel",
        trust: "Kepercayaan Publik & Kemenhub",
        morale: "Moral Tim & Kontraktor",
        budget: "Anggaran & Cashflow",
        debt: "Risiko Rework & Defect",
        error: "Deviasi Jadwal (Est.)",
        rcaVerb: "Investigasi Teknis Lapangan",
        refactorLabel: "PERBAIKI DEFECT"
      }
    },
    konstruksi_pupr: {
      id: "konstruksi_pupr",
      name: "Konstruksi & PSN Infrastruktur",
      badge: "KONSTRUKSI / PSN",
      subtitle: "Proyek Strategis Nasional, K3 & Serah Terima",
      labels: {
        uptime: "Kualitas Struktur & K3",
        trust: "Kepercayaan Pemilik & BPKP",
        morale: "Moral Pekerja & Subkon",
        budget: "Anggaran & Kontrak",
        debt: "Risiko Addendum & Rework",
        error: "Risiko Deviasi Mutu",
        rcaVerb: "Audit Teknis & Geoteknik",
        refactorLabel: "REMEDIASI MUTU"
      }
    },
    kementerian_publik: {
      id: "kementerian_publik",
      name: "Program Kementerian & Layanan Publik",
      badge: "KEMENTERIAN / K/L",
      subtitle: "Koordinasi Lintas K/L, Regulasi & Distribusi 3T",
      labels: {
        uptime: "Kesiapan Layanan & Kepatuhan",
        trust: "Kepercayaan Publik & Lintas K/L",
        morale: "Moral Aparatur & Pelaksana",
        budget: "Realisasi Anggaran (DIPA)",
        debt: "Backlog & Risiko Temuan",
        error: "Risiko Temuan Audit",
        rcaVerb: "Penelaahan Akar Masalah",
        refactorLabel: "BENAHI TATA KELOLA"
      }
    }
  },
  PROJECT_PHASES: [
    { id: 1, name: "Initiation", range: [1, 6], desc: "Menyamakan tujuan, mandat, dan pemangku kepentingan utama." },
    { id: 2, name: "Planning", range: [7, 12], desc: "Menyusun ruang lingkup, jadwal, anggaran, dan mitigasi risiko." },
    { id: 3, name: "Execution", range: [13, 20], desc: "Membangun sistem/fisik proyek bersama tim lintas fungsi." },
    { id: 4, name: "Monitoring & Audit", range: [21, 26], desc: "Menguji mutu, keamanan, kepatuhan, dan kesiapan operasional." },
    { id: 5, name: "Go-Live & Handover", range: [27, 30], desc: "Peluncuran penuh, stabilisasi puncak, dan serah terima resmi." }
  ],
  SECTOR_ARTIFACTS: {
    it_govtech: [
      { phase: 1, icon: "📜", name: "Project Charter & RACI", tip: "Menetapkan mandat resmi dan siapa penanggung jawab tiap keputusan." },
      { phase: 2, icon: "📐", name: "Architecture & API Spec", tip: "Cetak biru integrasi SSO, database, dan batas keamanan sistem." },
      { phase: 3, icon: "🧩", name: "CI/CD & Runbook Insiden", tip: "Panduan rilis aman dan langkah cepat pemulihan saat gangguan." },
      { phase: 4, icon: "🛡️", name: "UAT, PenTest & Audit Log", tip: "Bukti sistem lolos uji beban, keamanan siber, dan kepatuhan UU PDP." },
      { phase: 5, icon: "🚀", name: "BAST & SLA Operasional", tip: "Berita acara serah terima resmi dan target uptime pasca Go-Live." }
    ],
    mrt_transport: [
      { phase: 1, icon: "🗺️", name: "Feasibility Study & AMDAL", tip: "Kajian kelayakan koridor, dampak lingkungan, dan izin trase." },
      { phase: 2, icon: "🚇", name: "DED Terowongan & Peta Utilitas", tip: "Gambar kerja detail termasuk pemetaan pipa gas, air, dan kabel." },
      { phase: 3, icon: "🚦", name: "CBTC Signaling & Rolling Stock Log", tip: "Catatan uji persinyalan kereta dan kesiapan rangkaian di depo." },
      { phase: 4, icon: "🦺", name: "Sertifikat Kelaikan Kemenhub", tip: "Bukti lulus uji keselamatan, ventilasi terowongan, dan evakuasi." },
      { phase: 5, icon: "🎫", name: "Berita Acara Uji Operasi & Integrasi", tip: "Dokumen kesiapan operasi komersial dan tarif antar-moda." }
    ],
    konstruksi_pupr: [
      { phase: 1, icon: "📋", name: "Dokumen Kontrak & Pembebasan Lahan", tip: "Dasar hukum proyek, batas lahan, dan kesepakatan awal." },
      { phase: 2, icon: "🪨", name: "Laporan Geoteknik (CPT) & BoQ", tip: "Data kekuatan tanah, desain fondasi, dan rincian volume/biaya." },
      { phase: 3, icon: "🏗️", name: "Shop Drawing, Izin K3 & CCO", tip: "Gambar kerja lapangan, standar Zero Accident, dan catatan perubahan." },
      { phase: 4, icon: "🧪", name: "Hasil Uji Lab Mutu & Audit BPKP", tip: "Bukti uji tekan beton/baja dan kesesuaian volume fisik terpasang." },
      { phase: 5, icon: "🌉", name: "Sertifikat Uji Beban & PHO/FHO", tip: "Berita acara serah terima pertama setelah uji beban jembatan/jalan." }
    ],
    kementerian_publik: [
      { phase: 1, icon: "⚖️", name: "Regulasi / Surat Edaran Bersama", tip: "Payung hukum koordinasi lintas kementerian dan pemerintah daerah." },
      { phase: 2, icon: "🗂️", name: "Juknis, DIPA & Padanan Data NIK", tip: "Petunjuk teknis penyaluran, anggaran resmi, dan validasi penerima." },
      { phase: 3, icon: "📦", name: "SOP Lapangan & Logistik 3T", tip: "Standar operasional dapur/puskesmas dan jadwal kirim daerah terpencil." },
      { phase: 4, icon: "🔎", name: "Laporan Pengawasan & Audit BPK", tip: "Rekonsiliasi realisasi anggaran dan tindak lanjut temuan lapangan." },
      { phase: 5, icon: "🏛️", name: "BAST Nasional & Laporan RDP", tip: "Pertanggungjawaban resmi capaian program ke publik dan parlemen." }
    ]
  },
  PM_RANKS: [
    { minPoints: 0, icon: "🥉", name: "Warrior PM", color: "text-slate-300 border-white/20 bg-white/10" },
    { minPoints: 50, icon: "🥈", name: "Elite PM", color: "text-emerald-300 border-emerald-400/40 bg-emerald-500/15" },
    { minPoints: 120, icon: "🥇", name: "Master PM", color: "text-sky-300 border-sky-400/40 bg-sky-500/15" },
    { minPoints: 220, icon: "💎", name: "Grandmaster PM", color: "text-indigo-300 border-indigo-400/50 bg-indigo-500/20" },
    { minPoints: 350, icon: "⚡", name: "Epic Commander", color: "text-purple-300 border-purple-400/50 bg-purple-500/20" },
    { minPoints: 500, icon: "🔥", name: "Legend Director", color: "text-vice-amber border-vice-amber/60 bg-vice-amber/15" },
    { minPoints: 700, icon: "👑", name: "Mythic Architect", color: "text-vice-cyan border-vice-cyan/70 bg-vice-cyan/20" }
  ]
};
