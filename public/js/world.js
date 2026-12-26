const WORLD_CONFIGS = {
  it_govtech: {
    title: "DATA CENTER & WAR ROOM NASIONAL",
    bg: "#090418",
    grid: "rgba(0, 240, 255, 0.08)",
    accent: "#00f0ff",
    secondary: "#ff2a85",
    avatarColor: "#00f0ff",
    avatarTrim: "#ff2a85",
    avatarOutfit: "headset",
    team: [
      { role: "ARCH", zoneIdx: 1, shirt: "#a855f7", outfit: "glasses" },
      { role: "SOC", zoneIdx: 2, shirt: "#ff2a85", outfit: "headset" },
      { role: "OPS", zoneIdx: 3, shirt: "#10b981", outfit: "glasses" }
    ],
    zones: [
      { id: "auth", label: "SSO & AUTH", artifactIcon: "🔑", artifact: "SSO Spec", x: 130, y: 120 },
      { id: "db", label: "CORE DATABASE", artifactIcon: "📐", artifact: "ERD & ETL", x: 320, y: 120 },
      { id: "sec", label: "SOC & BSSN", artifactIcon: "🛡️", artifact: "Audit Log", x: 520, y: 120 },
      { id: "cloud", label: "CLOUD & 3T", artifactIcon: "🚀", artifact: "SLA Runbook", x: 690, y: 120 }
    ]
  },
  mrt_transport: {
    title: "KORIDOR TEROWONGAN & STASIUN MRT",
    bg: "#08121e",
    grid: "rgba(56, 189, 248, 0.08)",
    accent: "#38bdf8",
    secondary: "#f59e0b",
    avatarColor: "#f59e0b",
    avatarTrim: "#38bdf8",
    avatarOutfit: "hardhat",
    team: [
      { role: "TBM", zoneIdx: 0, shirt: "#fb923c", outfit: "hardhat" },
      { role: "CBTC", zoneIdx: 1, shirt: "#38bdf8", outfit: "glasses" },
      { role: "K3", zoneIdx: 3, shirt: "#facc15", outfit: "hardhat" }
    ],
    zones: [
      { id: "tunnel", label: "TEROWONGAN TBM", artifactIcon: "🚇", artifact: "DED & GPR", x: 130, y: 125 },
      { id: "signal", label: "PERSINYALAN CBTC", artifactIcon: "🚦", artifact: "CBTC Log", x: 325, y: 125 },
      { id: "station", label: "STASIUN & GATE", artifactIcon: "🎫", artifact: "Tarif & Gate", x: 525, y: 125 },
      { id: "reg", label: "POSKO KEMENHUB", artifactIcon: "🦺", artifact: "Izin Kelaikan", x: 695, y: 125 }
    ]
  },
  konstruksi_pupr: {
    title: "ZONA PROYEK KONSTRUKSI & PSN",
    bg: "#140e08",
    grid: "rgba(251, 146, 60, 0.08)",
    accent: "#fb923c",
    secondary: "#facc15",
    avatarColor: "#facc15",
    avatarTrim: "#fb923c",
    avatarOutfit: "hardhat",
    team: [
      { role: "GEO", zoneIdx: 0, shirt: "#f97316", outfit: "hardhat" },
      { role: "K3", zoneIdx: 1, shirt: "#ef4444", outfit: "hardhat" },
      { role: "QS", zoneIdx: 2, shirt: "#38bdf8", outfit: "glasses" }
    ],
    zones: [
      { id: "geotech", label: "FONDASI & TANAH", artifactIcon: "🪨", artifact: "Uji CPT", x: 130, y: 125 },
      { id: "supply", label: "GUDANG BAJA & CRANE", artifactIcon: "🏗️", artifact: "Izin K3", x: 325, y: 125 },
      { id: "contract", label: "PPK & BPKP", artifactIcon: "📋", artifact: "CCO & BoQ", x: 525, y: 125 },
      { id: "pho", label: "UJI BEBAN & PHO", artifactIcon: "🌉", artifact: "Berita PHO", x: 695, y: 125 }
    ]
  },
  kementerian_publik: {
    title: "POSKO KEMENTERIAN & LAYANAN 3T",
    bg: "#071513",
    grid: "rgba(16, 185, 129, 0.08)",
    accent: "#10b981",
    secondary: "#fbbf24",
    avatarColor: "#34d399",
    avatarTrim: "#fbbf24",
    avatarOutfit: "blazer",
    team: [
      { role: "K/L", zoneIdx: 0, shirt: "#fbbf24", outfit: "blazer" },
      { role: "SPPG", zoneIdx: 1, shirt: "#10b981", outfit: "glasses" },
      { role: "DATA", zoneIdx: 2, shirt: "#38bdf8", outfit: "glasses" }
    ],
    zones: [
      { id: "kl", label: "KOORDINASI K/L", artifactIcon: "⚖️", artifact: "SEB / Juknis", x: 130, y: 125 },
      { id: "field", label: "DAPUR MBG & PUSKESMAS", artifactIcon: "📦", artifact: "SOP & Mutu", x: 325, y: 125 },
      { id: "data", label: "DUKCAPIL & SPMB", artifactIcon: "🗂️", artifact: "Data NIK", x: 525, y: 125 },
      { id: "3t", label: "WILAYAH 3T", artifactIcon: "🏛️", artifact: "BAST 3T", x: 695, y: 125 }
    ]
  }
};

