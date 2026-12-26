import { BALANCE } from "../config/balance.js";

/**
 * Deep-clone helper with structuredClone and JSON fallback.
 */
export function cloneState(obj) {
  if (typeof structuredClone === "function") {
    return structuredClone(obj);
  }
  return JSON.parse(JSON.stringify(obj));
}

export function clamp(val, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Math.round(val)));
}

export function getActForDay(day) {
  if (day <= 10) return 1;
  if (day <= 20) return 2;
  return 3;
}

export function getActLabel(day) {
  const act = getActForDay(day);
  return BALANCE.ACTS[act]?.name || `Act ${act}`;
}

export function getSectorConfig(sectorId) {
  return BALANCE.SECTORS[sectorId] || BALANCE.SECTORS[BALANCE.DEFAULT_SECTOR];
}

export function getStorageKey(sectorId) {
  if (!sectorId || sectorId === BALANCE.DEFAULT_SECTOR) {
    return BALANCE.STORAGE_KEY;
  }
  return `${BALANCE.STORAGE_KEY}_${sectorId}`;
}

/**
 * Select a scenario matching the current sector and Act while avoiding consecutive repeats.
 */
export function pickScenarioForDay(day, scenarios, recentScenarioIds = [], sector = BALANCE.DEFAULT_SECTOR) {
  if (!Array.isArray(scenarios) || scenarios.length === 0) return null;

  const sectorPool = scenarios.filter(s => (s.sector || BALANCE.DEFAULT_SECTOR) === sector);
  const basePool = sectorPool.length > 0 ? sectorPool : scenarios;

  const act = getActForDay(day);
  const actPool = basePool.filter(s => s.act === act);
  const pool = actPool.length > 0 ? actPool : basePool;

  const lastId = recentScenarioIds.length > 0 ? recentScenarioIds[recentScenarioIds.length - 1] : null;
  const recentSet = new Set(recentScenarioIds);

  const fresh = pool.filter(s => !recentSet.has(s.id) && s.id !== lastId);
  if (fresh.length > 0) {
    return fresh[Math.floor(Math.random() * fresh.length)];
  }

  const nonConsecutive = pool.filter(s => s.id !== lastId);
  const candidates = nonConsecutive.length > 0 ? nonConsecutive : pool;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

export function createInitialState(scenarios = [], sector = BALANCE.DEFAULT_SECTOR) {
  const sectorCfg = getSectorConfig(sector);
  const firstScenario = pickScenarioForDay(1, scenarios, [], sectorCfg.id);
  return {
    sector: sectorCfg.id,
    day: 1,
    metrics: cloneState(BALANCE.INITIAL_METRICS),
    lastDelta: { uptime: 0, trust: 0, morale: 0, budget: 0 },
    techDebt: BALANCE.INITIAL_TECH_DEBT,
    rankPoints: 0,
    stats: { rcaCount: 0, backlogCount: 0, cancelledPendingCount: 0 },
    currentScenarioId: firstScenario ? firstScenario.id : null,
    recentScenarioIds: firstScenario ? [firstScenario.id] : [],
    rcaDone: false,
    pendingEffects: [],
    history: [
      {
        day: 1,
        uptime: BALANCE.INITIAL_METRICS.uptime,
        trust: BALANCE.INITIAL_METRICS.trust,
        morale: BALANCE.INITIAL_METRICS.morale
      }
    ],
    logs: [
      {
        day: 1,
        type: "info",
        text: `VICE COMMAND [${sectorCfg.badge}] aktif. Simulasi krisis 30 hari resmi dimulai.`
      }
    ],
    lastDelayedAlert: null,
    gameOver: false,
    victory: false,
    endReason: ""
  };
}

export function loadSavedState(scenarios = [], sector = BALANCE.DEFAULT_SECTOR) {
  const key = getStorageKey(sector);
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object" && parsed.metrics) {
        parsed.sector = parsed.sector || sector;
        if (!Array.isArray(parsed.pendingEffects)) {
          parsed.pendingEffects = Array.isArray(parsed.delayedQueue) ? parsed.delayedQueue : [];
        }
        if (!Array.isArray(parsed.recentScenarioIds)) {
          parsed.recentScenarioIds = parsed.currentScenarioId ? [parsed.currentScenarioId] : [];
        }
        if (typeof parsed.rankPoints !== "number") parsed.rankPoints = (parsed.day - 1) * 15;
        if (!parsed.stats) parsed.stats = { rcaCount: 0, backlogCount: 0, cancelledPendingCount: 0 };
        if (!parsed.currentScenarioId && scenarios.length > 0) {
          const picked = pickScenarioForDay(parsed.day || 1, scenarios, parsed.recentScenarioIds, parsed.sector);
          parsed.currentScenarioId = picked ? picked.id : null;
        }
        return parsed;
      }
    }
  } catch (err) {
    console.warn("Gagal membaca localStorage:", err);
  }
  return createInitialState(scenarios, sector);
}

