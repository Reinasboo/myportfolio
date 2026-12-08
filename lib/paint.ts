import type { Project } from './projects';

/* Canvas painters: every in-world screen, label and card thumbnail is drawn here,
   so the museum needs no downloaded images and stays true to the project data. */

export type Fonts = { serif: string; sans: string; mono: string };
export type Device = 'phone' | 'monitor';

export const deviceOf = (p: Project): Device => (p.scene === 'orbits' || p.scene === 'ledger' ? 'phone' : 'monitor');
export const screenSize = (d: Device): [number, number] => (d === 'phone' ? [540, 1080] : [1280, 800]);

const C = {
  bg: '#050813', panel: '#0b1129', panel2: '#0f173a', line: 'rgba(130,150,255,0.14)',
  text: '#eef1ff', muted: '#8089b8', dim: '#4a5382', blue: '#4f6bff', blue2: '#8ea0ff',
  green: '#46d39a', red: '#ff6b81', gold: '#e3c487',
};

let fontPromise: Promise<Fonts> | null = null;
export function loadFonts(): Promise<Fonts> {
  if (fontPromise) return fontPromise;
  const css = getComputedStyle(document.documentElement);
  const read = (v: string, d: string) => css.getPropertyValue(v).trim() || d;
  const fonts: Fonts = {
    serif: read('--font-serif', 'Georgia, serif'),
    sans: read('--font-sans', 'system-ui, sans-serif'),
    mono: read('--font-mono', 'monospace'),
  };
  const loads = [`400 40px ${fonts.serif}`, `italic 400 40px ${fonts.serif}`, `400 40px ${fonts.sans}`, `600 40px ${fonts.sans}`, `400 40px ${fonts.mono}`]
    .map(f => document.fonts.load(f).catch(() => null));
  const timeout = new Promise(r => setTimeout(r, 2500));
  fontPromise = Promise.race([Promise.all(loads), timeout]).then(() => fonts);
  return fontPromise;
}

function rand(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; };
}

type Ctx = CanvasRenderingContext2D;
function rr(ctx: Ctx, x: number, y: number, w: number, h: number, r: number, fill?: string | CanvasGradient, stroke?: string) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke(); }
}
function text(ctx: Ctx, s: string, x: number, y: number, font: string, color: string, align: CanvasTextAlign = 'left', spacing = 0) {
  ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
  (ctx as Ctx & { letterSpacing?: string }).letterSpacing = `${spacing}px`;
  ctx.fillText(s, x, y);
  (ctx as Ctx & { letterSpacing?: string }).letterSpacing = '0px';
}
function wrap(ctx: Ctx, s: string, x: number, y: number, maxW: number, lh: number, font: string, color: string, maxLines = 4) {
  ctx.font = font;
  const words = s.split(' ');
  let line = ''; let n = 0;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      text(ctx, line, x, y + n * lh, font, color); n++; line = w;
      if (n >= maxLines) return n;
    } else line = test;
  }
  if (line) { text(ctx, line, x, y + n * lh, font, color); n++; }
  return n;
}
function spark(ctx: Ctx, x: number, y: number, w: number, h: number, pts: number[], color: string, fill = false) {
  const max = Math.max(...pts), min = Math.min(...pts);
  const px = (i: number) => x + (i / (pts.length - 1)) * w;
  const py = (v: number) => y + h - ((v - min) / (max - min || 1)) * h;
  ctx.beginPath();
  pts.forEach((v, i) => (i ? ctx.lineTo(px(i), py(v)) : ctx.moveTo(px(i), py(v))));
  ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.stroke();
  if (fill) {
    ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath();
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, 'rgba(79,107,255,0.35)'); g.addColorStop(1, 'rgba(79,107,255,0)');
    ctx.fillStyle = g; ctx.fill();
  }
}
function walk(r: () => number, n: number, start = 50, vol = 6, drift = 0.6) {
  const out = [start];
  for (let i = 1; i < n; i++) out.push(out[i - 1] + (r() - 0.5) * vol + drift);
  return out;
}