// Explicit 50-scenario mapping: every single scenario has a tailored 2D environment, zone, and artifact
const SCENARIO_SCENE_MAP = {
  // IT / GOVTECH (19)
  sso_bottleneck: { env: "datacenter", zoneIdx: 0, artifact: "Redis Token Spec" },
  dns_propagation_drift: { env: "soc_cyber", zoneIdx: 0, artifact: "DNS TTL Record" },
  sudden_feature_request: { env: "datacenter", zoneIdx: 3, artifact: "Change Freeze Doc" },
  legacy_etl_mismatch: { env: "datacenter", zoneIdx: 1, artifact: "Schema Validator" },
  media_viral_hoax: { env: "datacenter", zoneIdx: 3, artifact: "Public Status Page" },
  db_deadlock: { env: "datacenter", zoneIdx: 1, artifact: "Read-Replica Plan" },
  credential_leak: { env: "soc_cyber", zoneIdx: 2, artifact: "IAM Revoke Log" },
  cloud_vendor_outage: { env: "datacenter", zoneIdx: 3, artifact: "Multi-Zone DRC" },
  lead_engineer_burnout: { env: "datacenter", zoneIdx: 2, artifact: "Shift Roster" },
  tech_debt_refactor_sprint: { env: "datacenter", zoneIdx: 1, artifact: "Profiling Report" },
  ddos_attack: { env: "soc_cyber", zoneIdx: 2, artifact: "WAF Rate-Limit" },
  surprise_audit: { env: "datacenter", zoneIdx: 2, artifact: "Compliance Trail" },
  payment_gateway_timeout: { env: "datacenter", zoneIdx: 1, artifact: "Idempotency Key" },
  tls_cert_expiry_panic: { env: "soc_cyber", zoneIdx: 2, artifact: "DNS-01 TLS Cert" },
  national_peak_load: { env: "datacenter", zoneIdx: 3, artifact: "Pre-Warm Cache" },
  gov_coretax_migration: { env: "datacenter", zoneIdx: 1, artifact: "Faktur Queue Spec" },
  gov_ikd_ina_digital: { env: "datacenter", zoneIdx: 0, artifact: "IKD Biometric SSO" },
  gov_pdn_backup_uupdp: { env: "soc_cyber", zoneIdx: 2, artifact: "Air-Gapped Backup" },
  gov_bts_satria_3t: { env: "satellite_3t", zoneIdx: 3, artifact: "VSAT Failover" },

  // MRT & TRANSPORTASI (10)
  mrt_utility_clash: { env: "mrt_tunnel", zoneIdx: 0, artifact: "Peta Utilitas GPR" },
  mrt_land_acquisition: { env: "mrt_tunnel", zoneIdx: 2, artifact: "Berita Konsinyasi" },
  mrt_cbtc_signaling: { env: "mrt_tunnel", zoneIdx: 1, artifact: "CBTC Frequency Log" },
  mrt_tunnel_drainage: { env: "mrt_tunnel", zoneIdx: 0, artifact: "Sensor Sump-Pit" },
  mrt_kemenhub_audit: { env: "mrt_tunnel", zoneIdx: 3, artifact: "Sertifikat Kelaikan" },
  mrt_grand_commissioning: { env: "mrt_tunnel", zoneIdx: 2, artifact: "SOP Crowd Control" },
  mrt_lrt_whoosh_intermodal: { env: "intermodal_hub", zoneIdx: 1, artifact: "Feed GTFS Hub" },
  mrt_patimban_port_access: { env: "seaport", zoneIdx: 2, artifact: "Slot Gate Pelabuhan" },
  mrt_phase2a_heritage: { env: "mrt_tunnel", zoneIdx: 0, artifact: "Sensor Cagar Budaya" },
  mrt_mudik_nataru_surge: { env: "intermodal_hub", zoneIdx: 2, artifact: "Jadwal Loop-Line" },

  // KONSTRUKSI & PSN (10)
  konst_soft_soil: { env: "bridge_road", zoneIdx: 0, artifact: "Data Sondir CPT" },
  konst_steel_shortage: { env: "bridge_road", zoneIdx: 1, artifact: "Sertifikat TKDN" },
  konst_k3_incident: { env: "bridge_road", zoneIdx: 1, artifact: "Checklist Sling K3" },
  konst_addendum_escalation: { env: "bridge_road", zoneIdx: 2, artifact: "Formula CPA CCO" },
  konst_bpkp_audit: { env: "bridge_road", zoneIdx: 2, artifact: "As-Built & CCO" },
  konst_pho_load_test: { env: "bridge_road", zoneIdx: 3, artifact: "Berita Acara PHO" },
  konst_trans_sumatera_tol: { env: "bridge_road", zoneIdx: 0, artifact: "Desain PVD Gambut" },
  konst_ikn_basic_infra: { env: "ikn_city", zoneIdx: 1, artifact: "Master BIM 4D MUT" },
  konst_dam_spillway_rain: { env: "dam_reservoir", zoneIdx: 0, artifact: "SOP Spillway Waduk" },
  konst_ebt_plts_grid: { env: "solar_grid", zoneIdx: 3, artifact: "BESS Grid-Forming" },

  // PROGRAM KEMENTERIAN (11)
  kem_interministry_sync: { env: "ministry_3t", zoneIdx: 0, artifact: "Surat Edaran SEB" },
  kem_3t_logistics: { env: "ministry_3t", zoneIdx: 3, artifact: "Manifes Udara 3T" },
  kem_beneficiary_dedup: { env: "ministry_3t", zoneIdx: 2, artifact: "Padanan NIK DTKS" },
  kem_field_operator_readiness: { env: "ministry_3t", zoneIdx: 2, artifact: "Modul Bimtek SDM" },
  kem_dpr_bpk_hearing: { env: "ministry_3t", zoneIdx: 0, artifact: "Laporan RDP & BPK" },
  kem_national_rollout_peak: { env: "ministry_3t", zoneIdx: 3, artifact: "BAST Tutup Buku" },
  kem_mbg_sipgn_supply: { env: "mbg_health", zoneIdx: 1, artifact: "Checklist SPPG MBG" },
  kem_satusehat_coldchain: { env: "mbg_health", zoneIdx: 1, artifact: "Log Cold Chain" },
  kem_ppdb_spmb_surge: { env: "ministry_3t", zoneIdx: 2, artifact: "Matriks Zonasi" },
  kem_pangan_bulog_bapanas: { env: "mbg_health", zoneIdx: 1, artifact: "Data Tebus Pupuk" },
  kem_ikn_asn_relocation: { env: "ikn_city", zoneIdx: 0, artifact: "Sertifikat Hunian" },
gov_api_gateway_rate: { env: "datacenter", zoneIdx: 0, artifact: "API Rate Policy" },
  gov_cdn_cache_poison: { env: "soc_cyber", zoneIdx: 3, artifact: "CDN Cache Rules" },
  gov_sso_mobile_webview: { env: "datacenter", zoneIdx: 0, artifact: "OAuth2 PKCE Flow" },
  gov_log_storage_full: { env: "datacenter", zoneIdx: 2, artifact: "ILM Log Policy" },
  gov_queue_dlq_spike: { env: "datacenter", zoneIdx: 1, artifact: "Kafka DLQ Config" },
  gov_waf_false_positive: { env: "soc_cyber", zoneIdx: 2, artifact: "WAF Rule Tuning" },
  gov_db_index_bloat: { env: "datacenter", zoneIdx: 1, artifact: "DB Index Plan" },
  gov_zero_downtime_deploy: { env: "soc_cyber", zoneIdx: 2, artifact: "Blue-Green Runbook" },
  gov_dr_drill_failover: { env: "datacenter", zoneIdx: 3, artifact: "DRC RTO Report" },
  gov_multi_tenant_isolation: { env: "datacenter", zoneIdx: 1, artifact: "Tenant Bulkhead Spec" },
  gov_handover_bast_ops: { env: "datacenter", zoneIdx: 3, artifact: "BAST & SLA Doc" },
  mrt_soil_dewatering: { env: "mrt_tunnel", zoneIdx: 0, artifact: "Peta Dewatering" },
  mrt_traffic_diversion: { env: "mrt_tunnel", zoneIdx: 2, artifact: "Izin Andalalin" },
  mrt_tbm_cutterhead_wear: { env: "mrt_tunnel", zoneIdx: 0, artifact: "Log TBM Cutterhead" },
  mrt_depot_track_alignment: { env: "mrt_tunnel", zoneIdx: 2, artifact: "Geometri Wesel" },
  mrt_rolling_stock_customs: { env: "seaport", zoneIdx: 2, artifact: "Manifes Trainset" },
  mrt_noise_vibration_resident: { env: "mrt_tunnel", zoneIdx: 2, artifact: "Log Kebisingan AMDAL" },
  mrt_power_substation_trip: { env: "mrt_tunnel", zoneIdx: 1, artifact: "Kurva Gardu 1500V" },
  mrt_psd_door_sync: { env: "mrt_tunnel", zoneIdx: 2, artifact: "Log Sinkronisasi PSD" },
  mrt_afc_payment_tap: { env: "intermodal_hub", zoneIdx: 2, artifact: "Firmware AFC Tap" },
  mrt_ventilation_smoke_test: { env: "mrt_tunnel", zoneIdx: 3, artifact: "Sertifikat NFPA 130" },
  mrt_escalator_brake_check: { env: "mrt_tunnel", zoneIdx: 2, artifact: "Uji Beban Eskalator" },
  mrt_wayfinding_bilingual: { env: "intermodal_hub", zoneIdx: 2, artifact: "Standar Wayfinding" },
  mrt_radio_tetra_deadzone: { env: "mrt_tunnel", zoneIdx: 1, artifact: "Peta Sinyal TETRA" },
  mrt_wheel_rail_lubrication: { env: "mrt_tunnel", zoneIdx: 0, artifact: "Profil Aus Roda-Rel" },
  mrt_occ_failover_drill: { env: "mrt_tunnel", zoneIdx: 3, artifact: "SOP Backup OCC" },
  mrt_accessibility_disabilitas: { env: "mrt_tunnel", zoneIdx: 2, artifact: "Audit Aksesibilitas" },
  mrt_jaklingko_settlement: { env: "intermodal_hub", zoneIdx: 2, artifact: "Settlement JakLingko" },
  mrt_flood_gate_drill: { env: "mrt_tunnel", zoneIdx: 0, artifact: "Uji Flood Barrier" },
  mrt_predictive_maint_iot: { env: "mrt_tunnel", zoneIdx: 1, artifact: "Integrasi CMMS IoT" },
  mrt_emergency_evac_drill: { env: "mrt_tunnel", zoneIdx: 3, artifact: "Berita Acara Evakuasi" },
  konst_utility_relocation: { env: "bridge_road", zoneIdx: 0, artifact: "Gambar By-Pass Utilitas" },
  konst_batching_plant_delay: { env: "bridge_road", zoneIdx: 1, artifact: "Uji Slump & Silinder" },
  konst_precast_yard_space: { env: "bridge_road", zoneIdx: 1, artifact: "Jadwal Just-in-Time" },
  konst_amdal_dust_mud: { env: "bridge_road", zoneIdx: 1, artifact: "Checklist AMDAL" },
  konst_survey_benchmark_shift: { env: "bridge_road", zoneIdx: 0, artifact: "Koordinat RTK-GNSS" },
  konst_subcon_cashflow_gap: { env: "bridge_road", zoneIdx: 2, artifact: "Berita Acara Opname" },
  konst_formwork_shoring: { env: "bridge_road", zoneIdx: 1, artifact: "Scaffolding Tag K3" },
  konst_welding_ndt_fail: { env: "bridge_road", zoneIdx: 1, artifact: "Laporan Uji NDT" },
  konst_slope_landslide_risk: { env: "bridge_road", zoneIdx: 0, artifact: "Desain Soil Nailing" },
  konst_water_pipe_pressure: { env: "dam_reservoir", zoneIdx: 0, artifact: "Log Uji Hidrostatik" },
  konst_bim_clash_mep: { env: "ikn_city", zoneIdx: 1, artifact: "Model Clash BIM 3D" },
  konst_lightning_arrester: { env: "solar_grid", zoneIdx: 3, artifact: "Hasil Uji Grounding" },
  konst_tkdn_audit: { env: "bridge_road", zoneIdx: 2, artifact: "Sertifikat TKDN" },
  konst_asphalt_paving_rain: { env: "bridge_road", zoneIdx: 3, artifact: "Log Suhu Aspal" },
  konst_turbine_vibration: { env: "dam_reservoir", zoneIdx: 3, artifact: "Laser Alignment Log" },
  konst_smart_street_lighting: { env: "ikn_city", zoneIdx: 3, artifact: "Topologi LoRaWAN" },
  konst_final_retention_defect: { env: "bridge_road", zoneIdx: 3, artifact: "Berita Acara FHO" },
  konst_bridge_cable_tension: { env: "bridge_road", zoneIdx: 3, artifact: "Log Load-Cell Kabel" },
  konst_drainage_road_opening: { env: "bridge_road", zoneIdx: 3, artifact: "Desain Sodetan" },
  konst_om_training_handover: { env: "ikn_city", zoneIdx: 3, artifact: "Manual O&M Digital" },
  kem_dipa_revision_block: { env: "ministry_3t", zoneIdx: 0, artifact: "Revisi DIPA & KAK" },
  kem_mbg_local_farmer_mou: { env: "mbg_health", zoneIdx: 1, artifact: "Kontrak Koperasi MBG" },
  kem_satusehat_clinic_onboard: { env: "mbg_health", zoneIdx: 1, artifact: "Adaptor FHIR ICD-10" },
  kem_umkm_oss_nibmismatch: { env: "ministry_3t", zoneIdx: 2, artifact: "Kamus KBLI UMKM" },
  kem_scholarship_kip_verify: { env: "ministry_3t", zoneIdx: 2, artifact: "Validasi NIK-Rekening" },
  kem_pemda_spbe_interop: { env: "ministry_3t", zoneIdx: 0, artifact: "Konektor SPLP Daerah" },
  kem_mbg_food_safety_alert: { env: "mbg_health", zoneIdx: 1, artifact: "Audit Keamanan BPOM" },
  kem_disaster_emergency_log: { env: "ministry_3t", zoneIdx: 3, artifact: "SOP Logistik Darurat" },
  kem_customs_lartas_backlog: { env: "seaport", zoneIdx: 0, artifact: "Integrasi INSW-Lartas" },
  kem_vaccine_expiry_alert: { env: "mbg_health", zoneIdx: 1, artifact: "Logistik SMILE" },
  kem_labor_training_matching: { env: "ministry_3t", zoneIdx: 2, artifact: "Link & Match Industri" },
  kem_land_certificate_ptsl: { env: "ministry_3t", zoneIdx: 0, artifact: "Peta Tunggal PTSL" },
  kem_pnbp_reconcile_gap: { env: "datacenter", zoneIdx: 1, artifact: "Rekonsiliasi SIMPONI" },
  kem_cyber_ransom_threat: { env: "soc_cyber", zoneIdx: 2, artifact: "Laporan CSIRT & MFA" },
  kem_ombudsman_sla_review: { env: "ministry_3t", zoneIdx: 0, artifact: "Laporan SLA Publik" },
  kem_social_aid_post_office: { env: "satellite_3t", zoneIdx: 3, artifact: "Log Offline 3T" },
  kem_school_meal_audit_final: { env: "mbg_health", zoneIdx: 1, artifact: "QR Distribusi MBG" },
  kem_media_hoax_election_year: { env: "ministry_3t", zoneIdx: 0, artifact: "Siaran Pers Resmi" },
  kem_cross_border_trade_single: { env: "seaport", zoneIdx: 3, artifact: "Sertifikat e-Form D" },
};

