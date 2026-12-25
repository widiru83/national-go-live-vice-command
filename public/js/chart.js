export function renderTrendChart(svgEl, state) {
  if (!svgEl) return;

  const w = 400;
  const h = 130;
  const padX = 10;
  const padY = 12;
  const plotW = w - padX * 2;
  const plotH = h - padY * 2;

  const hist = state.history && state.history.length > 0
    ? state.history
    : [{
        day: state.day,
        uptime: state.metrics.uptime,
        trust: state.metrics.trust,
        morale: state.metrics.morale
      }];

  const maxIdx = Math.max(1, hist.length - 1);
  const toX = idx => (hist.length === 1 ? padX : padX + (idx / maxIdx) * plotW);
  const toY = val => padY + ((100 - val) / 100) * plotH;

  let gridHtml = "";
  [0, 25, 50, 75, 100].forEach(level => {
    const y = toY(level);
    gridHtml += `<line x1="${padX}" y1="${y}" x2="${w - padX}" y2="${y}" stroke="rgba(255,255,255,0.08)" stroke-dasharray="4 4" stroke-width="1" />`;
    gridHtml += `<text x="0" y="${y + 3}" fill="rgba(255,255,255,0.35)" font-size="8" font-family="JetBrains Mono">${level}</text>`;
  });

  const buildSeries = (key, color) => {
    const pts = hist.map((p, i) => `${toX(i).toFixed(1)},${toY(p[key]).toFixed(1)}`).join(" ");
    const last = hist[hist.length - 1];
    const lx = toX(hist.length - 1);
    const ly = toY(last[key]);
    return `
      <polyline fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" points="${pts}" />
      <circle cx="${lx}" cy="${ly}" r="3.5" fill="${color}" stroke="#0b0318" stroke-width="1.5" />
    `;
  };

  svgEl.innerHTML =
    gridHtml +
    buildSeries("morale", "#ffb703") +
    buildSeries("trust", "#ff2a85") +
    buildSeries("uptime", "#00f0ff");
}
