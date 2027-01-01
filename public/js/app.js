import { BALANCE } from "../config/balance.js";
import { SFX, isAudioEnabled, toggleAudioEnabled } from "./audio.js";
import { renderTrendChart } from "./chart.js";
import {
  applyDecisionAction,
  clamp,
  clearFieldBacklogAction,
  clearSavedState,
  createInitialState,
  getActLabel,
  getEarnedBadges,
  getNearestPendingSummary,
  getRankInfo,
  getSectorConfig,
  loadSavedState,
  persistState,
  pickScenarioForDay,
  runRcaAction
} from "./engine.js";
import { SectorWorld } from "./world.js";

const ALLOWED_VICE_HOSTS = new Set([
  "vice-command.widirustudio.com",
  "vice-command-golive-83.web.app",
  "vice-command-golive-83.firebaseapp.com"
]);
const isViceEmbedded = (() => {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
})();
if (
  isViceEmbedded ||
  window.location.protocol === "file:" ||
  !ALLOWED_VICE_HOSTS.has(window.location.hostname)
) {
  document.body.innerHTML =
    '<div style="font-family:system-ui,sans-serif;max-width:520px;margin:80px auto;padding:24px;border:1px solid #334155;border-radius:10px;background:#0f172a;color:#f8fafc;">' +
    '<h2 style="margin:0 0 10px;font-size:20px;">Unauthorized Mirror / Framing Blocked</h2>' +
    '<p style="margin:0 0 16px;color:#cbd5e1;font-size:14px;line-height:1.5;">National Go-Live: Vice Command is only authorized to run from its official Firebase Hosting origin.</p>' +
    '<a href="https://vice-command.widirustudio.com/" style="color:#38bdf8;font-weight:700;text-decoration:none;">Open Official Vice Command →</a>' +
    "</div>";
  throw new Error("Unauthorized origin");
}

const SCENARIOS_VERSION = "2.0.0";
const ACTIVE_SECTOR_KEY = "vice_command_active_sector_v1";

let scenarios = [];
let state = null;
let world = null;

function getActiveSector() {
  try {
    return localStorage.getItem(ACTIVE_SECTOR_KEY) || BALANCE.DEFAULT_SECTOR;
  } catch {
    return BALANCE.DEFAULT_SECTOR;
  }
}

function setActiveSector(sectorId) {
  try {
    localStorage.setItem(ACTIVE_SECTOR_KEY, sectorId);
  } catch {
    // ignore storage errors
  }
}

function getCurrentScenario() {
  if (!scenarios.length) return null;
  const sector = state?.sector || BALANCE.DEFAULT_SECTOR;
  const found = scenarios.find(s => s.id === state.currentScenarioId && (s.sector || BALANCE.DEFAULT_SECTOR) === sector);
  if (found) return found;
  const picked = pickScenarioForDay(state.day, scenarios, state.recentScenarioIds, sector);
  if (picked) state.currentScenarioId = picked.id;
  return picked;
}

function getStatusColor(val) {
  if (val >= 65) return { text: "text-vice-cyan", bar: "from-cyan-400 to-vice-cyan" };
  if (val >= 35) return { text: "text-vice-amber", bar: "from-amber-400 to-vice-coral" };
  return { text: "text-vice-magenta", bar: "from-rose-500 to-vice-magenta" };
}

