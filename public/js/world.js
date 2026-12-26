const WORLD_CONFIGS = {
  it_govtech: {
    title: "DATA CENTER & WAR ROOM NASIONAL",
    bg: "#090418",
    grid: "rgba(0, 240, 255, 0.08)",
    accent: "#00f0ff",
    secondary: "#ff2a85",
    avatarColor: "#00f0ff",
    avatarOutfit: "headset",
    zones: [
      { id: "auth", label: "SSO & AUTH", x: 130, y: 120, keywords: ["sso", "auth", "ikd", "ina"] },
      { id: "db", label: "CORE DATABASE", x: 320, y: 120, keywords: ["db", "deadlock", "etl", "coretax", "data"] },
      { id: "sec", label: "SOC & BSSN", x: 520, y: 120, keywords: ["credential", "ddos", "pdn", "tls", "audit"] },
      { id: "cloud", label: "CLOUD & 3T", x: 690, y: 120, keywords: ["cloud", "bts", "satria", "peak", "media"] }
    ]
  },
  mrt_transport: {
    title: "KORIDOR TEROWONGAN & STASIUN MRT",
    bg: "#08121e",
    grid: "rgba(56, 189, 248, 0.08)",
    accent: "#38bdf8",
    secondary: "#f59e0b",
    avatarColor: "#f59e0b",
    avatarOutfit: "hardhat",
    zones: [
      { id: "tunnel", label: "TEROWONGAN TBM", x: 130, y: 125, keywords: ["utility", "tunnel", "drainage", "phase2a", "heritage"] },
      { id: "signal", label: "PERSINYALAN CBTC", x: 325, y: 125, keywords: ["cbtc", "signal", "lrt", "whoosh"] },
      { id: "station", label: "STASIUN & GATE", x: 525, y: 125, keywords: ["land", "patimban", "commissioning", "mudik"] },
      { id: "reg", label: "POSKO KEMENHUB", x: 695, y: 125, keywords: ["kemenhub", "audit"] }
    ]
  },
  konstruksi_pupr: {
    title: "ZONA PROYEK KONSTRUKSI & PSN",
    bg: "#140e08",
    grid: "rgba(251, 146, 60, 0.08)",
    accent: "#fb923c",
    secondary: "#facc15",
    avatarColor: "#facc15",
    avatarOutfit: "hardhat",
    zones: [
      { id: "geotech", label: "FONDASI & TANAH", x: 130, y: 125, keywords: ["soil", "sumatera", "dam", "spillway"] },
      { id: "supply", label: "GUDANG BAJA & CRANE", x: 325, y: 125, keywords: ["steel", "k3", "ikn", "mut"] },
      { id: "contract", label: "PPK & BPKP", x: 525, y: 125, keywords: ["addendum", "bpkp", "audit"] },
      { id: "pho", label: "UJI BEBAN & PHO", x: 695, y: 125, keywords: ["pho", "load", "ebt", "plts"] }
    ]
  },
  kementerian_publik: {
    title: "POSKO KEMENTERIAN & LAYANAN 3T",
    bg: "#071513",
    grid: "rgba(16, 185, 129, 0.08)",
    accent: "#10b981",
    secondary: "#fbbf24",
    avatarColor: "#34d399",
    avatarOutfit: "blazer",
    zones: [
      { id: "kl", label: "KOORDINASI K/L", x: 130, y: 125, keywords: ["interministry", "dpr", "bpk", "ikn", "asn"] },
      { id: "field", label: "DAPUR MBG & PUSKESMAS", x: 325, y: 125, keywords: ["mbg", "sipgn", "satusehat", "pangan", "bulog"] },
      { id: "data", label: "DUKCAPIL & SPMB", x: 525, y: 125, keywords: ["dedup", "ppdb", "spmb", "operator"] },
      { id: "3t", label: "WILAYAH 3T", x: 695, y: 125, keywords: ["3t", "logistics", "rollout"] }
    ]
  }
};

