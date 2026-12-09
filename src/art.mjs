// Otomatik kapak görselleri: her stil kendi motifine ve renk paletine sahip.
// Kullanım: art(stil, tohum, genişlik, yükseklik) → SVG içeriği (dış <svg> etiketi hariç)

import crypto from 'node:crypto';

function seeded(seedStr) {
  let a = parseInt(crypto.createHash('md5').update(seedStr).digest('hex').slice(0, 8), 16);
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let x = Math.imul(a ^ (a >>> 15), 1 | a);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}
const f = (n) => n.toFixed(1);

// Stil → [vurgu rengi, ikinci renk, arka plan 1, arka plan 2]
export const PALETTES = {
  hex: ['#ff4f8b', '#8b5cf6', '#0d0c11', '#1a1220'],
  circuit: ['#22d3ee', '#3b82f6', '#06121a', '#0b1d2b'],
  network: ['#a78bfa', '#f472b6', '#0d0b19', '#1a1430'],
  growth: ['#fbbf24', '#f97316', '#140f06', '#22180a'],
  blueprint: ['#60a5fa', '#93c5fd', '#071224', '#0c1f3d'],
  waves: ['#34d399', '#22d3ee', '#04140f', '#082420'],
  bokeh: ['#fb923c', '#f43f5e', '#150b08', '#26120c'],
  orbits: ['#ff4f8b', '#fbbf24', '#0f0a14', '#1d1226'],
  sun: ['#fb923c', '#38bdf8', '#0a1626', '#12304a'],
  layers: ['#a3e635', '#22c55e', '#0b1208', '#142212'],
  qr: ['#f5f5f4', '#ff4f8b', '#111111', '#1f1d22'],
  film: ['#f59e0b', '#ef4444', '#120c08', '#1f140c'],
  topo: ['#4ade80', '#facc15', '#07130d', '#0f241a'],
  aperture: ['#f97316', '#fde047', '#0f0d0b', '#201a14'],
  browser: ['#38bdf8', '#ff4f8b', '#0a0f1a', '#141c2e'],
};
export const STYLES = Object.keys(PALETTES);

// Yazı kategorisi → kapak stili
export const CATEGORY_STYLE = {
  technology: 'circuit',
  ai: 'network',
  entrepreneurship: 'growth',
  'project-development': 'blueprint',
  'digital-world': 'waves',
  photography: 'bokeh',
  research: 'orbits',
};

function base(w, h, rand, [c1, , b1, b2]) {
  const gx = Math.round(w * (0.25 + rand() * 0.5));
  const gy = Math.round(h * (0.2 + rand() * 0.6));
  return `<defs>
<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${b1}"/><stop offset="1" stop-color="${b2}"/></linearGradient>
<radialGradient id="gl" cx="${gx}" cy="${gy}" r="${Math.round(w * 0.5)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${c1}" stop-opacity=".28"/><stop offset="1" stop-color="${c1}" stop-opacity="0"/></radialGradient>
</defs><rect width="${w}" height="${h}" fill="url(#bg)"/><rect width="${w}" height="${h}" fill="url(#gl)"/>`;
}