export function persistState(state) {
  try {
    localStorage.setItem(getStorageKey(state?.sector), JSON.stringify(state));
  } catch (err) {
    console.warn("Gagal menyimpan localStorage:", err);
  }
}

export function clearSavedState(sector = BALANCE.DEFAULT_SECTOR) {
  try {
    localStorage.removeItem(getStorageKey(sector));
  } catch (err) {
    console.warn("Gagal menghapus localStorage:", err);
  }
}

export function applyDelta(state, effects = {}, additive = false) {
  ["uptime", "trust", "morale"].forEach(key => {
    if (typeof effects[key] === "number") {
      state.metrics[key] = clamp(state.metrics[key] + effects[key], 0, 100);
      state.lastDelta[key] = additive ? (state.lastDelta[key] || 0) + effects[key] : effects[key];
    } else if (!additive) {
      state.lastDelta[key] = 0;
    }
  });

  if (typeof effects.budget === "number") {
    state.metrics.budget = Math.max(
      0,
      Math.min(BALANCE.MAX_BUDGET, Math.round(state.metrics.budget + effects.budget))
    );
    state.lastDelta.budget = additive ? (state.lastDelta.budget || 0) + effects.budget : effects.budget;
  } else if (!additive) {
    state.lastDelta.budget = 0;
  }
}

export function checkEndConditions(state) {
  const m = state.metrics;
  if (m.uptime <= 0) {
    state.gameOver = true;
    state.victory = false;
    state.endReason = "System Uptime & Integrity menyentuh 0%. Sistem digital nasional mengalami lumpuh total (Total Outage).";
    return true;
  }
  if (m.trust <= 0) {
    state.gameOver = true;
    state.victory = false;
    state.endReason = "Stakeholder & Political Trust menyentuh 0%. Mandat Anda dicabut dan proyek diambil alih komite darurat.";
    return true;
  }
  if (m.morale <= 0) {
    state.gameOver = true;
    state.victory = false;
    state.endReason = "Team Morale & Burnout menyentuh 0%. Eksodus massal tim teknis membuat operasional tidak dapat dilanjutkan.";
    return true;
  }
  if (m.budget <= 0) {
    state.gameOver = true;
    state.victory = false;
    state.endReason = "Budget & Runway habis (Rp 0). Infrastruktur cloud dan vendor dukungan darurat dihentikan.";
    return true;
  }
  return false;
}

export function getNearestPendingSummary(state) {
  const queue = Array.isArray(state.pendingEffects) ? state.pendingEffects : [];
  if (queue.length === 0) {
    return { count: 0, nearestTriggerDay: null, nearestTitle: null, daysUntil: null };
  }
  const sorted = [...queue].sort((a, b) => a.triggerDay - b.triggerDay);
  const nearest = sorted[0];
  return {
    count: queue.length,
    nearestTriggerDay: nearest.triggerDay,
    nearestTitle: nearest.title,
    daysUntil: Math.max(0, nearest.triggerDay - state.day)
  };
}