function chrome(ctx: Ctx, w: number, h: number, p: Project, f: Fonts) {
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#070b1c'); g.addColorStop(1, C.bg);
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  const glow = ctx.createRadialGradient(w * 0.8, 0, 0, w * 0.8, 0, w * 0.7);
  glow.addColorStop(0, 'rgba(79,107,255,0.18)'); glow.addColorStop(1, 'rgba(79,107,255,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = C.line; ctx.fillRect(0, 70, w, 1.5);
  rr(ctx, 32, 22, 26, 26, 8, C.blue);
  text(ctx, p.title, 72, 44, `600 24px ${f.sans}`, C.text);
  rr(ctx, w - 420, 18, 300, 34, 17, C.panel, C.line);
  text(ctx, 'Search…', w - 396, 41, `400 16px ${f.sans}`, C.dim);
  ctx.beginPath(); ctx.arc(w - 62, 35, 17, 0, Math.PI * 2); ctx.fillStyle = C.panel2; ctx.fill();
}

/* ---------- monitor screens ---------- */

function signals(ctx: Ctx, w: number, h: number, p: Project, f: Fonts, r: () => number) {
  chrome(ctx, w, h, p, f);
  rr(ctx, 32, 96, 728, 672, 18, C.panel, C.line);
  text(ctx, p.id === 'catalyst' ? 'Emerging repositories' : 'Attention leaders', 60, 140, `600 22px ${f.sans}`, C.text);
  text(ctx, 'SCORE', 732, 140, `500 13px ${f.mono}`, C.dim, 'right', 2);
  const names = p.id === 'catalyst'
    ? ['helix-db', 'vela-ui', 'orbitkit', 'kern-rs', 'tessera', 'quill-ai']
    : ['restaking', 'ai-agents', 'depin', 'perps', 'memecoins', 'rwa'];
  names.forEach((n, i) => {
    const y = 172 + i * 96; const score = Math.round(94 - i * 6 - r() * 4);
    ctx.fillStyle = C.line; ctx.fillRect(60, y + 80, 672, 1);
    rr(ctx, 60, y + 14, 52, 52, 12, i === 0 ? C.blue : C.panel2);
    text(ctx, String(i + 1), 86, y + 48, `600 20px ${f.sans}`, C.text, 'center');
    text(ctx, n, 132, y + 38, `600 21px ${f.sans}`, C.text);
    text(ctx, `${Math.round(r() * 900 + 120)} ★ · ${Math.round(r() * 40 + 4)} contributors`, 132, y + 64, `400 15px ${f.sans}`, C.muted);
    spark(ctx, 440, y + 20, 150, 40, walk(r, 14, 20, 8, 1.2), i === 0 ? C.blue2 : C.dim);
    text(ctx, String(score), 732, y + 50, `400 34px ${f.serif}`, i === 0 ? C.blue2 : C.text, 'right');
  });
  rr(ctx, 784, 96, 464, 320, 18, C.panel, C.line);
  text(ctx, 'Signal score', 812, 140, `600 20px ${f.sans}`, C.text);
  const cx = 1016, cy = 290;
  ctx.lineWidth = 16; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(cx, cy, 98, Math.PI * 0.75, Math.PI * 2.25); ctx.strokeStyle = C.panel2; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, 98, Math.PI * 0.75, Math.PI * (0.75 + 1.5 * 0.92)); ctx.strokeStyle = C.blue; ctx.stroke();
  ctx.lineCap = 'butt';
  text(ctx, '92', cx, cy + 22, `400 84px ${f.serif}`, C.text, 'center');
  text(ctx, 'EXPLAINABLE', cx, cy + 62, `500 12px ${f.mono}`, C.muted, 'center', 3);
  rr(ctx, 784, 440, 464, 328, 18, C.panel, C.line);
  text(ctx, 'Momentum · 30d', 812, 484, `600 20px ${f.sans}`, C.text);
  text(ctx, '+38%', 1220, 484, `600 20px ${f.sans}`, C.green, 'right');
  spark(ctx, 812, 520, 408, 210, walk(r, 30, 30, 9, 1.4), C.blue2, true);
}