function render() {
  if (!state) return;

  const sectorCfg = getSectorConfig(state.sector);

  document.getElementById("day-counter").textContent = `${state.day} / ${BALANCE.MAX_DAYS}`;
  document.getElementById("act-label").textContent = `${sectorCfg.badge} · ${getActLabel(state.day)}`;

  const rankInfo = getRankInfo(state.rankPoints || 0);
  const rankBadge = document.getElementById("pm-rank-badge");
  if (rankBadge) {
    rankBadge.textContent = `${rankInfo.current.icon} ${rankInfo.current.name}`;
    rankBadge.className = `px-3 py-1.5 rounded-xl border text-xs font-mono font-bold tracking-wider ${rankInfo.current.color}`;
  }

  const budgetPct = Math.round((state.metrics.budget / BALANCE.MAX_BUDGET) * 100);
  const minMetric = Math.min(state.metrics.uptime, state.metrics.trust, state.metrics.morale, budgetPct);
  const badge = document.getElementById("overall-status-badge");
  const dot = document.getElementById("header-status-dot");

  if (minMetric >= 45) {
    badge.textContent = "STABLE";
    badge.className = "px-3 py-1.5 rounded-xl border text-xs font-mono font-bold tracking-wider bg-vice-cyan/15 border-vice-cyan/50 text-vice-cyan";
    dot.className = "w-3 h-3 rounded-full bg-vice-cyan animate-pulse";
  } else if (minMetric >= 25) {
    badge.textContent = "DEGRADED";
    badge.className = "px-3 py-1.5 rounded-xl border text-xs font-mono font-bold tracking-wider bg-vice-amber/15 border-vice-amber/50 text-vice-amber";
    dot.className = "w-3 h-3 rounded-full bg-vice-amber animate-pulse";
  } else {
    badge.textContent = "CRITICAL";
    badge.className = "px-3 py-1.5 rounded-xl border text-xs font-mono font-bold tracking-wider bg-vice-magenta/20 border-vice-magenta text-vice-magenta critical-pulse";
    dot.className = "w-3 h-3 rounded-full bg-vice-magenta animate-ping";
  }

  const cards = [
    { key: "uptime", label: sectorCfg.labels.uptime, icon: "⚡", valText: `${state.metrics.uptime}%`, pct: state.metrics.uptime, deltaFmt: d => `${d > 0 ? "+" : ""}${d}%` },
    { key: "trust", label: sectorCfg.labels.trust, icon: "🏛", valText: `${state.metrics.trust}%`, pct: state.metrics.trust, deltaFmt: d => `${d > 0 ? "+" : ""}${d}%` },
    { key: "morale", label: sectorCfg.labels.morale, icon: "👥", valText: `${state.metrics.morale}%`, pct: state.metrics.morale, deltaFmt: d => `${d > 0 ? "+" : ""}${d}%` },
    { key: "budget", label: sectorCfg.labels.budget, icon: "💰", valText: `Rp ${state.metrics.budget} Jt`, pct: budgetPct, deltaFmt: d => `${d > 0 ? "+" : ""}Rp ${d} Jt` }
  ];

  document.getElementById("metrics-grid").innerHTML = cards.map(c => {
    const delta = state.lastDelta[c.key] || 0;
    const colors = getStatusColor(c.pct);
    const deltaHtml = delta > 0
      ? `<span class="text-vice-cyan font-mono text-[11px] font-semibold">${c.deltaFmt(delta)}</span>`
      : delta < 0
        ? `<span class="text-vice-magenta font-mono text-[11px] font-semibold">${c.deltaFmt(delta)}</span>`
        : `<span class="text-slate-500 font-mono text-[11px]">—</span>`;

    return `
      <div class="vice-card rounded-2xl p-4 transition-all hover:border-white/25 ${c.pct < 25 ? "critical-pulse" : ""}">
        <div class="flex items-center justify-between text-xs text-slate-300">
          <span class="font-medium truncate pr-2">${c.icon} ${c.label}</span>
          ${deltaHtml}
        </div>
        <div class="mt-2 font-mono text-2xl font-bold ${colors.text}">${c.valText}</div>
        <div class="w-full h-2 bg-black/50 rounded-full mt-2.5 overflow-hidden border border-white/10">
          <div class="h-full bg-gradient-to-r ${colors.bar} transition-all duration-500" style="width: ${c.pct}%"></div>
        </div>
      </div>
    `;
  }).join("");

  const alertBanner = document.getElementById("delayed-alert-banner");
  if (state.lastDelayedAlert) {
    alertBanner.classList.remove("hidden");
    document.getElementById("delayed-alert-text").textContent = state.lastDelayedAlert;
  } else {
    alertBanner.classList.add("hidden");
  }

  document.getElementById("diag-debt-title").textContent = sectorCfg.labels.debt;
  document.getElementById("diag-error-title").textContent = sectorCfg.labels.error;
  document.getElementById("diag-tech-debt").textContent = `${state.techDebt}%`;
  document.getElementById("diag-debt-bar").style.width = `${state.techDebt}%`;
  const debtLabel = document.getElementById("diag-debt-label");
  debtLabel.textContent = state.techDebt >= 60 ? "HIGH" : state.techDebt >= 30 ? "MODERATE" : "LOW";
  debtLabel.className = `text-[10px] font-mono font-bold ${state.techDebt >= 60 ? "text-vice-magenta" : state.techDebt >= 30 ? "text-vice-coral" : "text-vice-cyan"}`;

  const estError = ((state.techDebt * 0.08) + ((100 - state.metrics.uptime) * 0.05)).toFixed(1);
  document.getElementById("diag-error-rate").textContent = `${estError}%`;
  document.getElementById("diag-error-bar").style.width = `${clamp(estError * 10, 4, 100)}%`;
  document.getElementById("diag-error-label").textContent = estError >= 5 ? "SPIKE" : estError >= 2.5 ? "ELEVATED" : "NORMAL";

  // Rank & Earned Badges in sidebar
  const rankPtsEl = document.getElementById("diag-rank-pts");
  const rankNextEl = document.getElementById("diag-rank-next");
  const badgesListEl = document.getElementById("diag-badges-list");
  if (rankPtsEl) rankPtsEl.textContent = `${rankInfo.points} pts`;
  if (rankNextEl) {
    rankNextEl.textContent = rankInfo.nextRank
      ? `Menuju ${rankInfo.nextRank.icon} ${rankInfo.nextRank.name} (${rankInfo.nextRank.minPoints} pts)`
      : "Tier Tertinggi Tercapai! 👑";
  }
  const earnedBadges = getEarnedBadges(state);
  if (badgesListEl) {
    badgesListEl.innerHTML = earnedBadges.length > 0
      ? earnedBadges.map(b => `<span class="px-2 py-0.5 rounded-md bg-vice-cyan/15 border border-vice-cyan/40 text-[10px] font-mono text-vice-cyan">${b}</span>`).join("")
      : `<span class="text-[10px] font-mono text-slate-500">Jalankan RCA &amp; selesaikan backlog untuk membuka medali.</span>`;
  }

  // PendingEffects summary in sidebar
  const pendingSummary = getNearestPendingSummary(state);
  const delayedCountEl = document.getElementById("diag-delayed-count");
  const delayedNearestEl = document.getElementById("diag-delayed-nearest");
  delayedCountEl.textContent = pendingSummary.count;
  delayedCountEl.className = `px-2.5 py-0.5 rounded-lg text-xs font-mono font-bold ${pendingSummary.count > 0 ? "bg-vice-magenta/25 text-vice-magenta border border-vice-magenta/50" : "bg-white/10 text-slate-200"}`;

  if (pendingSummary.count > 0) {
    const countdown = pendingSummary.daysUntil === 0
      ? "hari ini"
      : `${pendingSummary.daysUntil} hari lagi (Hari ${pendingSummary.nearestTriggerDay})`;
    delayedNearestEl.textContent = `Terdekat (${pendingSummary.count} antre): ${pendingSummary.nearestTitle} — ${countdown}`;
    delayedNearestEl.className = "text-[11px] font-mono text-vice-amber";
  } else {
    delayedNearestEl.textContent = "Terdekat: Tidak ada efek tunda terjadwal.";
    delayedNearestEl.className = "text-[11px] font-mono text-slate-400";
  }

  renderTrendChart(document.getElementById("trend-svg"), state);
  renderProjectJourney(sectorCfg);
  renderIncidentCard();

  if (world) {
    world.setScene({
      sector: state.sector,
      scenario: getCurrentScenario(),
      techDebt: state.techDebt,
      rcaDone: state.rcaDone
    });
    const backlogBtn = document.getElementById("world-go-backlog-btn");
    if (backlogBtn) {
      backlogBtn.classList.toggle("hidden", !world.backlogNode.active);
    }
  }

  document.getElementById("log-count").textContent = `${state.logs.length} entries`;
  document.getElementById("activity-log").innerHTML = state.logs.map(entry => {
    let bClass = "text-slate-300 border-white/15 bg-white/5";
    if (entry.type === "decision") bClass = "text-vice-cyan border-vice-cyan/40 bg-vice-cyan/10";
    if (entry.type === "rca") bClass = "text-emerald-300 border-emerald-400/40 bg-emerald-500/10";
    if (entry.type === "delayed" || entry.type === "warning") bClass = "text-vice-magenta border-vice-magenta/50 bg-vice-magenta/15";
    return `
      <div class="border-l-2 border-white/15 pl-3 py-0.5 space-y-1">
        <span class="inline-block px-1.5 py-0.5 rounded border text-[10px] font-bold ${bClass}">HARI ${entry.day}</span>
        <p class="text-slate-300 leading-relaxed">${entry.text}</p>
      </div>
    `;
  }).join("");

  renderEndGame();
}