export function getRankInfo(rankPoints = 0) {
  const ranks = BALANCE.PM_RANKS || [];
  let current = ranks[0] || { minPoints: 0, icon: "🥉", name: "Warrior PM", color: "text-slate-300 border-white/20 bg-white/10" };
  let nextRank = null;
  for (let i = 0; i < ranks.length; i++) {
    if (rankPoints >= ranks[i].minPoints) {
      current = ranks[i];
      nextRank = ranks[i + 1] || null;
    }
  }
  return { current, nextRank, points: rankPoints };
}

export function getEarnedBadges(state) {
  const badges = [];
  const stats = state?.stats || {};
  if ((stats.rcaCount || 0) >= 3) badges.push("🔍 RCA Detective");
  if ((stats.backlogCount || 0) >= 2) badges.push("⚙️ Field Resolver");
  if ((stats.cancelledPendingCount || 0) >= 1) badges.push("🛡️ Risk Neutralizer");
  if ((state?.day || 1) >= 10 && (state?.techDebt ?? 100) <= 15) badges.push("🧹 Zero-Debt Master");
  if (state?.victory) {
    const budgetPct = Math.round((state.metrics.budget / BALANCE.MAX_BUDGET) * 100);
    const avg = (state.metrics.uptime + state.metrics.trust + state.metrics.morale + budgetPct) / 4;
    if (avg >= 70) badges.push("🏆 MVP 30-Day Survivor");
  }
  return badges;
}

export function clearFieldBacklogAction(state) {
  if (!state || state.gameOver || state.techDebt <= 0) {
    return { state, changed: false };
  }
  const next = cloneState(state);
  const reduced = Math.min(3, next.techDebt);
  next.techDebt = clamp(next.techDebt - reduced, 0, 100);
  next.rankPoints = (next.rankPoints || 0) + 12;
  next.stats = next.stats || { rcaCount: 0, backlogCount: 0, cancelledPendingCount: 0 };
  next.stats.backlogCount += 1;
  next.logs.unshift({
    day: next.day,
    type: "rca",
    text: `[FIELD BACKLOG] Menyelesaikan backlog lapangan (-${reduced}% risiko/debt, +12 Rank Pts).`
  });
  return { state: next, changed: true };
}

export function runRcaAction(state, scenario) {
  if (!scenario || !scenario.hasRCA || state.rcaDone || state.gameOver) {
    return { state, changed: false };
  }

  const next = cloneState(state);
  applyDelta(next, scenario.rcaCost || BALANCE.DEFAULT_RCA_COST);
  next.rcaDone = true;
  next.rankPoints = (next.rankPoints || 0) + 15;
  next.stats = next.stats || { rcaCount: 0, backlogCount: 0, cancelledPendingCount: 0 };
  next.stats.rcaCount += 1;

  next.logs.unshift({
    day: next.day,
    type: "rca",
    text: `[RCA SELESAI] "${scenario.title}" → Akar masalah berhasil diungkap.`
  });

  checkEndConditions(next);
  return { state: next, changed: true };
}