function ensemble(ctx: Ctx, w: number, h: number, p: Project, f: Fonts, r: () => number) {
  chrome(ctx, w, h, p, f);
  const stats: Record<string, [string, string][]> = {
    spectrolite: [['Ensemble conf.', '0.81'], ['Regime', 'Trend'], ['Signals', '14'], ['Anomaly', 'Low']],
    oracle: [['Feeds healthy', '12/12'], ['Confidence', '98.4%'], ['Staleness', '0.8s'], ['Anomalies', '2']],
    sentra: [['Funding', '+0.012%'], ['Open interest', '$4.2B'], ['Sentiment', 'Greed'], ['Volatility', '41']],
  };
  (stats[p.id] ?? stats.spectrolite).forEach(([k, v], i) => {
    const x = 32 + i * 304;
    rr(ctx, x, 96, 288, 110, 16, C.panel, C.line);
    text(ctx, k.toUpperCase(), x + 24, 132, `500 13px ${f.mono}`, C.muted, 'left', 2);
    text(ctx, v, x + 24, 184, `400 44px ${f.serif}`, i === 0 ? C.blue2 : C.text);
  });
  rr(ctx, 32, 228, 840, 540, 18, C.panel, C.line);
  text(ctx, p.id === 'oracle' ? 'SOL / USD · aggregated' : 'SOL-PERP · 1h', 60, 272, `600 20px ${f.sans}`, C.text);
  let price = 120; const n = 46; const cw = 760 / n;
  const series: [number, number, number, number][] = [];
  for (let i = 0; i < n; i++) {
    const o = price; const c = o + (r() - 0.45) * 8; const hi = Math.max(o, c) + r() * 4; const lo = Math.min(o, c) - r() * 4;
    series.push([o, c, hi, lo]); price = c;
  }
  const all = series.flatMap(s => [s[2], s[3]]); const mx = Math.max(...all), mn = Math.min(...all);
  const Y = (v: number) => 300 + (1 - (v - mn) / (mx - mn)) * 430;
  for (let i = 0; i < 6; i++) { ctx.fillStyle = 'rgba(130,150,255,0.06)'; ctx.fillRect(60, 300 + i * 86, 784, 1); }
  series.forEach(([o, c, hi, lo], i) => {
    const x = 70 + i * cw; const up = c >= o; const col = up ? C.blue2 : '#5a4bb8';
    ctx.fillStyle = col; ctx.fillRect(x + cw / 2 - 1, Y(hi), 2, Y(lo) - Y(hi));
    ctx.fillRect(x + 2, Y(Math.max(o, c)), cw - 4, Math.max(3, Math.abs(Y(o) - Y(c))));
  });
  rr(ctx, 896, 228, 352, 540, 18, C.panel, C.line);
  text(ctx, 'Pipeline weights', 920, 272, `600 20px ${f.sans}`, C.text);
  p.architecture.forEach((a, i) => {
    const y = 320 + i * 104; const wgt = 0.9 - i * 0.17 - r() * 0.05;
    text(ctx, a, 920, y, `500 17px ${f.sans}`, C.text);
    rr(ctx, 920, y + 18, 304, 10, 5, C.panel2);
    rr(ctx, 920, y + 18, 304 * wgt, 10, 5, i === 0 ? C.blue : C.blue2);
    text(ctx, wgt.toFixed(2), 1224, y, `400 15px ${f.mono}`, C.muted, 'right');
  });
}