function renderProjectJourney(sectorCfg) {
  const panel = document.getElementById("project-journey-panel");
  if (!panel || !BALANCE.PROJECT_PHASES) return;

  const phases = BALANCE.PROJECT_PHASES;
  const currentPhase = phases.find(p => state.day >= p.range[0] && state.day <= p.range[1]) || phases[0];
  const sectorArtifacts = BALANCE.SECTOR_ARTIFACTS?.[sectorCfg.id] || [];
  const currentArtifact = sectorArtifacts.find(a => a.phase === currentPhase.id) || sectorArtifacts[0];

  const stepsHtml = phases.map(p => {
    const done = state.day > p.range[1];
    const active = p.id === currentPhase.id;
    const pillClass = active
      ? "border-vice-cyan bg-vice-cyan/15 text-vice-cyan shadow-[0_0_12px_rgba(0,240,255,0.2)]"
      : done
        ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-300"
        : "border-white/10 bg-black/30 text-slate-400";
    return `
      <div class="rounded-xl border px-2.5 py-2 ${pillClass}">
        <div class="text-[10px] font-mono font-bold truncate">${done ? "✓ " : `${p.id}. `}${p.name}</div>
        <div class="text-[9px] font-mono opacity-80">Hari ${p.range[0]}–${p.range[1]}</div>
      </div>
    `;
  }).join("");

  const artifactsStrip = sectorArtifacts.map(a => {
    const isCurrent = a.phase === currentPhase.id;
    return `
      <div class="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-mono ${isCurrent ? "border-vice-amber/60 bg-vice-amber/15 text-vice-amber font-bold" : "border-white/10 bg-black/30 text-slate-400"}">
        <span>${a.icon}</span>
        <span>${a.name}</span>
      </div>
    `;
  }).join("");

  panel.innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div class="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
        <span class="text-vice-amber">🧭</span> Perjalanan Project &amp; Artefak (${sectorCfg.badge})
      </div>
      <span class="text-[10px] font-mono text-vice-cyan">Fase Aktif: ${currentPhase.name}</span>
    </div>
    <div class="grid grid-cols-2 sm:grid-cols-5 gap-2">
      ${stepsHtml}
    </div>
    ${currentArtifact ? `
      <div class="rounded-xl border border-vice-amber/35 bg-black/40 p-3 flex items-start gap-3">
        <span class="text-xl leading-none mt-0.5">${currentArtifact.icon}</span>
        <div class="space-y-0.5">
          <div class="text-xs font-mono font-bold text-vice-amber">Artefak Fase Ini: ${currentArtifact.name}</div>
          <p class="text-xs text-slate-300 leading-relaxed">${currentPhase.desc} <span class="text-slate-400">(${currentArtifact.tip})</span></p>
        </div>
      </div>
    ` : ""}
    <div class="flex flex-wrap gap-1.5 pt-0.5">
      ${artifactsStrip}
    </div>
  `;
}

function renderIncidentCard() {
  const container = document.getElementById("incident-card");
  const scenario = getCurrentScenario();
  if (!scenario) {
    container.innerHTML = `<div class="p-6 text-center font-mono text-xs text-vice-magenta">Gagal memuat skenario krisis.</div>`;
    return;
  }

  const sevStyles = {
    CRITICAL: "bg-vice-magenta/20 text-vice-magenta border-vice-magenta/60",
    HIGH: "bg-vice-coral/20 text-vice-coral border-vice-coral/60",
    MEDIUM: "bg-vice-cyan/15 text-vice-cyan border-vice-cyan/50"
  };

  const rcaCost = scenario.rcaCost || BALANCE.DEFAULT_RCA_COST;
  const rcaHtml = scenario.hasRCA ? (
    state.rcaDone
      ? `
        <div class="rounded-xl border border-vice-cyan/50 bg-vice-cyan/10 p-4 space-y-1 fade-in">
          <div class="text-[11px] font-mono font-bold text-vice-cyan uppercase tracking-wider">✓ Hasil Investigasi (Root Cause Analysis)</div>
          <p class="text-sm text-cyan-50 leading-relaxed">${scenario.rcaResult}</p>
        </div>
      `
      : `
        <div class="rounded-xl border border-dashed border-vice-cyan/45 bg-vice-cyan/5 p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div class="text-xs font-mono font-bold text-vice-cyan">Gejala Tampak Ambigu</div>
            <p class="text-xs text-slate-300 mt-0.5">Biaya RCA: Uptime ${rcaCost.uptime}%, Budget Rp ${rcaCost.budget} Jt.</p>
          </div>
          <button type="button" data-action="rca" class="px-3.5 py-2 rounded-xl bg-vice-cyan/15 hover:bg-vice-cyan/25 border border-vice-cyan/60 text-xs font-mono font-bold text-vice-cyan transition-all shrink-0 shadow-[0_0_12px_rgba(0,240,255,0.18)]">
            🔍 Jalankan Investigasi (RCA)
          </button>
        </div>
      `
  ) : "";

  const choicesHtml = scenario.choices.map((choice, idx) => {
    const locked = choice.requiresRCA && !state.rcaDone;
    if (locked) {
      return `
        <div class="w-full text-left p-3.5 rounded-xl border border-white/10 bg-black/30 opacity-55 cursor-not-allowed">
          <div class="flex items-center justify-between gap-2">
            <span class="text-sm font-medium text-slate-400">🔒 ${choice.label}</span>
            <span class="text-[10px] font-mono px-2 py-0.5 rounded bg-white/10 text-slate-300 shrink-0">PERLU RCA</span>
          </div>
          <p class="text-xs text-slate-500 mt-1">Buka akar masalah dengan tombol Investigasi (RCA) terlebih dahulu.</p>
        </div>
      `;
    }

    const badges = [];
    if (choice.requiresRCA) {
      badges.push('<span class="text-[10px] font-mono px-2 py-0.5 rounded-md bg-vice-cyan/20 border border-vice-cyan/50 text-vice-cyan shrink-0">SOLUSI RCA</span>');
    }
    if (choice.refactorTd) {
      const refactorLbl = getSectorConfig(state.sector).labels.refactorLabel;
      badges.push(`<span class="text-[10px] font-mono px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 shrink-0">${refactorLbl}</span>`);
    }
    if (choice.cancelPending) {
      badges.push('<span class="text-[10px] font-mono px-2 py-0.5 rounded-md bg-vice-amber/20 border border-vice-amber/50 text-vice-amber shrink-0">NETRALISIR TUNDA</span>');
    }

    return `
      <button type="button" data-choice-index="${idx}" class="w-full text-left p-3.5 rounded-xl border border-white/15 bg-black/40 hover:bg-white/10 hover:border-vice-cyan/60 transition-all group">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <span class="text-sm font-semibold text-white group-hover:text-vice-cyan transition-colors">${choice.label}</span>
          <div class="flex items-center gap-1.5">${badges.join("")}</div>
        </div>
        <p class="text-xs text-slate-400 mt-1">${choice.hint}</p>
      </button>
    `;
  }).join("");

  container.innerHTML = `
    <div class="px-5 py-3.5 border-b border-white/10 bg-black/40 flex flex-wrap items-center justify-between gap-2">
      <div class="flex items-center gap-2 font-mono text-xs text-slate-300">
        <span class="text-vice-magenta">#</span>
        <span class="font-bold text-white">${scenario.channel}</span>
        <span class="text-slate-500">•</span>
        <span class="text-slate-400">${scenario.sender}</span>
        <span class="text-slate-500">•</span>
        <span class="text-vice-cyan">ACT ${scenario.act || 1}</span>
      </div>
      <span class="px-2.5 py-0.5 rounded-md border text-[10px] font-mono font-bold tracking-wider ${sevStyles[scenario.severity] || sevStyles.MEDIUM}">${scenario.severity}</span>
    </div>
    <div class="p-5 space-y-5 fade-in">
      <div class="space-y-2">
        <h2 class="font-display text-lg sm:text-xl font-bold text-white leading-snug">${scenario.title}</h2>
        <p class="text-sm text-slate-300 leading-relaxed">${scenario.summary}</p>
      </div>
      ${rcaHtml}
      <div class="space-y-2.5 pt-1">
        <div class="text-[11px] font-mono font-bold text-slate-400 uppercase tracking-widest">Pilih Keputusan Eksekutif:</div>
        ${choicesHtml}
      </div>
    </div>
  `;
}

function renderEndGame() {
  const modal = document.getElementById("endgame-modal");
  if (!state.gameOver) {
    modal.classList.add("hidden");
    return;
  }
  modal.classList.remove("hidden");

  const badge = document.getElementById("endgame-badge");
  const title = document.getElementById("endgame-title");
  if (state.victory) {
    badge.textContent = "MISSION ACCOMPLISHED";
    badge.className = "inline-block px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold uppercase tracking-widest mb-2 bg-vice-cyan/20 text-vice-cyan border border-vice-cyan/50";
    title.textContent = "Stabilisasi 30 Hari Berhasil!";
  } else {
    badge.textContent = "SYSTEM COLLAPSE";
    badge.className = "inline-block px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold uppercase tracking-widest mb-2 bg-vice-magenta/20 text-vice-magenta border border-vice-magenta/60";
    title.textContent = "Komando Diambil Alih";
  }

  document.getElementById("endgame-day").textContent = `${state.day} / ${BALANCE.MAX_DAYS}`;
  document.getElementById("endgame-reason").textContent = state.endReason;
  document.getElementById("endgame-debt").textContent = `${state.techDebt}%`;

  const rankInfo = getRankInfo(state.rankPoints || 0);
  document.getElementById("endgame-rank").textContent = `${rankInfo.current.icon} ${rankInfo.current.name} (${rankInfo.points} pts)`;

  const endgameBadgesEl = document.getElementById("endgame-badges");
  if (endgameBadgesEl) {
    const earned = getEarnedBadges(state);
    endgameBadgesEl.innerHTML = earned.map(b => `<span class="px-2.5 py-1 rounded-lg bg-vice-amber/15 border border-vice-amber/40 text-[11px] font-mono font-semibold text-vice-amber">${b}</span>`).join("");
  }

  const budgetPct = Math.round((state.metrics.budget / BALANCE.MAX_BUDGET) * 100);
  const summary = [
    { lbl: "Uptime", val: `${state.metrics.uptime}%`, pct: state.metrics.uptime },
    { lbl: "Trust", val: `${state.metrics.trust}%`, pct: state.metrics.trust },
    { lbl: "Morale", val: `${state.metrics.morale}%`, pct: state.metrics.morale },
    { lbl: "Budget", val: `Rp ${state.metrics.budget}Jt`, pct: budgetPct }
  ];
  document.getElementById("endgame-metrics").innerHTML = summary.map(s => `
    <div class="bg-black/50 border border-white/10 rounded-xl p-2.5 text-center">
      <div class="text-[10px] font-mono text-slate-400 uppercase">${s.lbl}</div>
      <div class="text-sm font-mono font-bold ${getStatusColor(s.pct).text} mt-0.5">${s.val}</div>
    </div>
  `).join("");
}

function handlePerformRCA() {
  const scenario = getCurrentScenario();
  const res = runRcaAction(state, scenario);
  if (!res.changed) return;
  if (world) {
    world.walkToIssue();
    world.triggerCelebrate("✓ RCA VERIFIED +15", "#00f0ff");
  }
  SFX.rcaScan();
  state = res.state;
  if (state.gameOver) SFX.gameOver();
  persistState(state);
  render();
}

function handleChooseOption(choiceIndex) {
  const scenario = getCurrentScenario();
  const res = applyDecisionAction(state, scenario, choiceIndex, scenarios);
  if (res.event === "none") return;

  if (world) {
    world.walkToIssue();
    world.triggerCelebrate("★ SOLVED!", "#fbbf24");
  }
  SFX.click();
  state = res.state;

  if (res.event === "victory") SFX.victory();
  else if (res.event === "gameover") SFX.gameOver();
  else if (res.event === "delayed") SFX.delayedWarning();
  else SFX.incidentPing();

  persistState(state);
  render();
}

function openCatalogModal() {
  renderCatalogList();
  document.getElementById("catalog-modal").classList.remove("hidden");
}

function closeCatalogModal() {
  document.getElementById("catalog-modal").classList.add("hidden");
}

function renderCatalogList() {
  const listEl = document.getElementById("catalog-list");
  if (!listEl) return;

  const sectorFilter = document.getElementById("catalog-sector-filter")?.value || "all";
  const actFilter = document.getElementById("catalog-act-filter")?.value || "all";
  const query = (document.getElementById("catalog-search-input")?.value || "").trim().toLowerCase();

  const filtered = scenarios.filter(s => {
    const sec = s.sector || BALANCE.DEFAULT_SECTOR;
    if (sectorFilter !== "all" && sec !== sectorFilter) return false;
    if (actFilter !== "all" && String(s.act) !== actFilter) return false;
    if (query) {
      const hay = `${s.title} ${s.summary} ${s.channel} ${s.sender}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  if (filtered.length === 0) {
    listEl.innerHTML = `<div class="text-center py-8 font-mono text-xs text-slate-400">Tidak ada skenario yang cocok dengan filter tersebut.</div>`;
    return;
  }

  const sevBadge = {
    CRITICAL: "bg-vice-magenta/20 text-vice-magenta border-vice-magenta/50",
    HIGH: "bg-vice-coral/20 text-vice-coral border-vice-coral/50",
    MEDIUM: "bg-vice-cyan/15 text-vice-cyan border-vice-cyan/40"
  };

  listEl.innerHTML = filtered.map(s => {
    const secCfg = getSectorConfig(s.sector);
    const isCurrent = state && s.id === state.currentScenarioId && (state.sector || BALANCE.DEFAULT_SECTOR) === (s.sector || BALANCE.DEFAULT_SECTOR);
    return `
      <div class="rounded-xl border ${isCurrent ? "border-vice-cyan/60 bg-vice-cyan/5" : "border-white/10 bg-black/35"} p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="space-y-1 flex-1 min-w-0">
          <div class="flex items-center gap-2 flex-wrap font-mono text-[10px]">
            <span class="px-2 py-0.5 rounded bg-white/10 text-vice-cyan font-bold">${secCfg.badge}</span>
            <span class="px-2 py-0.5 rounded bg-white/5 text-slate-300">ACT ${s.act || 1}</span>
            <span class="px-2 py-0.5 rounded border ${sevBadge[s.severity] || sevBadge.MEDIUM} font-bold">${s.severity}</span>
            <span class="text-slate-400 truncate">#${s.channel}</span>
          </div>
          <div class="font-display text-sm font-bold text-white">${s.title}</div>
          <p class="text-xs text-slate-400 line-clamp-2">${s.summary}</p>
        </div>
        <button type="button" data-play-scenario="${s.id}"
          class="px-3 py-2 rounded-xl border border-vice-cyan/50 bg-vice-cyan/15 hover:bg-vice-cyan/25 text-xs font-mono font-bold text-vice-cyan shrink-0 transition-all">
          ${isCurrent ? "✓ Sedang Aktif" : "▶ Mainkan"}
        </button>
      </div>
    `;
  }).join("");
}