export class SectorWorld {
  constructor(canvas, { onReachIssue, onReachBacklog } = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.onReachIssue = onReachIssue;
    this.onReachBacklog = onReachBacklog;

    this.sector = "it_govtech";
    this.envTheme = "datacenter";
    this.player = { x: 80, y: 165, targetX: null, targetY: null, speed: 220, walkPhase: 0, facing: 1 };
    this.npcs = [];
    this.keys = new Set();
    this.issueNode = { x: 320, y: 125, label: "ISSUE", severity: "HIGH", active: true, reached: false };
    this.backlogNode = { x: 600, y: 170, active: false, label: "BACKLOG" };
    this.rcaDone = false;
    this.particles = [];
    this.floatingTexts = [];
    this.time = 0;
    this.lastTs = 0;
    this.statusText = "Gerakkan PM ke (!) untuk meninjau issue & verifikasi artefak.";

    this._syncTeam();
    this._bindEvents();
    this._loop = this._loop.bind(this);
    requestAnimationFrame(this._loop);
  }

  _syncTeam() {
    const cfg = WORLD_CONFIGS[this.sector];
    this.npcs = cfg.team.map((member, i) => {
      const z = cfg.zones[member.zoneIdx] || cfg.zones[0];
      return { ...member, baseX: z.x - 40, x: z.x - 40, y: z.y + 52, phase: i * 1.7 };
    });
  }