function workflow(ctx: Ctx, w: number, h: number, p: Project, f: Fonts) {
  chrome(ctx, w, h, p, f);
  text(ctx, 'Execution plan', 32, 132, `400 46px ${f.serif}`, C.text);
  text(ctx, 'PLAN 4821 · DETERMINISTIC', 34, 166, `500 13px ${f.mono}`, C.muted, 'left', 2);
  rr(ctx, w - 250, 102, 218, 44, 22, 'rgba(70,211,154,0.12)', 'rgba(70,211,154,0.4)');
  text(ctx, '● Receipt verified', w - 141, 131, `600 16px ${f.sans}`, C.green, 'center');
  const steps = p.architecture; const n = steps.length;
  const bw = (w - 64 - (n - 1) * 40) / n;
  steps.forEach((s, i) => {
    const x = 32 + i * (bw + 40); const y = 210;
    rr(ctx, x, y, bw, 190, 18, i === n - 1 ? 'rgba(79,107,255,0.16)' : C.panel, i === n - 1 ? 'rgba(120,140,255,0.6)' : C.line);
    text(ctx, `0${i + 1}`, x + 22, y + 44, `500 14px ${f.mono}`, C.blue2, 'left', 2);
    wrap(ctx, s, x + 22, y + 92, bw - 44, 30, `600 23px ${f.sans}`, C.text, 2);
    text(ctx, '✓ complete', x + 22, y + 166, `500 15px ${f.sans}`, C.green);
    if (i < n - 1) {
      ctx.strokeStyle = C.blue; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + bw + 6, y + 95); ctx.lineTo(x + bw + 34, y + 95); ctx.stroke();
      ctx.beginPath(); ctx.arc(x + bw + 20, y + 95, 5, 0, Math.PI * 2); ctx.fillStyle = C.blue2; ctx.fill();
    }
  });
  rr(ctx, 32, 430, w - 64, 338, 18, '#04060f', C.line);
  ['#ff6b81', '#e3c487', '#46d39a'].forEach((c, i) => { ctx.beginPath(); ctx.arc(60 + i * 24, 460, 7, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill(); });
  const lines: [string, string][] = [
    ['$', `${p.id} run --plan 4821 --policy strict`],
    ...steps.map((s, i): [string, string] => ['✓', `${s.toLowerCase().padEnd(34, '.')} ok  ${(12 + i * 7)}ms`]),
    ['›', 'receipt 0x9f3a…e21c written · hash matches plan'],
  ];
  lines.forEach(([m, l], i) => {
    text(ctx, m, 60, 520 + i * 40, `400 19px ${f.mono}`, m === '✓' ? C.green : C.blue2);
    text(ctx, l, 92, 520 + i * 40, `400 19px ${f.mono}`, i === lines.length - 1 ? C.text : C.muted);
  });
}

function frames(ctx: Ctx, w: number, h: number, p: Project, f: Fonts, r: () => number) {
  ctx.fillStyle = '#07080f'; ctx.fillRect(0, 0, w, h);
  text(ctx, p.title.toUpperCase(), 48, 58, `600 18px ${f.sans}`, C.text, 'left', 6);
  ['Work', 'Studio', 'Journal', 'Contact'].forEach((l, i) => text(ctx, l, w - 380 + i * 92, 58, `400 16px ${f.sans}`, C.muted));
  ctx.fillStyle = C.line; ctx.fillRect(48, 86, w - 96, 1);
  text(ctx, p.category, 48, 160, `500 13px ${f.mono}`, C.blue2, 'left', 3);
  wrap(ctx, p.summary, 46, 250, 560, 84, `400 82px ${f.serif}`, C.text, 4);
  rr(ctx, 48, 640, 200, 54, 27, C.blue);
  text(ctx, 'Explore', 148, 674, `600 18px ${f.sans}`, '#fff', 'center');
  text(ctx, 'Scroll ↓', 290, 674, `400 16px ${f.sans}`, C.muted);
  const x0 = 680, y0 = 120, iw = 552, ih = 600;
  const g = ctx.createLinearGradient(x0, y0, x0 + iw, y0 + ih);
  const warm = p.id === 'amora';
  g.addColorStop(0, warm ? '#1d1730' : '#0d1838'); g.addColorStop(1, warm ? '#3b2a1a' : '#14204e');
  rr(ctx, x0, y0, iw, ih, 6, g);
  ctx.save(); ctx.beginPath(); ctx.roundRect(x0, y0, iw, ih, 6); ctx.clip();
  const sun = ctx.createRadialGradient(x0 + iw * 0.62, y0 + ih * 0.38, 0, x0 + iw * 0.62, y0 + ih * 0.38, 300);
  sun.addColorStop(0, warm ? 'rgba(227,196,135,0.9)' : 'rgba(142,160,255,0.85)'); sun.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = sun; ctx.fillRect(x0, y0, iw, ih);
  ctx.fillStyle = 'rgba(3,4,10,0.85)';
  ctx.beginPath(); ctx.moveTo(x0, y0 + ih);
  for (let i = 0; i <= 12; i++) ctx.lineTo(x0 + (iw / 12) * i, y0 + ih * 0.66 - r() * 120 - (i % 3 === 0 ? 60 : 0));
  ctx.lineTo(x0 + iw, y0 + ih); ctx.fill();
  ctx.restore();
  text(ctx, 'N° 01', x0 + 24, y0 + ih - 28, `400 15px ${f.mono}`, C.text, 'left', 2);
}