function jumpToScenario(scenarioId) {
  const target = scenarios.find(s => s.id === scenarioId);
  if (!target) return;

  const targetSector = target.sector || BALANCE.DEFAULT_SECTOR;
  setActiveSector(targetSector);
  state = loadSavedState(scenarios, targetSector);
  if (state.gameOver) {
    state = createInitialState(scenarios, targetSector);
  }
  state.currentScenarioId = target.id;
  state.rcaDone = false;
  state.recentScenarioIds = [...(state.recentScenarioIds || []), target.id].slice(-12);
  persistState(state);
  closeCatalogModal();
  SFX.incidentPing();
  render();
}

function openResetModal() {
  document.getElementById("reset-modal").classList.remove("hidden");
}

function closeResetModal() {
  document.getElementById("reset-modal").classList.add("hidden");
}

function confirmReset() {
  const sector = state?.sector || getActiveSector();
  clearSavedState(sector);
  state = createInitialState(scenarios, sector);
  persistState(state);
  closeResetModal();
  SFX.incidentPing();
  render();
}

function wireEvents() {
  document.getElementById("audio-toggle-btn").addEventListener("click", () => {
    const enabled = toggleAudioEnabled();
    document.getElementById("audio-icon").textContent = enabled ? "🔊" : "🔇";
    document.getElementById("audio-label").textContent = enabled ? "SFX ON" : "MUTED";
  });

  document.getElementById("catalog-open-btn")?.addEventListener("click", openCatalogModal);
  document.getElementById("catalog-close-btn")?.addEventListener("click", closeCatalogModal);
  document.getElementById("catalog-sector-filter")?.addEventListener("change", renderCatalogList);
  document.getElementById("catalog-act-filter")?.addEventListener("change", renderCatalogList);
  document.getElementById("catalog-search-input")?.addEventListener("input", renderCatalogList);
  document.getElementById("catalog-list")?.addEventListener("click", event => {
    const playBtn = event.target.closest("[data-play-scenario]");
    if (playBtn) jumpToScenario(playBtn.dataset.playScenario);
  });

  document.getElementById("world-go-issue-btn")?.addEventListener("click", () => {
    if (world) world.walkToIssue();
  });
  document.getElementById("world-go-backlog-btn")?.addEventListener("click", () => {
    if (world) world.walkToBacklog();
  });

  document.getElementById("reset-open-btn").addEventListener("click", openResetModal);
  document.getElementById("reset-cancel-btn").addEventListener("click", closeResetModal);
  document.getElementById("reset-confirm-btn").addEventListener("click", confirmReset);
  document.getElementById("endgame-restart-btn").addEventListener("click", confirmReset);

  document.getElementById("incident-card").addEventListener("click", event => {
    const rcaBtn = event.target.closest("[data-action='rca']");
    if (rcaBtn) {
      handlePerformRCA();
      return;
    }
    const choiceBtn = event.target.closest("[data-choice-index]");
    if (choiceBtn) {
      const idx = Number(choiceBtn.dataset.choiceIndex);
      if (!Number.isNaN(idx)) handleChooseOption(idx);
    }
  });
}

