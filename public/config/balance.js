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
  }
};