/* ---------- phone screens ---------- */

function phoneChrome(ctx: Ctx, w: number, h: number, p: Project, f: Fonts) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#08102c'); g.addColorStop(0.5, C.bg); g.addColorStop(1, '#04060f');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  text(ctx, '9:41', 44, 52, `600 20px ${f.sans}`, C.text);
  rr(ctx, w - 82, 36, 40, 18, 5, undefined, C.muted);
  rr(ctx, w - 79, 39, 28, 12, 3, C.text);
  text(ctx, p.title, 44, 128, `600 30px ${f.sans}`, C.text);
  ctx.beginPath(); ctx.arc(w - 62, 118, 22, 0, Math.PI * 2); ctx.fillStyle = C.panel2; ctx.fill();
}

function orbits(ctx: Ctx, w: number, h: number, p: Project, f: Fonts, r: () => number) {
  phoneChrome(ctx, w, h, p, f);
  text(ctx, 'AGENT TREASURY', 44, 200, `500 14px ${f.mono}`, C.muted, 'left', 3);
  text(ctx, '◎ 248.60', 40, 282, `400 76px ${f.serif}`, C.text);
  text(ctx, '+4.2% today · 3 agents active', 44, 322, `500 18px ${f.sans}`, C.green);
  ['Send', 'Swap', 'Stake', 'Intents'].forEach((l, i) => {
    const x = 78 + i * 128;
    ctx.beginPath(); ctx.arc(x, 404, 40, 0, Math.PI * 2); ctx.fillStyle = i === 0 ? C.blue : C.panel2; ctx.fill();
    ctx.strokeStyle = C.text; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 10, 414); ctx.lineTo(x + 10, 394); ctx.moveTo(x - 4, 394); ctx.lineTo(x + 10, 394); ctx.lineTo(x + 10, 408); ctx.stroke();
    text(ctx, l, x, 474, `500 16px ${f.sans}`, C.muted, 'center');
  });
  rr(ctx, 32, 516, w - 64, 170, 22, C.panel, C.line);
  text(ctx, 'Allocation', 60, 560, `600 19px ${f.sans}`, C.text);
  spark(ctx, 60, 586, w - 120, 76, walk(r, 24, 20, 6, 0.8), C.blue2, true);
  text(ctx, 'Recent intents', 44, 744, `600 20px ${f.sans}`, C.text);
  const rows: [string, string, string][] = [['Rebalance via Jupiter', '2m ago', '✓'], ['Stake 20 SOL · Marinade', '18m ago', '✓'], ['x402 service payment', '1h ago', '…'], ['Agent spawn · tenant 7', '3h ago', '✓']];
  rows.forEach(([a, b, s], i) => {
    const y = 776 + i * 74;
    ctx.beginPath(); ctx.arc(70, y + 30, 22, 0, Math.PI * 2); ctx.fillStyle = C.panel2; ctx.fill();
    text(ctx, a, 108, y + 26, `500 19px ${f.sans}`, C.text);
    text(ctx, b, 108, y + 52, `400 15px ${f.sans}`, C.muted);
    text(ctx, s, w - 50, y + 36, `600 20px ${f.sans}`, s === '✓' ? C.green : C.gold, 'right');
  });
}

