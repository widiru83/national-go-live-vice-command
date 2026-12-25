export const BALANCE = {
  STORAGE_KEY: "vice_command_state_v1",
  MAX_DAYS: 30,
  MAX_BUDGET: 1500, // Rp 1.500 Juta (1.5 Miliar)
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
  }
};