export function applyDecisionAction(state, scenario, choiceIndex, scenarios) {
  if (!scenario || state.gameOver) {
    return { state, event: "none" };
  }
  const choice = scenario.choices?.[choiceIndex];
  if (!choice) {
    return { state, event: "none" };
  }

  const next = cloneState(state);
  applyDelta(next, choice.effects || {});
  next.rankPoints = (next.rankPoints || 0) + 18 + (choice.requiresRCA ? 12 : 0) + (choice.refactorTd ? 8 : 0);
  next.stats = next.stats || { rcaCount: 0, backlogCount: 0, cancelledPendingCount: 0 };

  if (typeof choice.effects?.techDebt === "number") {
    next.techDebt = clamp(next.techDebt + choice.effects.techDebt, 0, 100);
  }

  if (choice.refactorTd) {
    const tdReduction = typeof choice.refactorTd === "number" ? choice.refactorTd : 10;
    next.techDebt = clamp(next.techDebt - Math.abs(tdReduction), 0, 100);
    next.logs.unshift({
      day: next.day,
      type: "rca",
      text: `[REFACTOR TD] Technical Debt berhasil ditekan sebesar ${Math.abs(tdReduction)}% (kini ${next.techDebt}%).`
    });
  }

  if (choice.cancelPending && next.pendingEffects.length > 0) {
    const sorted = [...next.pendingEffects].sort((a, b) => a.triggerDay - b.triggerDay);
    const cancelCount = choice.cancelPending === true ? sorted.length : Math.min(sorted.length, Number(choice.cancelPending) || 1);
    const cancelled = sorted.slice(0, cancelCount);
    next.pendingEffects = sorted.slice(cancelCount);
    next.stats.cancelledPendingCount += cancelled.length;
    next.rankPoints += cancelled.length * 10;
    next.logs.unshift({
      day: next.day,
      type: "rca",
      text: `[MITIGASI TUNDA] ${cancelled.length} risiko efek tunda berhasil dinetralkan sebelum meledak.`
    });
  }

  if (choice.delayed) {
    next.pendingEffects.push({
      triggerDay: next.day + choice.delayed.daysLater,
      title: choice.delayed.title,
      message: choice.delayed.message,
      effects: choice.delayed.effects
    });
  }

  next.logs.unshift({
    day: next.day,
    type: "decision",
    text: `[KEPUTUSAN] ${choice.log}`
  });

  if (checkEndConditions(next)) {
    return { state: next, event: "gameover" };
  }

  // Advance day
  next.day += 1;
  next.rcaDone = false;
  next.lastDelayedAlert = null;

  if (next.day > BALANCE.MAX_DAYS) {
    next.day = BALANCE.MAX_DAYS;
    next.gameOver = true;
    next.victory = true;
    next.rankPoints = (next.rankPoints || 0) + 150;
    next.endReason = "Luar biasa! Anda berhasil memimpin Command Room selama 30 hari penuh dan menstabilkan sistem digital nasional tanpa kolaps.";
    return { state: next, event: "victory" };
  }

  // Trigger due pending effects
  let delayedTriggered = false;
  const remaining = [];
  for (const item of next.pendingEffects) {
    if (item.triggerDay <= next.day) {
      applyDelta(next, item.effects || {}, true);
      next.lastDelayedAlert = `${item.title}: ${item.message}`;
      next.logs.unshift({
        day: next.day,
        type: "delayed",
        text: `[EFEK TUNDA] ${item.title} — ${item.message}`
      });
      delayedTriggered = true;
    } else {
      remaining.push(item);
    }
  }
  next.pendingEffects = remaining;

  // Passive Tech Debt drift
  if (next.techDebt >= BALANCE.TECH_DEBT_DRIFT_THRESHOLD && Math.random() < BALANCE.TECH_DEBT_DRIFT_CHANCE) {
    applyDelta(next, { uptime: BALANCE.TECH_DEBT_DRIFT_UPTIME_PENALTY }, true);
    next.logs.unshift({
      day: next.day,
      type: "warning",
      text: `[SYSTEM DRIFT] Tech Debt tinggi (${next.techDebt}%) menggerus Uptime (${BALANCE.TECH_DEBT_DRIFT_UPTIME_PENALTY}%).`
    });
  }

  next.history.push({
    day: next.day,
    uptime: next.metrics.uptime,
    trust: next.metrics.trust,
    morale: next.metrics.morale
  });

  const nextScenario = pickScenarioForDay(next.day, scenarios, next.recentScenarioIds, next.sector || BALANCE.DEFAULT_SECTOR);
  if (nextScenario) {
    next.currentScenarioId = nextScenario.id;
    next.recentScenarioIds = [...next.recentScenarioIds, nextScenario.id];
  }

  if (checkEndConditions(next)) {
    return { state: next, event: "gameover" };
  }
  return { state: next, event: delayedTriggered ? "delayed" : "next" };
}