function startSplashScreen() {
  const splash = document.getElementById("splash-screen");
  if (!splash) return;
  const bar = document.getElementById("splash-progress");
  const countdown = document.getElementById("splash-countdown");
  const skipBtn = document.getElementById("splash-skip-btn");

  let remaining = 5;
  let closed = false;

  const dismiss = () => {
    if (closed) return;
    closed = true;
    clearInterval(timer);
    splash.classList.add("opacity-0", "pointer-events-none");
    setTimeout(() => splash.classList.add("hidden"), 500);
  };

  if (bar) {
    requestAnimationFrame(() => {
      bar.style.width = "100%";
      bar.style.transitionDuration = "5000ms";
    });
  }

  const timer = setInterval(() => {
    remaining -= 1;
    if (remaining <= 0) {
      dismiss();
    } else if (countdown) {
      countdown.textContent = `Memuat Command Room... ${remaining}s`;
    }
  }, 1000);

  skipBtn?.addEventListener("click", dismiss);
}

async function init() {
  startSplashScreen();
  wireEvents();
  const worldCanvas = document.getElementById("sector-world");
  if (worldCanvas) {
    world = new SectorWorld(worldCanvas, {
      onReachIssue: () => {
        SFX.incidentPing();
        const card = document.getElementById("incident-card");
        card?.classList.add("vice-card-cyan");
        setTimeout(() => card?.classList.remove("vice-card-cyan"), 900);
      },
      onReachBacklog: () => {
        const res = clearFieldBacklogAction(state);
        if (res.changed) {
          if (world) world.triggerCelebrate("-3% DEBT +12", "#34d399", world.player.x, world.player.y);
          SFX.rcaScan();
          state = res.state;
          persistState(state);
          render();
        }
      }
    });
  }
  try {
    const res = await fetch(`./data/scenarios.json?v=${encodeURIComponent(SCENARIOS_VERSION)}`, {
      cache: "no-cache"
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    scenarios = await res.json();
    const countBadge = document.getElementById("catalog-count-badge");
    const totalTitle = document.getElementById("catalog-total-title");
    if (countBadge) countBadge.textContent = String(scenarios.length);
    if (totalTitle) totalTitle.textContent = String(scenarios.length);
    state = loadSavedState(scenarios, getActiveSector());
    persistState(state);
    render();
  } catch (err) {
    console.error("Gagal memuat scenarios.json:", err);
    document.getElementById("incident-card").innerHTML = `
      <div class="p-6 text-center space-y-2">
        <div class="text-sm font-mono font-bold text-vice-magenta">Gagal Memuat Data Skenario</div>
        <p class="text-xs text-slate-400">Pastikan aplikasi dijalankan melalui web server statis (mis. Firebase Hosting atau local server).</p>
      </div>
    `;
  }
}

init();