const motifs = {
  hex(w, h, r, [c1, c2]) {
    const R = 46, hw = Math.sqrt(3) * R;
    let cells = '', hi = '';
    const hex = (cx, cy, rr) => Array.from({ length: 6 }, (_, i) => {
      const a = (Math.PI / 180) * (60 * i - 30);
      return `${f(cx + rr * Math.cos(a))},${f(cy + rr * Math.sin(a))}`;
    }).join(' ');
    for (let row = -1, y = -R; y < h + R * 2; row++, y += R * 1.5) {
      for (let x = row % 2 ? hw / 2 : 0; x < w + hw; x += hw) {
        const v = r();
        if (v > 0.93) hi += `<polygon points="${hex(x, y, R - 4)}" fill="${c2}" fill-opacity="${(0.15 + r() * 0.2).toFixed(2)}" stroke="${c1}" stroke-width="2"/>`;
        else if (v > 0.35) cells += `<polygon points="${hex(x, y, R - 4)}"/>`;
      }
    }
    return `<g fill="none" stroke="#fff" stroke-opacity=".07" stroke-width="1.5">${cells}</g>${hi}`;
  },

  circuit(w, h, r, [c1, c2]) {
    let out = '';
    const step = 30;
    for (let i = 0; i < 22; i++) {
      let x = Math.round((r() * w) / step) * step;
      let y = Math.round((r() * h) / step) * step;
      let d = `M${x} ${y}`;
      const hot = r() > 0.72;
      for (let s = 0; s < 4 + r() * 5; s++) {
        if (s % 2) y += (r() > 0.5 ? 1 : -1) * step * Math.ceil(r() * 3);
        else x += step * Math.ceil(r() * 5);
        d += ` L${x} ${y}`;
      }
      out += `<path d="${d}" fill="none" stroke="${hot ? c1 : '#fff'}" stroke-opacity="${hot ? 0.9 : 0.1}" stroke-width="${hot ? 2.5 : 1.5}"/>`;
      out += `<circle cx="${x}" cy="${y}" r="${hot ? 6 : 4}" fill="${hot ? c1 : 'none'}" stroke="${hot ? c1 : '#fff'}" stroke-opacity="${hot ? 1 : 0.2}"/>`;
    }
    const cx = w * (0.35 + r() * 0.3), cy = h * (0.35 + r() * 0.3);
    out += `<rect x="${f(cx - 70)}" y="${f(cy - 70)}" width="140" height="140" rx="14" fill="${c2}" fill-opacity=".18" stroke="${c1}" stroke-width="2.5"/>`;
    for (let i = 0; i < 5; i++) {
      const o = -56 + i * 28;
      out += `<path d="M${f(cx + o)} ${f(cy - 70)}v-22M${f(cx + o)} ${f(cy + 70)}v22M${f(cx - 70)} ${f(cy + o)}h-22M${f(cx + 70)} ${f(cy + o)}h22" stroke="${c1}" stroke-opacity=".7" stroke-width="2"/>`;
    }
    return out;
  },

  network(w, h, r, [c1, c2]) {
    const pts = Array.from({ length: 34 }, () => [r() * w, r() * h, r()]);
    let lines = '', nodes = '';
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const d = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]);
        if (d < w * 0.2) lines += `<line x1="${f(pts[i][0])}" y1="${f(pts[i][1])}" x2="${f(pts[j][0])}" y2="${f(pts[j][1])}" stroke-opacity="${(0.08 + (1 - d / (w * 0.2)) * 0.35).toFixed(2)}"/>`;
      }
      const big = pts[i][2] > 0.8;
      nodes += `<circle cx="${f(pts[i][0])}" cy="${f(pts[i][1])}" r="${big ? 9 : 4}" fill="${big ? c2 : c1}" fill-opacity="${big ? 0.9 : 0.7}"${big ? ` stroke="${c1}" stroke-width="3"` : ''}/>`;
    }
    return `<g stroke="${c1}" stroke-width="1.5">${lines}</g>${nodes}`;
  },

  growth(w, h, r, [c1, c2]) {
    let out = '';
    const n = 6 + Math.floor(r() * 5), span = w * (0.55 + r() * 0.25), x0 = w * 0.06 + r() * (w * 0.94 - span - 60);
    const bw = span / (n * 1.5), gap = bw * 0.5;
    let v = 0.12 + r() * 0.1;
    const top = [];
    for (let i = 0; i < n; i++) {
      v = Math.min(0.72, Math.max(0.1, v + (r() > 0.75 ? -0.08 : 0.04 + r() * 0.09)));
      const bh = h * v, x = x0 + i * (bw + gap), y = h - bh;
      out += `<rect x="${f(x)}" y="${f(y)}" width="${f(bw)}" height="${f(bh)}" rx="6" fill="${c1}" fill-opacity="${(0.08 + (i / n) * 0.25).toFixed(2)}" stroke="${c1}" stroke-opacity=".35"/>`;
      top.push([x + bw / 2, y - 34]);
    }
    out += `<polyline points="${top.map((p) => p.map(f).join(',')).join(' ')}" fill="none" stroke="${c2}" stroke-width="4" stroke-linejoin="round"/>`;
    const [lx, ly] = top[top.length - 1];
    out += `<circle cx="${f(lx)}" cy="${f(ly)}" r="10" fill="${c2}"/><circle cx="${f(lx)}" cy="${f(ly)}" r="24" fill="none" stroke="${c2}" stroke-opacity=".5" stroke-width="2"/>`;
    for (let i = 0; i < 6; i++) out += `<line x1="0" y1="${f(h * 0.2 + i * h * 0.13)}" x2="${w}" y2="${f(h * 0.2 + i * h * 0.13)}" stroke="#fff" stroke-opacity=".05"/>`;
    return out;
  },

  blueprint(w, h, r, [c1, c2]) {
    let g = '';
    for (let x = 0; x <= w; x += 24) g += `<line x1="${x}" y1="0" x2="${x}" y2="${h}" stroke-opacity="${x % 120 ? 0.06 : 0.16}"/>`;
    for (let y = 0; y <= h; y += 24) g += `<line x1="0" y1="${y}" x2="${w}" y2="${y}" stroke-opacity="${y % 120 ? 0.06 : 0.16}"/>`;
    let boxes = '';
    const centers = [];
    for (let i = 0; i < 4; i++) {
      const bw = 120 + Math.round(r() * 3) * 48, bh = 72 + Math.round(r() * 2) * 48;
      const x = 48 + Math.round((r() * (w - bw - 96)) / 24) * 24, y = 48 + Math.round((r() * (h - bh - 96)) / 24) * 24;
      centers.push([x + bw / 2, y + bh / 2]);
      boxes += `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="8" fill="${c1}" fill-opacity=".08" stroke="${i === 0 ? c2 : c1}" stroke-width="2"/>`;
      boxes += `<rect x="${x + 16}" y="${y + 16}" width="${bw * 0.5}" height="8" rx="4" fill="${c1}" fill-opacity=".5"/>`;
    }
    for (let i = 1; i < centers.length; i++)
      boxes += `<path d="M${f(centers[i - 1][0])} ${f(centers[i - 1][1])} H${f(centers[i][0])} V${f(centers[i][1])}" fill="none" stroke="${c2}" stroke-width="2" stroke-dasharray="8 8"/>`;
    return `<g stroke="${c1}">${g}</g>${boxes}`;
  },

  waves(w, h, r, [c1, c2]) {
    let out = '';
    const n = 14;
    for (let i = 0; i < n; i++) {
      const y0 = h * 0.2 + (i / n) * h * 0.7, amp = 20 + r() * 50, k = 1.5 + r() * 2.5, ph = r() * 6.28;
      let d = '';
      for (let x = 0; x <= w; x += 20) d += `${x ? 'L' : 'M'}${x} ${f(y0 + amp * Math.sin((x / w) * k * 6.28 + ph))}`;
      out += `<path d="${d}" fill="none" stroke="${i % 4 === 0 ? c2 : c1}" stroke-opacity="${(0.15 + (i / n) * 0.6).toFixed(2)}" stroke-width="${i % 4 === 0 ? 3 : 1.6}"/>`;
    }
    return out;
  },

  bokeh(w, h, r, [c1, c2]) {
    let out = '';
    for (let i = 0; i < 40; i++) {
      const rr = 10 + r() * 70;
      out += `<circle cx="${f(r() * w)}" cy="${f(r() * h)}" r="${f(rr)}" fill="${r() > 0.5 ? c1 : c2}" fill-opacity="${(0.05 + r() * 0.22).toFixed(2)}"/>`;
    }
    const cx = w * (0.55 + r() * 0.2), cy = h * 0.5, R = h * 0.28;
    out += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R)}" fill="none" stroke="${c1}" stroke-width="3"/>`;
    out += motifs._blades(cx, cy, R, c1, 0.18);
    return out;
  },

  _blades(cx, cy, R, c, op) {
    let out = '';
    const inner = R * 0.42;
    for (let i = 0; i < 6; i++) {
      const a1 = (i * 60 * Math.PI) / 180, a2 = ((i + 1) * 60 * Math.PI) / 180;
      const p1 = [cx + inner * Math.cos(a1), cy + inner * Math.sin(a1)];
      const p2 = [cx + inner * Math.cos(a2), cy + inner * Math.sin(a2)];
      const o1 = [cx + R * Math.cos(a1 + 1.05), cy + R * Math.sin(a1 + 1.05)];
      const o2 = [cx + R * Math.cos(a2 + 1.05), cy + R * Math.sin(a2 + 1.05)];
      out += `<polygon points="${[p1, p2, o2, o1].map((p) => p.map(f).join(',')).join(' ')}" fill="${c}" fill-opacity="${i % 2 ? op : op * 1.8}" stroke="${c}" stroke-opacity=".8" stroke-width="1.5"/>`;
    }
    return out;
  },

  orbits(w, h, r, [c1, c2]) {
    let out = '';
    const cx = w * (0.4 + r() * 0.2), cy = h * 0.5;
    for (let i = 1; i <= 7; i++) {
      const rx = i * 70, ry = i * 70 * (0.45 + r() * 0.1), rot = -20 + r() * 40;
      out += `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${rx}" ry="${f(ry)}" transform="rotate(${f(rot)} ${f(cx)} ${f(cy)})" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="1.5"/>`;
      const a = r() * 6.28, rad = (rot * Math.PI) / 180;
      const px = rx * Math.cos(a), py = ry * Math.sin(a);
      out += `<circle cx="${f(cx + px * Math.cos(rad) - py * Math.sin(rad))}" cy="${f(cy + px * Math.sin(rad) + py * Math.cos(rad))}" r="${f(4 + r() * 8)}" fill="${i % 3 ? c1 : c2}"/>`;
    }
    out += `<circle cx="${f(cx)}" cy="${f(cy)}" r="26" fill="${c1}" fill-opacity=".9"/><circle cx="${f(cx)}" cy="${f(cy)}" r="48" fill="${c1}" fill-opacity=".15"/>`;
    return out;
  },

  sun(w, h, r, [c1, c2]) {
    const cx = w * (0.55 + r() * 0.2), cy = h * 0.42;
    let out = `<defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fde047"/><stop offset="1" stop-color="${c1}"/></linearGradient></defs>`;
    out += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(h * 0.22)}" fill="url(#sg)"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(h * 0.34)}" fill="${c1}" fill-opacity=".12"/>`;
    const sea = h * 0.6;
    out += `<rect x="0" y="${f(sea)}" width="${w}" height="${f(h - sea)}" fill="${c2}" fill-opacity=".12"/>`;
    for (let i = 0; i < 9; i++) {
      const y0 = sea + 10 + i * ((h - sea) / 9), amp = 4 + i;
      let d = '';
      for (let x = 0; x <= w; x += 20) d += `${x ? 'L' : 'M'}${x} ${f(y0 + amp * Math.sin(x / 40 + i))}`;
      out += `<path d="${d}" fill="none" stroke="${i % 3 ? c2 : c1}" stroke-opacity="${(0.3 + i * 0.06).toFixed(2)}" stroke-width="2"/>`;
    }
    return out;
  },

  layers(w, h, r, [c1, c2]) {
    const cx = w * (0.5 + (r() - 0.5) * 0.2), cy = h * 0.68, a = w * 0.17;
    let out = '';
    const n = 14;
    for (let i = 0; i < n; i++) {
      const y = cy - i * 16, s = a * (1 - i * 0.035);
      out += `<polygon points="${f(cx)},${f(y - s / 2)} ${f(cx + s)},${f(y)} ${f(cx)},${f(y + s / 2)} ${f(cx - s)},${f(y)}" fill="${i % 2 ? c1 : c2}" fill-opacity="${(0.05 + (i / n) * 0.3).toFixed(2)}" stroke="${c1}" stroke-opacity="${(0.25 + (i / n) * 0.6).toFixed(2)}" stroke-width="1.5"/>`;
    }
    const ty = cy - n * 16 - a * 0.9;
    out += `<path d="M${f(cx - 40)} ${f(ty - 50)}h80l-28 46h-24z" fill="${c1}" fill-opacity=".85"/><line x1="${f(cx)}" y1="${f(ty - 4)}" x2="${f(cx)}" y2="${f(cy - n * 16 - a * 0.45)}" stroke="${c1}" stroke-width="2" stroke-dasharray="4 6"/>`;
    for (let x = 0; x < w; x += 40) out += `<line x1="${x}" y1="${f(cy + a * 0.7)}" x2="${x + 20}" y2="${f(cy + a * 0.7)}" stroke="#fff" stroke-opacity=".15"/>`;
    return out;
  },

  qr(w, h, r, [c1, c2]) {
    const cell = 22, n = 21, size = cell * n;
    const ox = w * 0.58 - size / 2 + r() * 40, oy = (h - size) / 2;
    let mods = '';
    const finder = (fx, fy) => (fx < 7 && fy < 7) || (fx >= n - 7 && fy < 7) || (fx < 7 && fy >= n - 7);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      if (finder(x, y)) continue;
      if (r() > 0.52) mods += `<rect x="${f(ox + x * cell)}" y="${f(oy + y * cell)}" width="${cell - 3}" height="${cell - 3}" rx="3"/>`;
    }
    const fp = (fx, fy) => {
      const X = ox + fx * cell, Y = oy + fy * cell;
      return `<rect x="${f(X)}" y="${f(Y)}" width="${cell * 7 - 3}" height="${cell * 7 - 3}" rx="10" fill="${c2}"/>` +
        `<rect x="${f(X + cell)}" y="${f(Y + cell)}" width="${cell * 5 - 3}" height="${cell * 5 - 3}" rx="6" fill="#151418"/>` +
        `<rect x="${f(X + cell * 2)}" y="${f(Y + cell * 2)}" width="${cell * 3 - 3}" height="${cell * 3 - 3}" rx="5" fill="${c2}"/>`;
    };
    return `<rect x="${f(ox - 30)}" y="${f(oy - 30)}" width="${size + 57}" height="${size + 57}" rx="28" fill="#fff" fill-opacity=".04" stroke="#fff" stroke-opacity=".15"/>
<g fill="${c1}" fill-opacity=".8">${mods}</g>${fp(0, 0)}${fp(n - 7, 0)}${fp(0, n - 7)}
<line x1="${f(ox - 60)}" y1="${f(oy + size * 0.55)}" x2="${f(ox + size + 60)}" y2="${f(oy + size * 0.55)}" stroke="${c2}" stroke-width="3" stroke-opacity=".9"/>`;
  },

  film(w, h, r, [c1, c2]) {
    const sh = h * 0.5, y = (h - sh) / 2, rot = -8 + r() * 4;
    let out = `<g transform="rotate(${f(rot)} ${w / 2} ${h / 2})"><rect x="-100" y="${f(y)}" width="${w + 200}" height="${f(sh)}" fill="#000" fill-opacity=".55"/>`;
    for (let x = -100; x < w + 100; x += 36) {
      out += `<rect x="${x}" y="${f(y + 10)}" width="20" height="14" rx="3" fill="#fff" fill-opacity=".5"/><rect x="${x}" y="${f(y + sh - 24)}" width="20" height="14" rx="3" fill="#fff" fill-opacity=".5"/>`;
    }
    const fw = sh * 1.2;
    for (let i = 0, x = -60; x < w + 60; i++, x += fw + 18) {
      out += `<rect x="${f(x)}" y="${f(y + 36)}" width="${f(fw)}" height="${f(sh - 72)}" rx="6" fill="${i % 2 ? c1 : c2}" fill-opacity="${(0.15 + r() * 0.35).toFixed(2)}"/>`;
    }
    out += '</g>';
    const px = w * 0.5, py = h * 0.5;
    out += `<circle cx="${px}" cy="${py}" r="56" fill="#000" fill-opacity=".5" stroke="#fff" stroke-width="3"/><path d="M${px - 16} ${py - 26}l44 26-44 26z" fill="#fff"/>`;
    return out;
  },

  topo(w, h, r, [c1, c2]) {
    let out = '';
    const cx = w * (0.35 + r() * 0.3), cy = h * (0.4 + r() * 0.2);
    const p1 = r() * 6.28, p2 = r() * 6.28;
    for (let k = 1; k <= 12; k++) {
      const R = k * 42;
      let d = '';
      for (let i = 0; i <= 72; i++) {
        const th = (i / 72) * 6.28;
        const rr = R * (1 + 0.16 * Math.sin(3 * th + p1) + 0.08 * Math.sin(5 * th + p2 + k * 0.2));
        d += `${i ? 'L' : 'M'}${f(cx + rr * Math.cos(th))} ${f(cy + rr * 0.7 * Math.sin(th))}`;
      }
      out += `<path d="${d}Z" fill="none" stroke="${k % 4 === 0 ? c1 : '#fff'}" stroke-opacity="${k % 4 === 0 ? 0.7 : 0.13}" stroke-width="${k % 4 === 0 ? 2 : 1.4}"/>`;
    }
    // drone nişangâhı
    const dx = w * 0.72, dy = h * 0.36;
    out += `<g stroke="${c2}" stroke-width="2.5" fill="none"><path d="M${dx - 70} ${dy - 40}v-30h30M${dx + 70} ${dy - 40}v-30h-30M${dx - 70} ${dy + 40}v30h30M${dx + 70} ${dy + 40}v30h-30"/><circle cx="${dx}" cy="${dy}" r="8"/><path d="M${dx} ${dy - 24}v10M${dx} ${dy + 14}v10M${dx - 24} ${dy}h10M${dx + 14} ${dy}h10"/></g>`;
    return out;
  },

  aperture(w, h, r, [c1, c2]) {
    const cx = w * (0.5 + (r() - 0.5) * 0.25), cy = h * 0.5, R = h * 0.36;
    let out = '';
    for (let i = 1; i <= 4; i++) out += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R + i * 26)}" fill="none" stroke="#fff" stroke-opacity="${(0.14 - i * 0.025).toFixed(2)}" stroke-width="1.5"/>`;
    out += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R)}" fill="#000" fill-opacity=".35" stroke="${c1}" stroke-width="4"/>`;
    out += motifs._blades(cx, cy, R, c1, 0.22);
    out += `<circle cx="${f(cx - R * 0.12)}" cy="${f(cy - R * 0.12)}" r="${f(R * 0.12)}" fill="${c2}" fill-opacity=".5"/>`;
    return out;
  },

  browser(w, h, r, [c1, c2]) {
    const bw = w * 0.62, bh = h * 0.66, x = (w - bw) / 2 + (r() - 0.5) * 60, y = h * 0.18;
    let out = `<rect x="${f(x)}" y="${f(y)}" width="${f(bw)}" height="${f(bh)}" rx="18" fill="#fff" fill-opacity=".05" stroke="#fff" stroke-opacity=".25" stroke-width="2"/>`;
    out += `<path d="M${f(x)} ${f(y + 46)}h${f(bw)}" stroke="#fff" stroke-opacity=".2"/>`;
    [0, 1, 2].forEach((i) => (out += `<circle cx="${f(x + 28 + i * 22)}" cy="${f(y + 23)}" r="7" fill="${[c2, '#fbbf24', '#4ade80'][i]}" fill-opacity=".8"/>`));
    out += `<rect x="${f(x + 110)}" y="${f(y + 14)}" width="${f(bw * 0.45)}" height="18" rx="9" fill="#fff" fill-opacity=".1"/>`;
    out += `<rect x="${f(x + 36)}" y="${f(y + 80)}" width="${f(bw * 0.42)}" height="22" rx="6" fill="${c1}" fill-opacity=".9"/>`;
    for (let i = 0; i < 3; i++) out += `<rect x="${f(x + 36)}" y="${f(y + 120 + i * 24)}" width="${f(bw * (0.35 - i * 0.06))}" height="10" rx="5" fill="#fff" fill-opacity=".2"/>`;
    out += `<rect x="${f(x + bw * 0.55)}" y="${f(y + 80)}" width="${f(bw * 0.38)}" height="${f(bh * 0.55)}" rx="10" fill="${c1}" fill-opacity=".12" stroke="${c1}" stroke-opacity=".5"/>`;
    const mx = x + bw * 0.74, my = y + 80 + bh * 0.25;
    out += `<path d="M${f(mx)} ${f(my + 34)}c-18-22-26-34-26-46a26 26 0 0152 0c0 12-8 24-26 46z" fill="${c2}"/><circle cx="${f(mx)}" cy="${f(my - 12)}" r="9" fill="#0a0f1a"/>`;
    for (let i = 0; i < 3; i++) out += `<rect x="${f(x + 36 + i * (bw * 0.3))}" y="${f(y + bh - 70)}" width="${f(bw * 0.26)}" height="40" rx="8" fill="#fff" fill-opacity=".07"/>`;
    return out;
  },
};

export function art(style, seed, w, h) {
  const s = PALETTES[style] ? style : 'hex';
  const rand = seeded(`${s}:${seed}`);
  return base(w, h, rand, PALETTES[s]) + motifs[s](w, h, rand, PALETTES[s]);
}