  _bindEvents() {
    this.canvas.addEventListener("click", e => {
      const rect = this.canvas.getBoundingClientRect();
      const scaleX = this.canvas.width / rect.width;
      const scaleY = this.canvas.height / rect.height;
      const x = Math.max(30, Math.min(this.canvas.width - 30, (e.clientX - rect.left) * scaleX));
      const y = Math.max(58, Math.min(this.canvas.height - 26, (e.clientY - rect.top) * scaleY));
      this.walkTo(x, y);
    });

    window.addEventListener("keydown", e => {
      if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;
      const k = e.key.toLowerCase();
      if (["arrowup", "arrowdown", "arrowleft", "arrowright", "w", "a", "s", "d"].includes(k)) {
        this.keys.add(k);
        this.player.targetX = null;
        this.player.targetY = null;
      }
    });

    window.addEventListener("keyup", e => {
      this.keys.delete(e.key.toLowerCase());
    });
  }

  setScene({ sector, scenario, techDebt = 10, rcaDone = false }) {
    const nextSector = WORLD_CONFIGS[sector] ? sector : "it_govtech";
    const changedSector = nextSector !== this.sector;
    this.sector = nextSector;
    this.rcaDone = rcaDone;
    const cfg = WORLD_CONFIGS[this.sector];
    if (changedSector || this.npcs.length === 0) {
      this._syncTeam();
    }

    if (scenario) {
      const mapped = SCENARIO_SCENE_MAP[scenario.id];
      const zoneIdx = mapped ? mapped.zoneIdx : 0;
      const matchedZone = cfg.zones[zoneIdx] || cfg.zones[0];
      const artifactName = mapped?.artifact || matchedZone.artifact;
      this.envTheme = mapped?.env || "datacenter";

      this.issueNode = {
        x: matchedZone.x + 28,
        y: matchedZone.y + 46,
        label: scenario.severity || "ISSUE",
        zoneLabel: matchedZone.label,
        artifact: artifactName,
        channel: scenario.channel || "",
        severity: scenario.severity || "HIGH",
        active: true,
        reached: false
      };
      this.statusText = rcaDone
        ? `Artefak ${artifactName} terverifikasi di ${matchedZone.label} — pilih solusi!`
        : `Issue di ${matchedZone.label} (${artifactName}) — hampiri (!) bersama tim.`;
    } else {
      this.issueNode.active = false;
    }

    if (techDebt >= 15) {
      const altZones = cfg.zones.filter(z => z.label !== this.issueNode.zoneLabel);
      const bz = altZones[techDebt % altZones.length] || cfg.zones[cfg.zones.length - 1];
      this.backlogNode = {
        x: bz.x + 26,
        y: bz.y + 42,
        active: true,
        label: "BACKLOG",
        zoneLabel: bz.label
      };
    } else {
      this.backlogNode.active = false;
    }
  }

