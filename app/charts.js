// Hand-rolled SVG charts — no libraries, no external loads.
// All builders return SVG strings; views drop them into the page.
function polar(cx, cy, r, deg) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

function arcPath(cx, cy, r, startDeg, endDeg) {
  const [sx, sy] = polar(cx, cy, r, startDeg);
  const [ex, ey] = polar(cx, cy, r, endDeg);
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${sx.toFixed(2)} ${sy.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${ex.toFixed(2)} ${ey.toFixed(2)}`;
}

export function donutSVG(segments, size = 240) {
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 14;
  const stroke = 30;
  let angle = 0;
  const paths = segments
    .filter((s) => s.value > 0)
    .map((s) => {
      const sweep = (s.value / total) * 360;
      const gap = sweep > 4 ? 2 : 0;
      const d = arcPath(cx, cy, r, angle + gap / 2, angle + sweep - gap / 2);
      angle += sweep;
      return `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="${stroke}" stroke-linecap="butt"/>`;
    })
    .join('');
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Spending by category">${paths}</svg>`;
}

export function ringSVG(pct, size = 180) {
  const clamped = Math.max(0, Math.min(100, pct));
  const r = size / 2 - 12;
  const c = 2 * Math.PI * r;
  const filled = (clamped / 100) * c;
  const color = clamped >= 25 ? '#1E4D3B' : clamped >= 10 ? '#C08A2C' : '#C4573B';
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="${clamped}% of income left">
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="#E3DED0" stroke-width="16"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="16" stroke-linecap="round"
      stroke-dasharray="${filled.toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 ${size / 2} ${size / 2})"/>
  </svg>`;
}

export function barsSVG(series, width = 640, height = 260) {
  const padL = 8;
  const padB = 28;
  const padT = 12;
  const max = Math.max(...series.map((s) => Math.max(s.spent, s.income)), 1);
  const slot = (width - padL * 2) / series.length;
  const barW = Math.min(34, slot * 0.32);
  const plotH = height - padB - padT;
  const y = (v) => padT + plotH - (v / max) * plotH;
  const parts = series.map((s, i) => {
    const cx = padL + slot * i + slot / 2;
    const label = s.month.slice(5);
    return `<g>
      <rect x="${(cx - barW - 3).toFixed(1)}" y="${y(s.income).toFixed(1)}" width="${barW}" height="${(plotH - (y(s.income) - padT)).toFixed(1)}" rx="3" fill="#DCE8DC"/>
      <rect x="${(cx + 3).toFixed(1)}" y="${y(s.spent).toFixed(1)}" width="${barW}" height="${(plotH - (y(s.spent) - padT)).toFixed(1)}" rx="3" fill="#1E4D3B"/>
      <text x="${cx.toFixed(1)}" y="${height - 8}" text-anchor="middle" font-size="12" fill="#6B7A70">${label}</text>
    </g>`;
  });
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" height="auto" role="img" aria-label="Monthly income and spending">
    <line x1="${padL}" y1="${(padT + plotH).toFixed(1)}" x2="${width - padL}" y2="${(padT + plotH).toFixed(1)}" stroke="#D8D2C2" stroke-width="1"/>
    ${parts.join('')}
  </svg>`;
}

export const CATEGORY_COLORS = {
  Housing: '#1E4D3B',
  Groceries: '#C08A2C',
  Utilities: '#5B7C8C',
  Transport: '#A65D3A',
  'Dining Out': '#C4573B',
  Entertainment: '#7A9B6E',
  Health: '#4A7A6F',
  Kids: '#D9A441',
  Shopping: '#6B7A70',
  Other: '#9A8F7A',
  Income: '#1E4D3B',
};