function ledger(ctx: Ctx, w: number, h: number, p: Project, f: Fonts) {
  phoneChrome(ctx, w, h, p, f);
  text(ctx, 'WORLD CUP · GROUP C', 44, 200, `500 14px ${f.mono}`, C.muted, 'left', 3);
  rr(ctx, 32, 226, w - 64, 230, 24, C.panel, C.line);
  [['ARG', 150], ['FRA', w - 150]].forEach(([t, x]) => {
    ctx.beginPath(); ctx.arc(x as number, 318, 44, 0, Math.PI * 2); ctx.fillStyle = C.panel2; ctx.fill();
    text(ctx, t as string, x as number, 326, `600 22px ${f.sans}`, C.text, 'center');
  });
  text(ctx, '2 – 1', w / 2, 340, `400 70px ${f.serif}`, C.text, 'center');
  text(ctx, "● 72' LIVE", w / 2, 416, `600 16px ${f.sans}`, C.red, 'center');
  text(ctx, 'Market odds', 44, 516, `600 20px ${f.sans}`, C.text);
  [['Home', 0.58], ['Draw', 0.27], ['Away', 0.15]].forEach(([l, v], i) => {
    const y = 548 + i * 62;
    text(ctx, l as string, 44, y + 22, `500 17px ${f.sans}`, C.muted);
    rr(ctx, 130, y + 6, w - 250, 20, 10, C.panel2);
    rr(ctx, 130, y + 6, (w - 250) * (v as number), 20, 10, i === 0 ? C.blue : C.blue2);
    text(ctx, `${Math.round((v as number) * 100)}%`, w - 44, y + 22, `500 17px ${f.mono}`, C.text, 'right');
  });
  rr(ctx, 32, 760, w - 64, 270, 24, 'rgba(79,107,255,0.10)', 'rgba(120,140,255,0.35)');
  text(ctx, 'PROOF RECEIPT', 60, 806, `500 14px ${f.mono}`, C.blue2, 'left', 3);
  const rows: [string, string][] = [['Position', '1.5 SOL · ARG'], ['Escrow', '5xK…9fQ'], ['Fixture', 'TxLINE #88214'], ['Status', 'Settled ✓']];
  rows.forEach(([k, v], i) => {
    const y = 852 + i * 44;
    text(ctx, k, 60, y, `400 18px ${f.sans}`, C.muted);
    text(ctx, v, w - 60, y, `500 18px ${i === 1 ? f.mono : f.sans}`, i === 3 ? C.green : C.text, 'right');
  });
}

export function paintScreen(canvas: HTMLCanvasElement, p: Project, f: Fonts, scale = 1) {
  const [w, h] = screenSize(deviceOf(p));
  canvas.width = Math.round(w * scale); canvas.height = Math.round(h * scale);
  const ctx = canvas.getContext('2d')!;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.imageSmoothingQuality = 'high';
  const r = rand(p.id);
  ({ signals, ensemble, workflow, frames, orbits, ledger } as const)[p.scene](ctx, w, h, p, f, r);
  return canvas;
}

export function paintLabel(canvas: HTMLCanvasElement, p: Project, index: number, f: Fonts, scale = 1) {
  canvas.width = Math.round(1024 * scale); canvas.height = Math.round(560 * scale);
  const ctx = canvas.getContext('2d')!;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, 1024, 560);
  text(ctx, String(index + 1).padStart(2, '0'), 8, 60, `500 30px ${f.mono}`, '#ffffff', 'left', 4);
  text(ctx, p.category, 90, 60, `500 24px ${f.sans}`, 'rgba(225,230,255,0.82)', 'left', 6);
  text(ctx, p.title, 0, 250, `400 ${p.title.length > 14 ? 120 : 170}px ${f.serif}`, '#ffffff');
  wrap(ctx, p.summary, 4, 340, 980, 62, `italic 400 56px ${f.serif}`, 'rgba(210,218,255,0.86)', 2);
  text(ctx, 'View exhibit  →', 6, 520, `500 28px ${f.sans}`, '#9fb0ff', 'left', 2);
  return canvas;
}