  walkTo(x, y) {
    this.player.targetX = x;
    this.player.targetY = y;
  }

  walkToIssue() {
    if (this.issueNode.active) this.walkTo(this.issueNode.x, this.issueNode.y);
  }

  walkToBacklog() {
    if (this.backlogNode.active) this.walkTo(this.backlogNode.x, this.backlogNode.y);
  }

  triggerCelebrate(text = "SOLVED!", color = "#00f0ff", atX = null, atY = null) {
    const cx = atX ?? (this.issueNode.active ? this.issueNode.x : this.player.x);
    const cy = atY ?? (this.issueNode.active ? this.issueNode.y : this.player.y);
    for (let i = 0; i < 22; i++) {
      const ang = (Math.PI * 2 * i) / 22 + Math.random() * 0.3;
      const spd = 45 + Math.random() * 95;
      this.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 20,
        life: 0.75 + Math.random() * 0.35,
        maxLife: 1.0,
        color: i % 3 === 0 ? "#fbbf24" : i % 2 === 0 ? "#ff2a85" : color,
        size: 2.5 + Math.random() * 2.5
      });
    }
    this.floatingTexts.push({ x: cx, y: cy - 18, text, color, life: 1.3, maxLife: 1.3 });
  }

  _update(dt) {
    this.time += dt;
    let dx = 0;
    let dy = 0;

    if (this.keys.has("arrowleft") || this.keys.has("a")) dx -= 1;
    if (this.keys.has("arrowright") || this.keys.has("d")) dx += 1;
    if (this.keys.has("arrowup") || this.keys.has("w")) dy -= 1;
    if (this.keys.has("arrowdown") || this.keys.has("s")) dy += 1;

    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;
      this.player.x += dx * this.player.speed * dt;
      this.player.y += dy * this.player.speed * dt;
      if (dx !== 0) this.player.facing = dx > 0 ? 1 : -1;
      this.player.walkPhase += dt * 12;
    } else if (this.player.targetX !== null && this.player.targetY !== null) {
      const tx = this.player.targetX - this.player.x;
      const ty = this.player.targetY - this.player.y;
      const dist = Math.hypot(tx, ty);
      if (dist < 6) {
        this.player.x = this.player.targetX;
        this.player.y = this.player.targetY;
        this.player.targetX = null;
        this.player.targetY = null;
      } else {
        this.player.x += (tx / dist) * this.player.speed * dt;
        this.player.y += (ty / dist) * this.player.speed * dt;
        if (Math.abs(tx) > 2) this.player.facing = tx > 0 ? 1 : -1;
        this.player.walkPhase += dt * 12;
      }
    }

    this.player.x = Math.max(28, Math.min(this.canvas.width - 28, this.player.x));
    this.player.y = Math.max(60, Math.min(this.canvas.height - 24, this.player.y));

    for (const npc of this.npcs) {
      npc.x = npc.baseX + Math.sin(this.time * 1.1 + npc.phase) * 10;
    }

    this.particles = this.particles.filter(pt => {
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 120 * dt;
      pt.life -= dt;
      return pt.life > 0;
    });

    this.floatingTexts = this.floatingTexts.filter(ft => {
      ft.y -= 26 * dt;
      ft.life -= dt;
      return ft.life > 0;
    });

    if (this.issueNode.active && !this.issueNode.reached) {
      const dIssue = Math.hypot(this.player.x - this.issueNode.x, this.player.y - this.issueNode.y);
      if (dIssue < 26) {
        this.issueNode.reached = true;
        this.statusText = `Tiba di ${this.issueNode.zoneLabel}! Artefak ${this.issueNode.artifact} siap ditinjau.`;
        if (typeof this.onReachIssue === "function") this.onReachIssue();
      }
    }

    if (this.backlogNode.active) {
      const dBacklog = Math.hypot(this.player.x - this.backlogNode.x, this.player.y - this.backlogNode.y);
      if (dBacklog < 24) {
        this.backlogNode.active = false;
        this.statusText = `Backlog di ${this.backlogNode.zoneLabel} dibereskan (-3% Tech Debt/Rework)!`;
        if (typeof this.onReachBacklog === "function") this.onReachBacklog();
      }
    }
  }

  _drawThemeBackdrop(ctx, w) {
    switch (this.envTheme) {
      case "mrt_tunnel":
      case "intermodal_hub": {
        ctx.fillStyle = "rgba(56, 189, 248, 0.08)";
        ctx.fillRect(0, 44, w, 38);
        ctx.strokeStyle = "rgba(148, 163, 184, 0.45)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, 56); ctx.lineTo(w, 56);
        ctx.moveTo(0, 70); ctx.lineTo(w, 70);
        ctx.stroke();
        const trainX = ((this.time * 95) % (w + 260)) - 240;
        ctx.fillStyle = this.envTheme === "intermodal_hub" ? "#e11d48" : "#0ea5e9";
        ctx.fillRect(trainX, 49, 210, 24);
        ctx.fillStyle = "#e0f2fe";
        for (let wx = 12; wx < 190; wx += 28) ctx.fillRect(trainX + wx, 54, 18, 9);
        ctx.fillStyle = "#f59e0b";
        ctx.fillRect(trainX + 204, 53, 6, 16);
        break;
      }
      case "seaport": {
        ctx.fillStyle = "rgba(14, 165, 233, 0.2)";
        ctx.fillRect(0, 42, w, 40);
        const shipX = 520 + Math.sin(this.time * 0.6) * 28;
        ctx.fillStyle = "#0284c7";
        ctx.fillRect(shipX, 50, 140, 24);
        ctx.fillStyle = "#f97316";
        ctx.fillRect(shipX + 20, 44, 24, 10);
        ctx.fillStyle = "#22c55e";
        ctx.fillRect(shipX + 50, 44, 24, 10);
        ctx.fillStyle = "#eab308";
        ctx.fillRect(shipX + 80, 44, 24, 10);
        break;
      }
      case "soc_cyber": {
        for (let rx = 80; rx < w; rx += 160) {
          const pulse = (Math.sin(this.time * 4 + rx) + 1) * 0.5;
          ctx.strokeStyle = `rgba(255, 42, 133, ${0.18 + pulse * 0.45})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(rx, 60, 14 + pulse * 8, 0, Math.PI * 2);
          ctx.stroke();
        }
        break;
      }
      case "satellite_3t": {
        const satX = 120 + ((this.time * 45) % (w - 200));
        ctx.fillStyle = "#38bdf8";
        ctx.fillRect(satX - 18, 52, 12, 8);
        ctx.fillRect(satX + 6, 52, 12, 8);
        ctx.fillStyle = "#f8fafc";
        ctx.fillRect(satX - 6, 50, 12, 12);
        ctx.strokeStyle = "rgba(0, 240, 255, 0.35)";
        ctx.beginPath();
        ctx.arc(satX, 66, 12 + (this.time * 18) % 16, 0.2, Math.PI - 0.2);
        ctx.stroke();
        break;
      }
      case "dam_reservoir": {
        ctx.fillStyle = "rgba(14, 165, 233, 0.24)";
        ctx.fillRect(0, 44, w * 0.55, 36);
        ctx.fillStyle = "#64748b";
        ctx.fillRect(w * 0.55, 42, 26, 40);
        ctx.fillStyle = "rgba(56, 189, 248, 0.35)";
        const flow = (this.time * 40) % 20;
        ctx.fillRect(w * 0.55 + 26 + flow, 56, 30, 10);
        break;
      }
      case "solar_grid": {
        for (let px = 60; px < w - 60; px += 90) {
          ctx.fillStyle = "#1d4ed8";
          ctx.strokeStyle = "#93c5fd";
          ctx.fillRect(px, 48, 42, 24);
          ctx.strokeRect(px, 48, 42, 24);
        }
        break;
      }
      case "ikn_city": {
        for (let tx = 80; tx < w - 80; tx += 120) {
          ctx.fillStyle = "rgba(16, 185, 129, 0.18)";
          ctx.fillRect(tx, 46, 32, 34);
          ctx.fillStyle = "#fbbf24";
          ctx.fillRect(tx + 8, 52, 5, 5);
          ctx.fillRect(tx + 19, 52, 5, 5);
        }
        break;
      }
      case "mbg_health": {
        for (let hx = 80; hx < w - 80; hx += 150) {
          ctx.fillStyle = "rgba(16, 185, 129, 0.2)";
          ctx.fillRect(hx, 46, 44, 32);
          ctx.fillStyle = "#34d399";
          ctx.fillRect(hx + 18, 51, 8, 22);
          ctx.fillRect(hx + 11, 58, 22, 8);
        }
        break;
      }
      case "bridge_road": {
        ctx.fillStyle = "rgba(250, 204, 21, 0.14)";
        ctx.fillRect(0, 44, w, 10);
        const boomX = 120 + Math.sin(this.time * 0.9) * 55;
        ctx.strokeStyle = "#facc15";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(40, 78);
        ctx.lineTo(boomX + 80, 50);
        ctx.stroke();
        break;
      }
      case "ministry_3t": {
        // Stylized Indonesian archipelago islands + active 3T route + moving pioneer plane
        const islands = [
          [75, 68, 42, 10], [160, 72, 55, 9], [280, 66, 38, 11],
          [385, 71, 48, 9], [520, 68, 44, 10], [665, 67, 56, 11]
        ];
        ctx.fillStyle = "rgba(16, 185, 129, 0.25)";
        ctx.strokeStyle = "rgba(52, 211, 153, 0.45)";
        ctx.lineWidth = 1;
        for (const [ix, iy, iw, ih] of islands) {
          ctx.beginPath();
          ctx.ellipse(ix, iy, iw, ih, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.strokeStyle = "rgba(251, 191, 36, 0.5)";
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(130, 64);
        ctx.quadraticCurveTo(320, 38, 525, 64);
        ctx.quadraticCurveTo(610, 40, 695, 64);
        ctx.stroke();
        ctx.setLineDash([]);
        // Moving pioneer plane along 3T corridor
        const planeX = 90 + ((this.time * 55) % (w - 160));
        ctx.fillStyle = "#fbbf24";
        ctx.beginPath();
        ctx.moveTo(planeX + 10, 50);
        ctx.lineTo(planeX - 6, 45);
        ctx.lineTo(planeX - 3, 50);
        ctx.lineTo(planeX - 6, 55);
        ctx.closePath();
        ctx.fill();
        break;
      }
      default: {
        for (let sx = 45; sx < w - 40; sx += 95) {
          ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
          ctx.strokeStyle = "rgba(0, 240, 255, 0.3)";
          ctx.fillRect(sx, 48, 38, 28);
          ctx.strokeRect(sx, 48, 38, 28);
          const blink = Math.sin(this.time * 5 + sx) > 0;
          ctx.fillStyle = blink ? "#00f0ff" : "#ff2a85";
          ctx.fillRect(sx + 6, 54, 5, 4);
          ctx.fillStyle = "#10b981";
          ctx.fillRect(sx + 15, 54, 5, 4);
        }
      }
    }
  }

  _drawEnvironment(ctx, cfg) {
    const w = this.canvas.width;
    const h = this.canvas.height;

    ctx.fillStyle = cfg.bg;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = cfg.grid;
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 42);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 42; y < h; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.fillRect(0, 0, w, 34);
    ctx.fillStyle = cfg.accent;
    ctx.font = "bold 11px 'JetBrains Mono', monospace";
    const chLabel = this.issueNode.channel ? ` · #${this.issueNode.channel}` : "";
    ctx.fillText(`◈ ${cfg.title} // ${this.envTheme.toUpperCase()}${chLabel}`, 14, 21);

    this._drawThemeBackdrop(ctx, w);

    for (const z of cfg.zones) {
      const isActiveZone = this.issueNode.active && this.issueNode.zoneLabel === z.label;
      ctx.fillStyle = isActiveZone ? "rgba(255, 255, 255, 0.06)" : "rgba(255, 255, 255, 0.03)";
      ctx.strokeStyle = isActiveZone ? cfg.accent : "rgba(255, 255, 255, 0.14)";
      ctx.lineWidth = isActiveZone ? 1.5 : 1;
      ctx.beginPath();
      ctx.roundRect(z.x - 76, z.y - 26, 152, 102, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "rgba(226, 232, 240, 0.9)";
      ctx.font = "bold 10px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(z.label, z.x, z.y - 10);

      const artName = isActiveZone && this.issueNode.artifact ? this.issueNode.artifact : z.artifact;
      ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
      ctx.beginPath();
      ctx.roundRect(z.x - 66, z.y - 2, 132, 18, 6);
      ctx.fill();
      ctx.fillStyle = isActiveZone && this.rcaDone ? "#34d399" : "#94a3b8";
      ctx.font = "9px 'JetBrains Mono', monospace";
      const mark = isActiveZone && this.rcaDone ? "✓" : "";
      ctx.fillText(`${z.artifactIcon} ${artName} ${mark}`.trim(), z.x, z.y + 10);
    }
    ctx.textAlign = "left";
  }

  _drawNodes(ctx) {
    if (this.issueNode.active) {
      const pulse = 1 + Math.sin(this.time * 6) * 0.16;
      const color = this.issueNode.severity === "CRITICAL" ? "#ff2a85" : this.issueNode.severity === "HIGH" ? "#ff7b54" : "#00f0ff";

      ctx.save();
      ctx.translate(this.issueNode.x, this.issueNode.y);
      ctx.beginPath();
      ctx.arc(0, 0, 16 * pulse, 0, Math.PI * 2);
      ctx.fillStyle = `${color}33`;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = color;
      ctx.stroke();

      ctx.fillStyle = color;
      ctx.font = "bold 15px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(this.issueNode.reached ? "✓" : "!", 0, 1);
      ctx.restore();
    }

    if (this.backlogNode.active) {
      const bob = Math.sin(this.time * 4) * 2.5;
      ctx.save();
      ctx.translate(this.backlogNode.x, this.backlogNode.y + bob);
      ctx.beginPath();
      ctx.arc(0, 0, 13, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(16, 185, 129, 0.22)";
      ctx.fill();
      ctx.strokeStyle = "#10b981";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = "#34d399";
      ctx.font = "bold 12px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("⚙", 0, 1);
      ctx.restore();
    }
  }

  _drawHuman(ctx, { x, y, shirt, trim, outfit, label, bob = 0, isPlayer = false, facing = 1 }) {
    ctx.save();
    ctx.translate(x, y - bob);

    ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
    ctx.beginPath();
    ctx.ellipse(0, 16 + bob, isPlayer ? 11 : 9, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#0f172a";
    ctx.fillRect(-5, 8, 4, 8);
    ctx.fillRect(1, 8, 4, 8);

    ctx.fillStyle = shirt;
    ctx.beginPath();
    ctx.roundRect(-8, -4, 16, 14, 4);
    ctx.fill();

    if (trim) {
      ctx.fillStyle = trim;
      ctx.fillRect(-2, -3, 4, 12);
    }

    ctx.fillStyle = "#fde68a";
    ctx.beginPath();
    ctx.arc(0, -11, 6.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#090214";
    ctx.fillRect(facing > 0 ? -2 : -5, -13, 7, 2.5);

    if (outfit === "hardhat") {
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.arc(0, -13, 7.5, Math.PI, 0);
      ctx.fill();
    } else if (outfit === "headset") {
      ctx.strokeStyle = "#ff2a85";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -11, 7.5, Math.PI, 0);
      ctx.stroke();
    } else if (outfit === "blazer") {
      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.arc(0, -14, 6.5, Math.PI, 0);
      ctx.fill();
    }

    ctx.fillStyle = isPlayer ? "#00f0ff" : "#cbd5e1";
    ctx.font = isPlayer ? "bold 9px 'JetBrains Mono', monospace" : "8px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    ctx.fillText(label, 0, -23);
    ctx.restore();
  }

  _drawTeamAndPlayer(ctx, cfg) {
    for (const npc of this.npcs) {
      const bob = Math.abs(Math.sin(this.time * 2.2 + npc.phase)) * 1.4;
      this._drawHuman(ctx, {
        x: npc.x,
        y: npc.y,
        shirt: npc.shirt,
        trim: "rgba(255,255,255,0.25)",
        outfit: npc.outfit,
        label: npc.role,
        bob,
        isPlayer: false,
        facing: this.player.x >= npc.x ? 1 : -1
      });
    }

    const p = this.player;
    const isMoving = this.keys.size > 0 || p.targetX !== null;
    const bob = isMoving ? Math.abs(Math.sin(p.walkPhase)) * 3 : 0;
    this._drawHuman(ctx, {
      x: p.x,
      y: p.y,
      shirt: cfg.avatarColor,
      trim: cfg.avatarTrim,
      outfit: cfg.avatarOutfit,
      label: "PM (YOU)",
      bob,
      isPlayer: true,
      facing: p.facing
    });
  }

  _loop(ts) {
    if (!this.lastTs) this.lastTs = ts;
    const dt = Math.min(0.05, (ts - this.lastTs) / 1000);
    this.lastTs = ts;

    this._update(dt);
    const cfg = WORLD_CONFIGS[this.sector];
    this._drawEnvironment(this.ctx, cfg);
    this._drawNodes(this.ctx);
    this._drawTeamAndPlayer(this.ctx, cfg);

    // Draw celebration particles & floating text
    for (const pt of this.particles) {
      this.ctx.save();
      this.ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      this.ctx.fillStyle = pt.color;
      this.ctx.beginPath();
      this.ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.restore();
    }
    for (const ft of this.floatingTexts) {
      this.ctx.save();
      this.ctx.globalAlpha = Math.min(1, Math.max(0, ft.life / ft.maxLife));
      this.ctx.font = "bold 12px 'JetBrains Mono', monospace";
      this.ctx.textAlign = "center";
      this.ctx.fillStyle = "#090214";
      this.ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
      this.ctx.fillStyle = ft.color;
      this.ctx.fillText(ft.text, ft.x, ft.y);
      this.ctx.restore();
    }

    this.ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
    this.ctx.fillRect(0, this.canvas.height - 22, this.canvas.width, 22);
    this.ctx.fillStyle = "#cbd5e1";
    this.ctx.font = "10px 'JetBrains Mono', monospace";
    this.ctx.fillText(this.statusText, 12, this.canvas.height - 8);

    requestAnimationFrame(this._loop);
  }
}