export class SectorWorld {
  constructor(canvas, { onReachIssue, onReachBacklog } = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.onReachIssue = onReachIssue;
    this.onReachBacklog = onReachBacklog;

    this.sector = "it_govtech";
    this.player = { x: 80, y: 165, targetX: null, targetY: null, speed: 220, walkPhase: 0, facing: 1 };
    this.keys = new Set();
    this.issueNode = { x: 320, y: 125, label: "ISSUE", severity: "HIGH", active: true, pulse: 0, reached: false };
    this.backlogNode = { x: 600, y: 170, active: false, label: "BACKLOG" };
    this.time = 0;
    this.lastTs = 0;
    this.statusText = "Arahkan karakter ke ikon (!) untuk meninjau issue atau klik/tap peta.";

    this._bindEvents();
    this._loop = this._loop.bind(this);
    requestAnimationFrame(this._loop);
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
    this.sector = WORLD_CONFIGS[sector] ? sector : "it_govtech";
    const cfg = WORLD_CONFIGS[this.sector];

    if (scenario) {
      const haystack = `${scenario.id} ${scenario.channel} ${scenario.title}`.toLowerCase();
      let matchedZone = cfg.zones[0];
      for (const z of cfg.zones) {
        if (z.keywords.some(kw => haystack.includes(kw))) {
          matchedZone = z;
          break;
        }
      }
      this.issueNode = {
        x: matchedZone.x,
        y: matchedZone.y + 38,
        label: scenario.severity || "ISSUE",
        zoneLabel: matchedZone.label,
        severity: scenario.severity || "HIGH",
        active: true,
        reached: false
      };
      this.statusText = rcaDone
        ? `RCA selesai di zona ${matchedZone.label} — pilih solusi eksekutif!`
        : `Issue aktif di zona ${matchedZone.label} — jalan ke (!) atau pilih keputusan.`;
    } else {
      this.issueNode.active = false;
    }

    // Spawn walkable backlog node when techDebt >= 15
    if (techDebt >= 15) {
      const altZones = cfg.zones.filter(z => z.label !== this.issueNode.zoneLabel);
      const bz = altZones[techDebt % altZones.length] || cfg.zones[cfg.zones.length - 1];
      this.backlogNode = {
        x: bz.x,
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
    if (this.issueNode.active) {
      this.walkTo(this.issueNode.x, this.issueNode.y);
    }
  }

  walkToBacklog() {
    if (this.backlogNode.active) {
      this.walkTo(this.backlogNode.x, this.backlogNode.y);
    }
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

    // Check arrival at Issue
    if (this.issueNode.active && !this.issueNode.reached) {
      const dIssue = Math.hypot(this.player.x - this.issueNode.x, this.player.y - this.issueNode.y);
      if (dIssue < 26) {
        this.issueNode.reached = true;
        this.statusText = `Tiba di ${this.issueNode.zoneLabel}! Meninjau detail insiden...`;
        if (typeof this.onReachIssue === "function") this.onReachIssue();
      }
    }

    // Check arrival at Backlog
    if (this.backlogNode.active) {
      const dBacklog = Math.hypot(this.player.x - this.backlogNode.x, this.player.y - this.backlogNode.y);
      if (dBacklog < 24) {
        this.backlogNode.active = false;
        this.statusText = `Backlog di ${this.backlogNode.zoneLabel} dibereskan (-3% Tech Debt/Rework)!`;
        if (typeof this.onReachBacklog === "function") this.onReachBacklog();
      }
    }
  }

  _drawEnvironment(ctx, cfg) {
    const w = this.canvas.width;
    const h = this.canvas.height;

    ctx.fillStyle = cfg.bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle floor grid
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

    // Top environment header strip
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.fillRect(0, 0, w, 34);
    ctx.fillStyle = cfg.accent;
    ctx.font = "bold 11px 'JetBrains Mono', monospace";
    ctx.fillText(`◈ ${cfg.title}`, 14, 21);

    // Sector-specific ambient props
    if (this.sector === "mrt_transport") {
      // Tunnel track rails
      ctx.fillStyle = "rgba(56, 189, 248, 0.08)";
      ctx.fillRect(0, 44, w, 38);
      ctx.strokeStyle = "rgba(148, 163, 184, 0.45)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 56); ctx.lineTo(w, 56);
      ctx.moveTo(0, 70); ctx.lineTo(w, 70);
      ctx.stroke();

      // Animated MRT Train passing through tunnel
      const trainX = ((this.time * 95) % (w + 260)) - 240;
      ctx.fillStyle = "#0ea5e9";
      ctx.fillRect(trainX, 49, 210, 24);
      ctx.fillStyle = "#e0f2fe";
      for (let wx = 12; wx < 190; wx += 28) {
        ctx.fillRect(trainX + wx, 54, 18, 9);
      }
      ctx.fillStyle = "#f59e0b";
      ctx.fillRect(trainX + 204, 53, 6, 16);
    } else if (this.sector === "it_govtech") {
      // Blinking server racks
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
    } else if (this.sector === "konstruksi_pupr") {
      // Construction caution stripe & animated crane boom
      ctx.fillStyle = "rgba(250, 204, 21, 0.14)";
      ctx.fillRect(0, 44, w, 10);
      const boomX = 120 + Math.sin(this.time * 0.9) * 55;
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(40, 78);
      ctx.lineTo(boomX + 80, 50);
      ctx.stroke();
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(boomX + 60, 53);
      ctx.lineTo(boomX + 60, 76);
      ctx.stroke();
    } else if (this.sector === "kementerian_publik") {
      // Archipelago / 3T network arcs
      ctx.strokeStyle = "rgba(52, 211, 153, 0.3)";
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(130, 62);
      ctx.quadraticCurveTo(320, 42, 525, 62);
      ctx.quadraticCurveTo(610, 44, 695, 62);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Draw Zone Pads
    for (const z of cfg.zones) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.03)";
      ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(z.x - 74, z.y - 24, 148, 86, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "rgba(226, 232, 240, 0.78)";
      ctx.font = "bold 10px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(z.label, z.x, z.y - 8);
    }
    ctx.textAlign = "left";
  }

  _drawNodes(ctx) {
    // Issue Node (!)
    if (this.issueNode.active) {
      const pulse = 1 + Math.sin(this.time * 6) * 0.16;
      const color = this.issueNode.severity === "CRITICAL" ? "#ff2a85" : this.issueNode.severity === "HIGH" ? "#ff7b54" : "#00f0ff";

      ctx.save();
      ctx.translate(this.issueNode.x, this.issueNode.y);
      ctx.beginPath();
      ctx.arc(0, 0, 18 * pulse, 0, Math.PI * 2);
      ctx.fillStyle = `${color}33`;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = color;
      ctx.stroke();

      ctx.fillStyle = color;
      ctx.font = "bold 16px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(this.issueNode.reached ? "✓" : "!", 0, 1);
      ctx.restore();
    }

    // Backlog Node (wrench / gear)
    if (this.backlogNode.active) {
      const bob = Math.sin(this.time * 4) * 2.5;
      ctx.save();
      ctx.translate(this.backlogNode.x, this.backlogNode.y + bob);
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(16, 185, 129, 0.2)";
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

  _drawPlayer(ctx, cfg) {
    const p = this.player;
    const isMoving = this.keys.size > 0 || p.targetX !== null;
    const bob = isMoving ? Math.abs(Math.sin(p.walkPhase)) * 3 : 0;

    ctx.save();
    ctx.translate(p.x, p.y - bob);

    // Ground shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
    ctx.beginPath();
    ctx.ellipse(0, 15 + bob, 11, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Body / vest
    ctx.fillStyle = cfg.avatarColor;
    ctx.beginPath();
    ctx.roundRect(-8, -4, 16, 15, 5);
    ctx.fill();

    // Head
    ctx.fillStyle = "#f8fafc";
    ctx.beginPath();
    ctx.arc(0, -11, 7, 0, Math.PI * 2);
    ctx.fill();

    // Sector-specific headgear
    if (cfg.avatarOutfit === "hardhat") {
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.arc(0, -13, 7.5, Math.PI, 0);
      ctx.fill();
    } else if (cfg.avatarOutfit === "headset") {
      ctx.strokeStyle = "#ff2a85";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -11, 8, Math.PI, 0);
      ctx.stroke();
    }

    // Commander tag
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 9px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    ctx.fillText("YOU", 0, -23);
    ctx.restore();
  }

  _loop(ts) {
    if (!this.lastTs) this.lastTs = ts;
    const dt = Math.min(0.05, (ts - this.lastTs) / 1000);
    this.lastTs = ts;

    this._update(dt);
    const cfg = WORLD_CONFIGS[this.sector];
    this._drawEnvironment(this.ctx, cfg);
    this._drawNodes(this.ctx);
    this._drawPlayer(this.ctx, cfg);

    // Bottom status overlay inside canvas
    this.ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
    this.ctx.fillRect(0, this.canvas.height - 22, this.canvas.width, 22);
    this.ctx.fillStyle = "#cbd5e1";
    this.ctx.font = "10px 'JetBrains Mono', monospace";
    this.ctx.fillText(this.statusText, 12, this.canvas.height - 8);

    requestAnimationFrame(this._loop);
  }
}
