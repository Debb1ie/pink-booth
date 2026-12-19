'use strict';
/* =========================================================
   Pink Booth ♡ — a photobooth made with love
   ========================================================= */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------------- Filters ---------------- */
const FILTERS = [
  { id: 'original', name: 'Original' },
  { id: 'rose', name: 'Rosé', css: 'saturate(1.08) contrast(1.04) brightness(1.04)', tints: [{ color: '#ff8fb8', mode: 'soft-light', alpha: 0.38 }], glow: 0.12 },
  { id: 'blush', name: 'Blush Glow', css: 'brightness(1.07) saturate(1.12) contrast(.96)', tints: [{ color: '#ffc0d9', mode: 'screen', alpha: 0.12 }], glow: 0.38 },
  { id: 'strawberry', name: 'Strawberry', css: 'brightness(1.08) contrast(.92) saturate(1.05)', tints: [{ color: '#ff9ec4', mode: 'soft-light', alpha: 0.35 }], fade: { color: '#5a2a3c', alpha: 0.35 }, glow: 0.18 },
  { id: 'cotton', name: 'Cotton Candy', css: 'saturate(1.15) brightness(1.05)', tints: [{ grad: ['#ff9ecb', '#ffd6ea', '#9fd4ff'], mode: 'soft-light', alpha: 0.55 }], glow: 0.15 },
  { id: 'peach', name: 'Peachy', css: 'sepia(.12) saturate(1.2) brightness(1.05)', tints: [{ color: '#ffb38a', mode: 'soft-light', alpha: 0.32 }] },
  { id: 'golden', name: 'Golden Hour', css: 'sepia(.2) saturate(1.3) contrast(1.05)', tints: [{ color: '#ffb347', mode: 'overlay', alpha: 0.16 }], leak: 0.55, vignette: 0.18 },
  { id: 'film', name: 'Film ’98', css: 'contrast(1.1) saturate(.88) sepia(.12)', tints: [{ color: '#ff9e7a', mode: 'soft-light', alpha: 0.12 }], fade: { color: '#2b2530', alpha: 0.3 }, grain: 0.14, vignette: 0.3 },
  { id: 'polaroid', name: 'Polaroid', css: 'contrast(.92) brightness(1.08) saturate(.85) sepia(.08)', tints: [{ color: '#8fe0cf', mode: 'soft-light', alpha: 0.14 }], fade: { color: '#3a3030', alpha: 0.35 }, vignette: 0.22 },
  { id: 'vintage', name: 'Vintage', css: 'sepia(.45) contrast(.95) brightness(1.05) saturate(.85)', grain: 0.12, vignette: 0.38 },
  { id: 'y2k', name: 'Y2K', css: 'saturate(1.35) contrast(1.12) brightness(1.04)', tints: [{ grad: ['#ff3fa4', '#7a5cff', '#33d6ff'], mode: 'overlay', alpha: 0.22 }], glow: 0.28, grain: 0.06 },
  { id: 'lavender', name: 'Lavender', css: 'saturate(1.02) brightness(1.04)', tints: [{ color: '#c9a7ff', mode: 'soft-light', alpha: 0.42 }], glow: 0.12 },
  { id: 'cool', name: 'Cool Girl', css: 'saturate(.9) contrast(1.06) brightness(1.04)', tints: [{ color: '#7fb8ff', mode: 'soft-light', alpha: 0.3 }] },
  { id: 'vivid', name: 'Vivid', css: 'saturate(1.45) contrast(1.12)' },
  { id: 'softbw', name: 'Soft B&W', css: 'grayscale(1) contrast(1.02) brightness(1.08)', glow: 0.22, fade: { color: '#303030', alpha: 0.25 } },
  { id: 'noir', name: 'Noir', css: 'grayscale(1) contrast(1.4) brightness(.96)', vignette: 0.5, grain: 0.1 },
];
const filterById = (id) => FILTERS.find((f) => f.id === id) || FILTERS[0];

/* ---------------- Layouts ---------------- */
const LAYOUTS = {
  single: { id: 'single', name: 'Single', shots: 1, aspect: null, icon: [1, 1, 30, 22] },
  polaroid: { id: 'polaroid', name: 'Polaroid', shots: 1, aspect: 1, icon: [1, 1, 24, 24] },
  strip3: { id: 'strip3', name: 'Strip ×3', shots: 3, aspect: 4 / 3, icon: [1, 3, 18, 9] },
  strip4: { id: 'strip4', name: 'Strip ×4', shots: 4, aspect: 4 / 3, icon: [1, 4, 16, 7] },
  grid: { id: 'grid', name: 'Grid 2×2', shots: 4, aspect: 1, icon: [2, 2, 11, 11] },
};

/* 4×6 print layouts (classic photobooth prints). Units: landscape 150×100, portrait 100×150.
   slots = photo boxes, text = caption box (or { caption, date } for split text). */
const R = (x, y, w, h) => ({ x, y, w, h });
const TEMPLATES = {
  hero3: { name: 'Big + 3', W: 150, H: 100,
    slots: [R(5, 5, 71.33, 53.5), R(5, 61.5, 44.67, 33.5), R(52.67, 61.5, 44.67, 33.5), R(100.33, 61.5, 44.67, 33.5)],
    text: R(79.33, 5, 65.67, 53.5) },
  four: { name: '4-up', W: 150, H: 100,
    slots: [R(9.5, 5, 64, 36), R(76.5, 5, 64, 36), R(9.5, 44, 64, 36), R(76.5, 44, 64, 36)],
    text: R(5, 82, 140, 13) },
  trionote: { name: '3 + note', W: 150, H: 100,
    slots: [R(5, 5, 68.5, 43.5), R(76.5, 5, 68.5, 43.5), R(5, 51.5, 68.5, 43.5)],
    text: R(76.5, 51.5, 68.5, 43.5) },
  notetrio: { name: 'Note + 3', W: 150, H: 100,
    slots: [R(5, 5, 68.5, 43.5), R(5, 51.5, 68.5, 43.5), R(76.5, 51.5, 68.5, 43.5)],
    text: R(76.5, 5, 68.5, 43.5) },
  duonote: { name: '2 + note', W: 150, H: 100,
    slots: [R(5, 5, 68.5, 43.5), R(5, 51.5, 68.5, 43.5)],
    text: R(76.5, 5, 68.5, 90) },
  side: { name: 'Side by side', W: 150, H: 100,
    slots: [R(5, 30, 68.5, 43), R(76.5, 30, 68.5, 43)],
    text: { caption: R(5, 5, 140, 22), date: R(5, 76, 140, 19) } },
  tallduo: { name: 'Tall duo', W: 100, H: 150,
    slots: [R(5, 5, 90, 58), R(5, 66, 90, 58)],
    text: R(5, 127, 90, 18) },
  postcard: { name: 'Postcard', W: 150, H: 100,
    slots: [R(5, 5, 140, 75)],
    text: R(5, 83, 140, 12) },
};
Object.entries(TEMPLATES).forEach(([id, t]) => {
  LAYOUTS[id] = { id, name: t.name, shots: t.slots.length, tpl: t, print: true };
});

/** Aspect ratio (w/h) of photo #i in a layout, or null = camera's own shape. */
function shotAspect(L, i) {
  if (L.tpl) { const sl = L.tpl.slots[Math.min(i, L.tpl.slots.length - 1)]; return sl.w / sl.h; }
  return L.aspect;
}
/** Aspect of the photo about to be taken (drives the live preview shape). */
function nextShotAspect() {
  const L = LAYOUTS[state.layout];
  const i = state.shots.length >= L.shots ? 0 : state.shots.length;
  return shotAspect(L, i);
}

/* ---------------- Frames ---------------- */
const FRAMES = [
  { id: 'bubblegum', name: 'Bubblegum', bg: '#ffc2da', ink: '#b0225f' },
  { id: 'blush', name: 'Blush', bg: '#ffe6ef', ink: '#c43c7a' },
  { id: 'hotpink', name: 'Hot pink', bg: '#ff4f9a', ink: '#ffffff' },
  { id: 'cherry', name: 'Cherry', bg: '#c8174a', ink: '#ffffff' },
  { id: 'ombre', name: 'Ombré', gradient: ['#ffd1e3', '#ff9cc8', '#c9a7ff'], ink: '#ffffff' },
  { id: 'hearts', name: 'Hearts', bg: '#ffd0e3', pattern: 'hearts', ink: '#b0225f' },
  { id: 'gingham', name: 'Gingham', bg: '#ffffff', pattern: 'gingham', ink: '#c43c7a' },
  { id: 'dots', name: 'Polka', bg: '#ff8fbf', pattern: 'dots', ink: '#ffffff' },
  { id: 'lavender', name: 'Lavender', bg: '#e7dcff', ink: '#6b4fb3' },
  { id: 'cream', name: 'Cream', bg: '#fff7ef', ink: '#b0225f' },
  { id: 'white', name: 'White', bg: '#ffffff', ink: '#333333' },
  { id: 'black', name: 'Black', bg: '#1c1a1d', ink: '#ffc2da' },
];

const FONTS = [
  { id: 'pacifico', name: 'Script', style: '', family: '"Pacifico", cursive', scale: 0.85 },
  { id: 'caveat', name: 'Handwritten', style: '700', family: '"Caveat", cursive', scale: 1.2 },
  { id: 'playfair', name: 'Elegant', style: 'italic 600', family: '"Playfair Display", serif', scale: 0.92 },
  { id: 'quicksand', name: 'Simple', style: '700', family: '"Quicksand", sans-serif', scale: 0.78 },
  { id: 'typewriter', name: 'Typewriter', style: '700', family: '"Courier New", Courier, monospace', scale: 0.8 },
];

const STICKER_SETS = {
  none: { name: 'None', items: [] },
  hearts: { name: '💗 Hearts', items: [{ t: 'heart', c: '#ff4f9a' }, { t: 'heart', c: '#ff8fc1' }, { t: 'heart', c: '#ff2d6f' }, { t: 'heart', c: '#ffb3d1' }] },
  sparkle: { name: '✨ Sparkles', items: [{ t: 'sparkle', c: '#ffffff' }, { t: 'sparkle', c: '#ffd36e' }, { t: 'star', c: '#ffd36e' }, { t: 'sparkle', c: '#ff8fc1' }] },
  flowers: { name: '🌸 Flowers', items: [{ t: 'flower', c: '#ff8fc1' }, { t: 'flower', c: '#ffffff' }, { t: 'flower', c: '#c9a7ff' }] },
  mix: { name: '💖 Cute mix', items: [{ t: 'heart', c: '#ff4f9a' }, { t: 'sparkle', c: '#ffd36e' }, { t: 'flower', c: '#ff8fc1' }, { t: 'star', c: '#ffffff' }, { t: 'heart', c: '#ffb3d1' }] },
  bows: { name: '🎀 Bows', items: [{ e: '🎀' }, { e: '🎀' }, { e: '💗' }] },
  berries: { name: '🍓 Berries', items: [{ e: '🍓' }, { e: '🍒' }, { e: '🌸' }] },
};

/* ---------------- State ---------------- */
const DEFAULT_DESIGN = { frame: 'bubblegum', stickers: 'hearts', sprinkle: true, caption: '', font: 'pacifico', showDate: true, rounded: true, seed: 7 };
const saved = JSON.parse(localStorage.getItem('pinkbooth.settings') || '{}');
const state = {
  filterId: saved.filterId || 'rose',
  layout: LAYOUTS[saved.layout] ? saved.layout : 'strip4',
  timer: saved.timer ?? 3,
  mirror: saved.mirror ?? true,
  screenFlash: saved.screenFlash ?? false,
  ring: saved.ring ?? false,
  muted: saved.muted ?? false,
  adj: Object.assign({ bright: 0, soft: 0, warm: 0 }, saved.adj),
  design: Object.assign({}, DEFAULT_DESIGN, saved.design),
  deviceId: saved.deviceId || null,
  facing: saved.facing || 'user',
  busy: false,
  cancel: false,
  shots: [],
};
function persist() {
  const { filterId, layout, timer, mirror, screenFlash, ring, muted, adj, design, deviceId, facing } = state;
  localStorage.setItem('pinkbooth.settings', JSON.stringify({ filterId, layout, timer, mirror, screenFlash, ring, muted, adj, design, deviceId, facing }));
}

/* ---------------- Elements ---------------- */
const video = document.createElement('video');
video.muted = true; video.playsInline = true; video.autoplay = true;
video.setAttribute('playsinline', ''); video.setAttribute('muted', ''); // iOS needs the attributes
Object.assign(video.style, { position: 'fixed', width: '1px', height: '1px', opacity: '0', pointerEvents: 'none', left: '-10px' });
document.body.appendChild(video);

const preview = $('#preview');
let pctx = null; // created on first frame (needs CANVAS_FILTER_OK, defined below)
const stage = $('#stage');
let stream = null;
let videoReady = false;

/* ---------------- Rendering engine ---------------- */
const scratch = document.createElement('canvas');
const sctx = scratch.getContext('2d');

const noise = document.createElement('canvas');
noise.width = noise.height = 256;
{
  const nctx = noise.getContext('2d');
  const img = nctx.createImageData(256, 256);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 128 + (Math.random() - 0.5) * 255;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  nctx.putImageData(img, 0, 0);
}

/* ---- Device capabilities ---- */
const IS_TOUCH = matchMedia('(pointer: coarse)').matches;
const IS_IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
// Max pixels for one output image. iOS Safari refuses canvases above ~16.7M px and has a tight memory budget.
const MAX_OUTPUT_PIXELS = IS_IOS ? 9e6 : IS_TOUCH ? 14e6 : 40e6;
const MAX_SHOT_SIDE = IS_IOS ? 2560 : IS_TOUCH ? 3200 : 4096;
const CANVAS_FILTER_OK = (() => {
  if (new URLSearchParams(location.search).has('nofilter')) return false; // test hook for the fallback path
  try {
    const c = document.createElement('canvas');
    c.width = c.height = 2;
    const x = c.getContext('2d', { willReadFrequently: true });
    if (!('filter' in x)) return false;
    x.filter = 'brightness(0)';
    x.fillStyle = '#ffffff';
    x.fillRect(0, 0, 2, 2);
    return x.getImageData(0, 0, 1, 1).data[0] < 10;
  } catch (_) { return false; }
})();

/* Fallback for browsers without canvas ctx.filter: turn the CSS filter list into one colour matrix. */
const matrixCache = new Map();
function cssToMatrix(css) {
  if (matrixCache.has(css)) return matrixCache.get(css);
  // m = 3x4 affine matrix [r g b offset] per row, values in 0..255 space
  let m = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
  const mul = (a, b) => { // a after b
    const r = [];
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) r[i * 4 + j] = a[i * 4] * b[j] + a[i * 4 + 1] * b[4 + j] + a[i * 4 + 2] * b[8 + j];
      r[i * 4 + 3] = a[i * 4] * b[3] + a[i * 4 + 1] * b[7] + a[i * 4 + 2] * b[11] + a[i * 4 + 3];
    }
    return r;
  };
  const re = /([a-z-]+)\(([^)]+)\)/g;
  let t;
  while ((t = re.exec(css))) {
    const name = t[1];
    const v = parseFloat(t[2]);
    let f = null;
    if (name === 'brightness') f = [v, 0, 0, 0, 0, v, 0, 0, 0, 0, v, 0];
    else if (name === 'contrast') { const o = 127.5 * (1 - v); f = [v, 0, 0, o, 0, v, 0, o, 0, 0, v, o]; }
    else if (name === 'saturate') {
      f = [0.213 + 0.787 * v, 0.715 - 0.715 * v, 0.072 - 0.072 * v, 0,
        0.213 - 0.213 * v, 0.715 + 0.285 * v, 0.072 - 0.072 * v, 0,
        0.213 - 0.213 * v, 0.715 - 0.715 * v, 0.072 + 0.928 * v, 0];
    } else if (name === 'grayscale') {
      const a = 1 - Math.min(1, v);
      f = [0.2126 + 0.7874 * a, 0.7152 - 0.7152 * a, 0.0722 - 0.0722 * a, 0,
        0.2126 - 0.2126 * a, 0.7152 + 0.2848 * a, 0.0722 - 0.0722 * a, 0,
        0.2126 - 0.2126 * a, 0.7152 - 0.7152 * a, 0.0722 + 0.9278 * a, 0];
    } else if (name === 'sepia') {
      const a = 1 - Math.min(1, v);
      f = [0.393 + 0.607 * a, 0.769 - 0.769 * a, 0.189 - 0.189 * a, 0,
        0.349 - 0.349 * a, 0.686 + 0.314 * a, 0.168 - 0.168 * a, 0,
        0.272 - 0.272 * a, 0.534 - 0.534 * a, 0.131 + 0.869 * a, 0];
    } else if (name === 'hue-rotate') {
      const r = (v * Math.PI) / 180, c = Math.cos(r), sn = Math.sin(r);
      f = [0.213 + c * 0.787 - sn * 0.213, 0.715 - c * 0.715 - sn * 0.715, 0.072 - c * 0.072 + sn * 0.928, 0,
        0.213 - c * 0.213 + sn * 0.143, 0.715 + c * 0.285 + sn * 0.14, 0.072 - c * 0.072 - sn * 0.283, 0,
        0.213 - c * 0.213 - sn * 0.787, 0.715 - c * 0.715 + sn * 0.715, 0.072 + c * 0.928 + sn * 0.072, 0];
    }
    if (f) m = mul(f, m);
  }
  matrixCache.set(css, m);
  return m;
}
function applyMatrix(ctx, w, h, m) {
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  const [a0, a1, a2, a3, b0, b1, b2, b3, c0, c1, c2, c3] = m;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2];
    d[i] = a0 * r + a1 * g + a2 * b + a3;
    d[i + 1] = b0 * r + b1 * g + b2 * b + b3;
    d[i + 2] = c0 * r + c1 * g + c2 * b + c3;
  }
  ctx.putImageData(img, 0, 0);
}

function cropRect(vw, vh, aspect) {
  if (!aspect) return { sx: 0, sy: 0, sw: vw, sh: vh };
  if (vw / vh > aspect) {
    const sw = vh * aspect;
    return { sx: (vw - sw) / 2, sy: 0, sw, sh: vh };
  }
  const sh = vw / aspect;
  return { sx: 0, sy: (vh - sh) / 2, sw: vw, sh };
}

function fillTint(ctx, w, h, t) {
  ctx.save();
  ctx.globalCompositeOperation = t.mode || 'soft-light';
  ctx.globalAlpha = t.alpha;
  if (t.grad) {
    const g = ctx.createLinearGradient(0, 0, w, h);
    t.grad.forEach((c, i) => g.addColorStop(i / (t.grad.length - 1), c));
    ctx.fillStyle = g;
  } else ctx.fillStyle = t.color;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

function applyGlow(ctx, w, h, amount) {
  const sw = Math.max(16, Math.round(w / 4));
  const sh = Math.max(16, Math.round(h / 4));
  if (scratch.width !== sw || scratch.height !== sh) { scratch.width = sw; scratch.height = sh; }
  else sctx.clearRect(0, 0, sw, sh);
  if (CANVAS_FILTER_OK) {
    sctx.filter = `blur(${Math.max(1, sw * 0.012).toFixed(2)}px)`;
    sctx.drawImage(ctx.canvas, 0, 0, w, h, 0, 0, sw, sh);
    sctx.filter = 'none';
  } else {
    // no blur filter: shrink hard, then smooth back up (cheap soft-focus)
    const tw = Math.max(8, Math.round(sw / 6)), th = Math.max(8, Math.round(sh / 6));
    sctx.imageSmoothingQuality = 'high';
    sctx.drawImage(ctx.canvas, 0, 0, w, h, 0, 0, tw, th);
    sctx.drawImage(scratch, 0, 0, tw, th, 0, 0, sw, sh);
  }
  ctx.save();
  ctx.imageSmoothingQuality = 'high';
  ctx.globalCompositeOperation = 'screen';
  ctx.globalAlpha = Math.min(0.6, amount * 0.55);
  ctx.drawImage(scratch, 0, 0, w, h);
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = Math.min(0.45, amount * 0.42);
  ctx.drawImage(scratch, 0, 0, w, h);
  ctx.restore();
}

/** Draws `src` (crop rect `sr`) into ctx at w×h with filter `f` + touch-ups. */
function renderTo(ctx, src, sr, w, h, f, o = {}) {
  const adj = o.adj || { bright: 0, soft: 0, warm: 0 };
  const parts = [];
  if (f.css) parts.push(f.css);
  if (adj.bright) parts.push(`brightness(${(1 + adj.bright / 100).toFixed(3)})`);

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.clearRect(0, 0, w, h);
  const css = parts.join(' ');
  if (CANVAS_FILTER_OK) ctx.filter = css || 'none';
  if (o.mirror) { ctx.translate(w, 0); ctx.scale(-1, 1); }
  ctx.drawImage(src, sr.sx, sr.sy, sr.sw, sr.sh, 0, 0, w, h);
  ctx.restore();
  if (!CANVAS_FILTER_OK && css) applyMatrix(ctx, w, h, cssToMatrix(css));

  (f.tints || []).forEach((t) => fillTint(ctx, w, h, t));
  if (adj.warm) {
    fillTint(ctx, w, h, { color: adj.warm > 0 ? '#ff9a3c' : '#3c8cff', mode: 'soft-light', alpha: (Math.abs(adj.warm) / 100) * 0.7 });
  }
  if (f.fade) fillTint(ctx, w, h, { color: f.fade.color, mode: 'screen', alpha: f.fade.alpha });

  const glow = (f.glow || 0) + ((adj.soft || 0) / 100) * 0.75;
  if (glow > 0.01) applyGlow(ctx, w, h, glow);

  if (f.leak) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = f.leak;
    const r = Math.max(w, h) * 0.75;
    const g = ctx.createRadialGradient(w * 0.92, h * 0.08, 0, w * 0.92, h * 0.08, r);
    g.addColorStop(0, 'rgba(255,150,90,.65)');
    g.addColorStop(0.45, 'rgba(255,110,160,.22)');
    g.addColorStop(1, 'rgba(255,110,160,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
  if (f.vignette) {
    ctx.save();
    const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.32, w / 2, h / 2, Math.hypot(w, h) / 2);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, `rgba(0,0,0,${f.vignette})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
  if (f.grain) {
    const p = ctx.createPattern(noise, 'repeat');
    const s = Math.max(1, w / 1400);
    const m = new DOMMatrix();
    if (o.animate) m.translateSelf(Math.random() * 256, Math.random() * 256);
    m.scaleSelf(s, s);
    p.setTransform(m);
    ctx.save();
    ctx.globalCompositeOperation = 'overlay';
    ctx.globalAlpha = f.grain;
    ctx.fillStyle = p;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
}

/* ---------------- Camera ---------------- */
function stopStream() {
  if (stream) stream.getTracks().forEach((t) => t.stop());
  stream = null;
  videoReady = false;
}

function showStageMsg(text, showRetry = false) {
  $('#stageMsg').classList.remove('hidden');
  $('#stageMsgText').textContent = text;
  $('#retryCam').classList.toggle('hidden', !showRetry);
}

async function startCamera(deviceId = IS_TOUCH ? null : state.deviceId) {
  stopStream();
  showStageMsg('Starting the camera… (tap Allow if asked ♡)');
  if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
    showStageMsg('The camera only works on a secure link (https:// or localhost). Open Pink Booth from its https link ♡', false);
    return;
  }
  // Phones/tablets: ask for the biggest sensor mode (usually 4:3, up to 12 MP). Computers: up to 4K.
  const base = IS_TOUCH
    ? { width: { ideal: 4096 }, height: { ideal: 4096 }, frameRate: { ideal: 30 } }
    : { width: { ideal: 3840 }, height: { ideal: 2160 }, frameRate: { ideal: 30 } };
  const attempts = [
    deviceId ? { ...base, deviceId: { exact: deviceId } } : { ...base, facingMode: { ideal: state.facing } },
    { facingMode: { ideal: state.facing }, width: { ideal: 1920 }, height: { ideal: 1920 } },
    { ...base },
    true,
  ];
  let err;
  for (const v of attempts) {
    try { stream = await navigator.mediaDevices.getUserMedia({ video: v, audio: false }); break; }
    catch (e) { err = e; }
  }
  if (!stream) {
    const denied = err && (err.name === 'NotAllowedError' || err.name === 'SecurityError');
    showStageMsg(denied
      ? 'Camera access is blocked. Click the camera icon in Chrome’s address bar → Allow, then press the button.'
      : 'Couldn’t find a camera. Make sure no other app (Zoom, FaceTime…) is using it.', true);
    return;
  }
  video.srcObject = stream;
  try { await video.play(); } catch (_) { /* autoplay with muted is fine */ }
  if (!video.videoWidth) await new Promise((r) => video.addEventListener('loadedmetadata', r, { once: true }));
  videoReady = true;
  $('#stageMsg').classList.add('hidden');

  const track = stream.getVideoTracks()[0];
  const settings = track.getSettings();
  state.deviceId = settings.deviceId || state.deviceId;
  if (settings.facingMode === 'user' || settings.facingMode === 'environment') state.facing = settings.facingMode;
  updateResTag();
  persist();
  await listCameras();
  fitStage();
  updateThumbs();
  keepAwake();
}

function updateResTag() {
  if (!video.videoWidth) return;
  $('#resTag').textContent = `${video.videoWidth}×${video.videoHeight} ${qualityLabel(video.videoWidth, video.videoHeight)}`;
}
// Phones rotate the stream when the device turns
video.addEventListener('resize', () => { updateResTag(); fitStage(); });

/* Keep the screen on while the booth is open; restart the camera after coming back to the app */
let wakeLock = null;
async function keepAwake() {
  try {
    if ('wakeLock' in navigator && document.visibilityState === 'visible' && !wakeLock) {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => { wakeLock = null; });
    }
  } catch (_) { /* not allowed: fine */ }
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') return;
  const t = stream && stream.getVideoTracks()[0];
  if (!t || t.readyState === 'ended') { if (stream || videoReady) startCamera(); }
  else { video.play().catch(() => {}); keepAwake(); }
});

async function flipCamera() {
  if (state.busy) return;
  if (IS_TOUCH) {
    state.facing = state.facing === 'environment' ? 'user' : 'environment';
    state.mirror = state.facing === 'user';
    $('#optMirror').checked = state.mirror;
    persist();
    await startCamera(null);
  } else {
    const ids = [...$('#cameraSelect').options].map((o) => o.value);
    if (ids.length < 2) return;
    const next = ids[(ids.indexOf(state.deviceId) + 1) % ids.length];
    state.deviceId = next;
    await startCamera(next);
  }
}

function qualityLabel(w, h) {
  const p = Math.min(w, h);
  if (p >= 2160) return '· 4K';
  if (p >= 1440) return '· 2K';
  if (p >= 1080) return '· Full HD';
  if (p >= 720) return '· HD';
  return '';
}

async function listCameras() {
  const sel = $('#cameraSelect');
  const devices = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'videoinput');
  sel.innerHTML = '';
  devices.forEach((d, i) => {
    const o = document.createElement('option');
    o.value = d.deviceId;
    o.textContent = d.label || `Camera ${i + 1}`;
    if (d.deviceId === state.deviceId) o.selected = true;
    sel.appendChild(o);
  });
  sel.disabled = devices.length < 2;
  $('#flipCam').classList.toggle('hidden', devices.length < 2);
}

/* ---------------- Stage + live preview ---------------- */
function currentAspect() {
  const a = nextShotAspect();
  if (a) return a;
  return videoReady ? video.videoWidth / video.videoHeight : 16 / 9;
}

function fitStage() {
  const area = $('#stageArea');
  const aw = area.clientWidth;
  const ah = area.clientHeight;
  const ar = currentAspect();
  let w = aw, h = aw / ar;
  if (h > ah) { h = ah; w = h * ar; }
  stage.style.width = `${Math.floor(w)}px`;
  stage.style.height = `${Math.floor(h)}px`;
}

function loop() {
  requestAnimationFrame(loop);
  if (!videoReady || video.readyState < 2) return;
  const L = LAYOUTS[state.layout];
  const c = cropRect(video.videoWidth, video.videoHeight, nextShotAspect());
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let pw = Math.round(stage.clientWidth * dpr);
  let ph = Math.round(stage.clientHeight * dpr);
  const maxSide = CANVAS_FILTER_OK ? (IS_TOUCH ? 1280 : 1600) : 860;
  const cap = Math.min(1, maxSide / Math.max(pw, ph), c.sw / pw);
  pw = Math.max(2, Math.round(pw * cap));
  ph = Math.max(2, Math.round(ph * cap));
  if (preview.width !== pw || preview.height !== ph) { preview.width = pw; preview.height = ph; }
  if (!pctx) pctx = preview.getContext('2d', { willReadFrequently: !CANVAS_FILTER_OK });
  renderTo(pctx, video, c, pw, ph, filterById(state.filterId), { mirror: state.mirror, adj: state.adj, animate: true });
}

/* ---------------- Filter strip ---------------- */
function buildFilters() {
  const wrap = $('#filters');
  wrap.innerHTML = '';
  FILTERS.forEach((f) => {
    const b = document.createElement('button');
    b.className = 'fbtn';
    b.dataset.id = f.id;
    b.setAttribute('role', 'option');
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const s = document.createElement('span');
    s.textContent = f.name;
    b.append(c, s);
    b.addEventListener('click', () => setFilter(f.id));
    wrap.appendChild(b);
  });
  markFilter();
}

function markFilter() {
  $$('#filters .fbtn').forEach((b) => b.classList.toggle('active', b.dataset.id === state.filterId));
  $('#filterTag').textContent = filterById(state.filterId).name;
  const active = $('#filters .fbtn.active');
  if (active) active.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
}

function stepFilter(dir) {
  const i = FILTERS.findIndex((f) => f.id === state.filterId);
  setFilter(FILTERS[(i + dir + FILTERS.length) % FILTERS.length].id);
}

function setFilter(id) {
  state.filterId = id;
  markFilter();
  persist();
}

function updateThumbs() {
  if (!videoReady || document.hidden) return;
  const c = cropRect(video.videoWidth, video.videoHeight, 1);
  $$('#filters .fbtn').forEach((b) => {
    const cv = b.querySelector('canvas');
    renderTo(cv.getContext('2d'), video, c, cv.width, cv.height, filterById(b.dataset.id), { mirror: state.mirror, adj: state.adj });
  });
}
setInterval(updateThumbs, 700);

/* ---------------- Side panel ---------------- */
function buildLayouts() {
  const wrap = $('#layouts');
  wrap.innerHTML = '';
  let group = null;
  Object.values(LAYOUTS).forEach((L) => {
    const g = L.print ? '4×6 prints' : 'Strips & photos';
    if (g !== group) {
      group = g;
      const h = document.createElement('div');
      h.className = 'lgroup';
      h.textContent = g;
      wrap.appendChild(h);
    }
    const b = document.createElement('button');
    b.className = 'lbtn';
    b.dataset.id = L.id;
    const icon = document.createElement('div');
    if (L.tpl) {
      const t = L.tpl, k = 36 / Math.max(t.W, t.H);
      icon.className = 'licon tpl';
      icon.style.width = `${t.W * k}px`;
      icon.style.height = `${t.H * k}px`;
      const boxes = t.slots.map((r) => [r, 'i']);
      const tr = t.text.caption ? [t.text.caption, t.text.date] : [t.text];
      tr.forEach((r) => boxes.push([r, 'b']));
      boxes.forEach(([r, tag]) => {
        const e = document.createElement(tag);
        Object.assign(e.style, { left: `${r.x * k}px`, top: `${r.y * k}px`, width: `${r.w * k}px`, height: `${r.h * k}px` });
        icon.appendChild(e);
      });
    } else {
      const [cols, rows, cw, ch] = L.icon;
      icon.className = 'licon';
      icon.style.gridTemplateColumns = `repeat(${cols}, ${cw}px)`;
      if (L.id === 'polaroid') icon.style.paddingBottom = '8px';
      for (let i = 0; i < cols * rows; i++) {
        const cell = document.createElement('i');
        cell.style.width = `${cw}px`;
        cell.style.height = `${ch}px`;
        icon.appendChild(cell);
      }
    }
    const label = document.createElement('span');
    label.textContent = L.name;
    b.append(icon, label);
    b.addEventListener('click', () => {
      if (state.busy) return;
      cancelManual(true);
      state.layout = L.id;
      state.shots = [];
      renderTray();
      markLayout();
      fitStage();
      persist();
    });
    wrap.appendChild(b);
  });
  markLayout();
}
function markLayout() {
  $$('#layouts .lbtn').forEach((b) => b.classList.toggle('active', b.dataset.id === state.layout));
}

function bindPanel() {
  $$('#timerSeg button').forEach((b) => {
    b.classList.toggle('active', Number(b.dataset.v) === state.timer);
    b.addEventListener('click', () => {
      state.timer = Number(b.dataset.v);
      if (state.timer) cancelManual(true);
      $$('#timerSeg button').forEach((x) => x.classList.toggle('active', x === b));
      persist();
    });
  });

  const sliders = { adjBright: 'bright', adjSoft: 'soft', adjWarm: 'warm' };
  Object.entries(sliders).forEach(([elId, key]) => {
    const el = $('#' + elId);
    el.value = state.adj[key];
    el.addEventListener('input', () => { state.adj[key] = Number(el.value); persist(); });
  });
  $('#resetAdj').addEventListener('click', () => {
    state.adj = { bright: 0, soft: 0, warm: 0 };
    Object.entries(sliders).forEach(([elId, key]) => { $('#' + elId).value = 0; });
    persist();
  });

  const mirror = $('#optMirror');
  mirror.checked = state.mirror;
  mirror.addEventListener('change', () => { state.mirror = mirror.checked; persist(); });

  const flash = $('#optFlash');
  flash.checked = state.screenFlash;
  flash.addEventListener('change', () => { state.screenFlash = flash.checked; persist(); });

  const ring = $('#optRing');
  ring.checked = state.ring;
  document.body.classList.toggle('ring', state.ring);
  ring.addEventListener('change', () => {
    state.ring = ring.checked;
    document.body.classList.toggle('ring', state.ring);
    persist();
  });

  $('#cameraSelect').addEventListener('change', (e) => { state.deviceId = e.target.value; startCamera(e.target.value); });
  $('#retryCam').addEventListener('click', () => startCamera());

  const mute = $('#muteBtn');
  const paintMute = () => { mute.textContent = state.muted ? '🔇' : '🔊'; };
  paintMute();
  mute.addEventListener('click', () => { state.muted = !state.muted; paintMute(); persist(); });
}

/* ---------------- Sounds ---------------- */
let actx;
function audio() {
  if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
  if (actx.state === 'suspended') actx.resume();
  return actx;
}
function beep(freq = 880, dur = 0.12, vol = 0.2) {
  if (state.muted) return;
  const a = audio();
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = 'sine';
  o.frequency.value = freq;
  const t = a.currentTime;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
}
function shutterSound() {
  if (state.muted) return;
  const a = audio();
  const len = Math.floor(a.sampleRate * 0.18);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    const env = i < len * 0.25 ? Math.exp(-i / (len * 0.04)) : Math.exp(-(i - len * 0.25) / (len * 0.05)) * 0.8;
    d[i] = (Math.random() * 2 - 1) * env;
  }
  const src = a.createBufferSource();
  src.buffer = buf;
  const bp = a.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = 2600;
  bp.Q.value = 0.8;
  const g = a.createGain();
  g.gain.value = 0.6;
  src.connect(bp).connect(g).connect(a.destination);
  src.start();
}
function chime() {
  if (state.muted) return;
  [880, 1175, 1568].forEach((f, i) => setTimeout(() => beep(f, 0.25, 0.12), i * 110));
}

/* ---------------- Shooting ---------------- */
async function countdown(n) {
  const el = $('#countdown');
  for (let k = n; k > 0; k--) {
    if (state.cancel) { el.innerHTML = ''; return false; }
    el.classList.remove('pop');
    el.innerHTML = `<span>${k}</span>`;
    void el.offsetWidth;
    el.classList.add('pop');
    beep(k === 1 ? 1175 : 880, 0.12);
    for (let t = 0; t < 10; t++) {
      if (state.cancel) { el.innerHTML = ''; return false; }
      await sleep(100);
    }
  }
  el.innerHTML = '';
  return !state.cancel;
}

async function captureShot() {
  const sf = $('#screenFlash');
  if (state.screenFlash) {
    sf.classList.add('on');
    await sleep(380); // give the camera a moment to expose for the extra light
  }
  const L = LAYOUTS[state.layout];
  const c = cropRect(video.videoWidth, video.videoHeight, nextShotAspect());
  const raw = document.createElement('canvas');
  const k = Math.min(1, MAX_SHOT_SIDE / Math.max(c.sw, c.sh));
  raw.width = Math.round(c.sw * k);
  raw.height = Math.round(c.sh * k);
  const rctx = raw.getContext('2d');
  rctx.imageSmoothingQuality = 'high';
  rctx.drawImage(video, c.sx, c.sy, c.sw, c.sh, 0, 0, raw.width, raw.height);
  shutterSound();
  if (navigator.vibrate) navigator.vibrate(25);
  if (state.screenFlash) setTimeout(() => sf.classList.remove('on'), 120);
  const fl = $('#flash');
  fl.classList.remove('go');
  void fl.offsetWidth;
  fl.classList.add('go');
  return raw;
}

/* Timer "Off": every tap takes a photo instantly; she sets the pace between poses. */
function setManualUI(next, total) {
  const counter = $('#shotCounter');
  const label = $('#shootBtn .shoot-inner');
  if (next == null) {
    counter.classList.remove('show');
    label.textContent = 'Snap!';
    return;
  }
  counter.textContent = `Pose ♡ then tap Snap for photo ${next} of ${total}`;
  counter.classList.add('show');
  label.textContent = `${next}/${total}`;
}

function cancelManual(quiet) {
  if (!state.manual) return;
  state.manual = false;
  state.shots = [];
  renderTray();
  setManualUI(null);
  if (!quiet) toast('Cancelled');
}

async function snapInstant() {
  const L = LAYOUTS[state.layout];
  if (!state.manual) { // start a new set
    state.manual = true;
    state.shots = [];
  }
  state.busy = true;
  const raw = await captureShot();
  state.shots.push({ raw, mirror: state.mirror });
  state.busy = false;
  renderTray();
  if (state.shots.length < L.shots) { setManualUI(state.shots.length + 1, L.shots); return; }
  state.manual = false;
  setManualUI(null);
  chime();
  openResult();
}

async function shoot() {
  if (state.busy) return;
  if (!videoReady) { toast('The camera isn’t ready yet'); return; }
  audio(); // unlock audio on user gesture
  if (state.timer === 0) return snapInstant();
  cancelManual(true);
  const L = LAYOUTS[state.layout];
  state.busy = true;
  state.cancel = false;
  state.shots = [];
  renderTray();
  document.body.classList.add('shooting');
  $('#shootBtn').disabled = true;
  const counter = $('#shotCounter');

  for (let i = 0; i < L.shots; i++) {
    if (L.shots > 1) { counter.textContent = `Photo ${i + 1} of ${L.shots}`; counter.classList.add('show'); }
    const secs = i === 0 ? state.timer : Math.max(2, Math.min(state.timer, 3));
    const ok = secs ? await countdown(secs) : !state.cancel;
    if (!ok) break;
    const raw = await captureShot();
    state.shots.push({ raw, mirror: state.mirror });
    renderTray();
    if (i < L.shots - 1) await sleep(700);
  }

  counter.classList.remove('show');
  document.body.classList.remove('shooting');
  $('#shootBtn').disabled = false;
  state.busy = false;

  if (state.cancel) {
    state.shots = [];
    renderTray();
    toast('Cancelled');
    return;
  }
  chime();
  await sleep(150);
  openResult();
}

function renderTray() {
  fitStage(); // the next photo slot may have a different shape
  const tray = $('#tray');
  const L = LAYOUTS[state.layout];
  tray.innerHTML = '';
  for (let i = 0; i < L.shots; i++) {
    const slot = document.createElement('div');
    slot.className = 'slot';
    const s = state.shots[i];
    if (s) {
      slot.classList.add('filled');
      const c = document.createElement('canvas');
      c.width = 108; c.height = 108;
      renderTo(c.getContext('2d'), s.raw, cropRect(s.raw.width, s.raw.height, 1), 108, 108, filterById(state.filterId), { mirror: s.mirror, adj: state.adj });
      slot.appendChild(c);
    } else slot.textContent = i + 1;
    tray.appendChild(slot);
  }
  const complete = state.shots.length === L.shots && !state.busy;
  tray.classList.toggle('ready', complete);
  tray.title = complete ? 'Open your photos again' : 'Your shots';
}
$('#tray').addEventListener('click', () => {
  if (!state.busy && state.shots.length === LAYOUTS[state.layout].shots) openResult();
});

/* ---------------- Stickers (vector, crisp at any size) ---------------- */
function rngFrom(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function heartPath(ctx, s) {
  ctx.beginPath();
  ctx.moveTo(0, -s * 0.18);
  ctx.bezierCurveTo(-s * 0.05, -s * 0.38, -s * 0.5, -s * 0.38, -s * 0.5, -s * 0.06);
  ctx.bezierCurveTo(-s * 0.5, s * 0.18, -s * 0.2, s * 0.34, 0, s * 0.5);
  ctx.bezierCurveTo(s * 0.2, s * 0.34, s * 0.5, s * 0.18, s * 0.5, -s * 0.06);
  ctx.bezierCurveTo(s * 0.5, -s * 0.38, s * 0.05, -s * 0.38, 0, -s * 0.18);
  ctx.closePath();
}
function sparklePath(ctx, s) {
  const R = s / 2, r = R * 0.16;
  ctx.beginPath();
  ctx.moveTo(0, -R);
  ctx.quadraticCurveTo(r, -r, R, 0);
  ctx.quadraticCurveTo(r, r, 0, R);
  ctx.quadraticCurveTo(-r, r, -R, 0);
  ctx.quadraticCurveTo(-r, -r, 0, -R);
  ctx.closePath();
}
function starPath(ctx, s) {
  const R = s / 2, r = R * 0.48;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r : R;
    ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr);
  }
  ctx.closePath();
}
function flowerPath(ctx, s) {
  const pr = s * 0.21, d = s * 0.27;
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
    const x = Math.cos(a) * d, y = Math.sin(a) * d;
    ctx.moveTo(x + pr, y);
    ctx.arc(x, y, pr, 0, Math.PI * 2);
  }
}
function drawSticker(ctx, item, x, y, s, rot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  if (item.e) {
    ctx.font = `${Math.round(s)}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(120,20,60,.25)';
    ctx.shadowBlur = s * 0.08;
    ctx.shadowOffsetY = s * 0.03;
    ctx.fillText(item.e, 0, 0);
    ctx.restore();
    return;
  }
  const paths = { heart: heartPath, sparkle: sparklePath, star: starPath, flower: flowerPath };
  paths[item.t](ctx, s);
  const isWhite = item.c.toLowerCase() === '#ffffff';
  ctx.lineJoin = 'round';
  ctx.lineWidth = s * 0.12;
  ctx.strokeStyle = isWhite ? '#ff8fc1' : '#ffffff';
  ctx.shadowColor = 'rgba(120,20,60,.22)';
  ctx.shadowBlur = s * 0.1;
  ctx.shadowOffsetY = s * 0.03;
  ctx.stroke();
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = item.c;
  ctx.fill();
  if (item.t === 'flower') {
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.14, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd36e';
    ctx.fill();
  }
  if (item.t === 'heart') { // little shine
    ctx.beginPath();
    ctx.ellipse(-s * 0.22, -s * 0.12, s * 0.07, s * 0.11, -0.6, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    ctx.fill();
  }
  ctx.restore();
}

function placeStickers(ctx, cells, footer, W, design) {
  const set = STICKER_SETS[design.stickers];
  if (!set || !set.items.length) return;
  const rng = rngFrom(design.seed);
  const pick = () => set.items[Math.floor(rng() * set.items.length)];
  const many = cells.length > 1;
  cells.forEach((c) => {
    const corners = [0, 1, 2, 3].sort(() => rng() - 0.5).slice(0, many ? 1 + (rng() < 0.55 ? 1 : 0) : 3);
    corners.forEach((i) => {
      const cx = i % 2 ? c.x + c.w : c.x;
      const cy = i < 2 ? c.y : c.y + c.h;
      const s = Math.min(c.w, c.h) * (0.13 + rng() * 0.08);
      const dx = (i % 2 ? -1 : 1) * s * (0.05 + rng() * 0.2);
      const dy = (i < 2 ? 1 : -1) * s * (0.05 + rng() * 0.2);
      drawSticker(ctx, pick(), cx + dx, cy + dy, s, (rng() - 0.5) * 0.9);
    });
  });
  if (footer && footer.h > W * 0.08) {
    const s = footer.h * 0.34;
    drawSticker(ctx, pick(), footer.x + footer.w * 0.1, footer.y + footer.h * 0.5, s, -0.3);
    drawSticker(ctx, pick(), footer.x + footer.w * 0.9, footer.y + footer.h * 0.48, s * 0.85, 0.35);
  }
}

/* ---------------- Themed frames (drawn in code: sharp at any size) ----------------
   paint(ctx, g) draws the background art, over(ctx, g) draws on top of the photos.
   g = { W, H, u, pad, cells, footer, rng }  (u = 1% of a photo's width) */
function tapePiece(ctx, x, y, w, rot, u) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.shadowColor = 'rgba(80,50,20,.18)';
  ctx.shadowBlur = u * 0.6;
  ctx.fillStyle = 'rgba(244,233,200,.8)';
  ctx.fillRect(-w / 2, -w * 0.16, w, w * 0.32);
  ctx.restore();
}
function crescent(ctx, x, y, R, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.rect(-R * 2, -R * 2, R * 4, R * 4);
  ctx.arc(R * 0.42, -R * 0.22, R * 0.86, 0, Math.PI * 2);
  ctx.clip('evenodd');
  ctx.shadowColor = 'rgba(255,233,168,.6)';
  ctx.shadowBlur = R * 0.5;
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}
function snowflake(ctx, x, y, s, rot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(1, s * 0.09);
  ctx.strokeStyle = 'rgba(255,255,255,.9)';
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(0, -s / 2);
    ctx.moveTo(0, -s * 0.3); ctx.lineTo(s * 0.12, -s * 0.4);
    ctx.moveTo(0, -s * 0.3); ctx.lineTo(-s * 0.12, -s * 0.4);
    ctx.stroke();
  }
  ctx.restore();
}
const leftCells = (g) => g.cells.filter((c) => c.x <= g.pad + 1);

const THEMES = [
  {
    id: 'cinema', name: 'Cinema', emoji: '🎬', theme: true, ink: '#f4efe4', font: 'typewriter', minPad: 9,
    paint(ctx, g) {
      const { W, H, pad } = g;
      const grd = ctx.createLinearGradient(0, 0, W, 0);
      grd.addColorStop(0, '#0a0a0a'); grd.addColorStop(0.5, '#1b1b1b'); grd.addColorStop(1, '#0a0a0a');
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, W, H);
      const hw = pad * 0.36, hh = hw * 0.74, step = hh * 2.05;
      ctx.fillStyle = '#efe9dc';
      for (let y = step * 0.45; y < H - hh; y += step) {
        for (const x of [pad * 0.42 - hw / 2, W - pad * 0.42 - hw / 2]) {
          ctx.beginPath(); ctx.roundRect(x, y, hw, hh, hh * 0.25); ctx.fill();
        }
      }
    },
    over(ctx, g) {
      const { W, H, pad } = g;
      ctx.save();
      ctx.fillStyle = '#f5a623';
      ctx.globalAlpha = 0.9;
      ctx.font = `700 ${Math.max(7, pad * 0.15)}px "Courier New", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      leftCells(g).forEach((c, i) => {
        ctx.save(); ctx.translate(pad * 0.82, c.y + c.h / 2); ctx.rotate(-Math.PI / 2);
        ctx.fillText(`${i + 1}  ▸  ${i + 1}A`, 0, 0); ctx.restore();
      });
      ctx.save(); ctx.translate(W - pad * 0.82, H / 2); ctx.rotate(Math.PI / 2);
      ctx.fillText('PINK BOOTH 400  ♡  PINK BOOTH 400', 0, 0); ctx.restore();
      ctx.restore();
    },
  },
  {
    id: 'adventure', name: 'Adventure', emoji: '🧭', theme: true, ink: '#5b3a1e', font: 'typewriter', sideArt: true,
    paint(ctx, g) {
      const { W, H, u, rng } = g;
      const grd = ctx.createLinearGradient(0, 0, W * 0.3, H);
      grd.addColorStop(0, '#efe0bf'); grd.addColorStop(1, '#d8bf93');
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, W, H);
      const n = Math.min(2500, Math.round((W * H) / (u * u * 6)));
      for (let i = 0; i < n; i++) {
        ctx.fillStyle = `rgba(110,75,40,${(0.04 + rng() * 0.1).toFixed(3)})`;
        ctx.fillRect(rng() * W, rng() * H, u * 0.25, u * 0.25);
      }
      ctx.strokeStyle = 'rgba(120,80,40,.22)';
      ctx.lineWidth = Math.max(1, u * 0.22);
      for (let k = 0; k < 3; k++) {
        const cx = rng() * W, cy = rng() * H, base = (6 + rng() * 8) * u, ph = rng() * 6.28;
        for (let ring = 1; ring <= 7; ring++) {
          const R = base * ring * 0.6;
          ctx.beginPath();
          for (let a = 0; a <= 72; a++) {
            const t = (a / 72) * Math.PI * 2;
            const rr = R * (1 + 0.12 * Math.sin(3 * t + ph) + 0.07 * Math.sin(5 * t + ph * 1.7));
            const x = cx + Math.cos(t) * rr, y = cy + Math.sin(t) * rr * 0.8;
            if (a) ctx.lineTo(x, y); else ctx.moveTo(x, y);
          }
          ctx.closePath();
          ctx.stroke();
        }
      }
      ctx.save();
      ctx.setLineDash([2 * u, 1.5 * u]);
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(160,70,40,.6)';
      ctx.lineWidth = Math.max(1.5, u * 0.5);
      let x = W * 0.08, y = H * 0.96;
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let i = 1; i <= 5; i++) {
        const nx = W * (0.08 + (0.84 * i) / 5), ny = H * (0.96 - (0.9 * i) / 5);
        ctx.quadraticCurveTo(x + (rng() - 0.5) * W * 0.7, (y + ny) / 2, nx, ny);
        x = nx; y = ny;
      }
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = '#b5432c';
      ctx.lineWidth = Math.max(2, u * 0.7);
      const s = 1.6 * u;
      ctx.beginPath(); ctx.moveTo(x - s, y - s); ctx.lineTo(x + s, y + s); ctx.moveTo(x + s, y - s); ctx.lineTo(x - s, y + s); ctx.stroke();
      ctx.restore();
    },
    over(ctx, g) {
      const { W, u, pad, footer, rng } = g;
      g.cells.forEach((c) => {
        tapePiece(ctx, c.x + c.w * 0.04, c.y + c.h * 0.02, c.w * 0.16, -0.7 + (rng() - 0.5) * 0.2, u);
        tapePiece(ctx, c.x + c.w * 0.96, c.y + c.h * 0.02, c.w * 0.16, 0.7 + (rng() - 0.5) * 0.2, u);
      });
      const R = Math.min(footer.h * 0.3, 7 * u);
      if (R < 2 * u) return;
      ctx.save();
      ctx.translate(g.artR - R * 1.2, footer.y + footer.h * 0.48);
      ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,248,230,.85)'; ctx.fill();
      ctx.lineWidth = R * 0.06; ctx.strokeStyle = '#6b4423'; ctx.stroke();
      for (let i = 0; i < 4; i++) {
        ctx.save(); ctx.rotate((i * Math.PI) / 2);
        ctx.beginPath(); ctx.moveTo(0, -R * 0.82); ctx.lineTo(R * 0.15, 0); ctx.lineTo(-R * 0.15, 0); ctx.closePath();
        ctx.fillStyle = i === 0 ? '#b5432c' : '#6b4423'; ctx.fill(); ctx.restore();
      }
      ctx.beginPath(); ctx.arc(0, 0, R * 0.08, 0, Math.PI * 2); ctx.fillStyle = '#f4e9c8'; ctx.fill();
      ctx.restore();
    },
  },
  {
    id: 'starry', name: 'Starry Night', emoji: '🌙', theme: true, ink: '#ffe9a8', font: 'playfair', sideArt: true,
    paint(ctx, g) {
      const { W, H, u, rng } = g;
      const grd = ctx.createLinearGradient(0, 0, 0, H);
      grd.addColorStop(0, '#0a1238'); grd.addColorStop(0.6, '#1d2263'); grd.addColorStop(1, '#4a2a6e');
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, W, H);
      const n = Math.min(1400, Math.round((W * H) / (u * u * 10)));
      for (let i = 0; i < n; i++) {
        ctx.beginPath();
        ctx.arc(rng() * W, rng() * H, (0.08 + rng() ** 3 * 0.35) * u, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${(0.35 + rng() * 0.65).toFixed(2)})`;
        ctx.fill();
      }
      ctx.save();
      ctx.shadowColor = 'rgba(255,243,196,.8)';
      ctx.shadowBlur = u;
      ctx.fillStyle = '#fff3c4';
      for (let i = 0; i < 10 + g.cells.length * 3; i++) {
        ctx.save(); ctx.translate(rng() * W, rng() * H);
        sparklePath(ctx, (1.6 + rng() * 2.4) * u); ctx.fill(); ctx.restore();
      }
      ctx.restore();
    },
    over(ctx, g) {
      const { u, pad, footer } = g;
      const R = Math.min(footer.h * 0.26, 6 * u);
      if (R >= 2 * u) crescent(ctx, g.artL + R * 1.3, footer.y + footer.h * 0.48, R, '#ffe9a8');
    },
  },
  {
    id: 'retro', name: 'Retro 70s', emoji: '🌈', theme: true, ink: '#7a3e1d', font: 'pacifico',
    paint(ctx, g) {
      const { W, H, u, pad, footer } = g;
      ctx.fillStyle = '#f6e3bd';
      ctx.fillRect(0, 0, W, H);
      const cx = W / 2, cy = H / 2, R = Math.hypot(W, H), rays = 36, st = (Math.PI * 2) / rays;
      ctx.fillStyle = 'rgba(233,139,42,.13)';
      for (let i = 0; i < rays; i += 2) {
        ctx.beginPath(); ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, R, i * st, (i + 1) * st); ctx.closePath(); ctx.fill();
      }
      const colors = ['#7a3e1d', '#c8552a', '#e98b2a', '#f2bf3c'];
      const th = pad * 0.6 / 4;
      colors.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(0, i * th, W, th + 0.5); });
      const bh = Math.min(footer.h * 0.16, 5 * u) / 4;
      colors.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(0, H - (i + 1) * bh, W, bh + 0.5); });
    },
  },
  {
    id: 'party', name: 'Party', emoji: '🎉', theme: true, ink: '#ff4f9a', font: 'pacifico',
    paint(ctx, g) {
      const { W, H, u, rng } = g;
      ctx.fillStyle = '#fffaf2';
      ctx.fillRect(0, 0, W, H);
      const colors = ['#ff4f9a', '#ffd36e', '#5ec8ff', '#7ee0a8', '#c9a7ff', '#ff8a5b'];
      const n = Math.min(900, Math.round((W * H) / (u * u * 16)));
      for (let i = 0; i < n; i++) {
        ctx.save();
        ctx.translate(rng() * W, rng() * H);
        ctx.rotate(rng() * Math.PI);
        ctx.fillStyle = colors[Math.floor(rng() * colors.length)];
        const k = rng();
        if (k < 0.55) ctx.fillRect(-0.7 * u, -0.3 * u, 1.4 * u, 0.6 * u);
        else if (k < 0.85) { ctx.beginPath(); ctx.arc(0, 0, 0.45 * u, 0, Math.PI * 2); ctx.fill(); }
        else {
          ctx.lineWidth = 0.3 * u; ctx.strokeStyle = ctx.fillStyle; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(-u, 0); ctx.quadraticCurveTo(-0.5 * u, -0.8 * u, 0, 0); ctx.quadraticCurveTo(0.5 * u, 0.8 * u, u, 0); ctx.stroke();
        }
        ctx.restore();
      }
    },
  },
  {
    id: 'holiday', name: 'Christmas', emoji: '🎄', theme: true, ink: '#ffffff', font: 'pacifico', caption: 'merry christmas ♡',
    paint(ctx, g) {
      const { W, H, u, pad, rng } = g;
      const grd = ctx.createLinearGradient(0, 0, 0, H);
      grd.addColorStop(0, '#1f6b45'); grd.addColorStop(1, '#114a2f');
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, W, H);
      const n = Math.min(1500, Math.round((W * H) / (u * u * 12)));
      for (let i = 0; i < n; i++) {
        ctx.beginPath();
        ctx.arc(rng() * W, rng() * H, (0.1 + rng() * 0.3) * u, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${(0.25 + rng() * 0.6).toFixed(2)})`;
        ctx.fill();
      }
      for (let i = 0; i < 8 + g.cells.length * 2; i++) snowflake(ctx, rng() * W, rng() * H, (2 + rng() * 1.6) * u, rng());
      // candy-cane border
      const b = pad * 0.32;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, W, H);
      ctx.rect(b, b, W - 2 * b, H - 2 * b);
      ctx.clip('evenodd');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#d42a3a';
      const s = b * 1.2;
      for (let k = -H; k < W + H; k += s * 2) {
        ctx.beginPath(); ctx.moveTo(k, 0); ctx.lineTo(k + s, 0); ctx.lineTo(k + s - H, H); ctx.lineTo(k - H, H); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    },
  },
  {
    id: 'newyear', name: 'New Year', emoji: '🎆', theme: true, ink: '#f5d37a', font: 'playfair', minPad: 7,
    caption: (d) => `happy new year ${d.getMonth() === 11 ? d.getFullYear() + 1 : d.getFullYear()}`,
    paint(ctx, g) {
      const { W, H, u, pad, rng } = g;
      const grd = ctx.createLinearGradient(0, 0, 0, H);
      grd.addColorStop(0, '#05060f'); grd.addColorStop(1, '#161c40');
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, W, H);
      const n = Math.min(1200, Math.round((W * H) / (u * u * 12)));
      for (let i = 0; i < n; i++) {
        ctx.fillStyle = `rgba(245,211,122,${(0.2 + rng() * 0.7).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(rng() * W, rng() * H, (0.08 + rng() * 0.25) * u, 0, Math.PI * 2); ctx.fill();
      }
      const colors = ['#f5d37a', '#ff7eb3', '#ffffff', '#9fd4ff'];
      ctx.save();
      ctx.lineCap = 'round';
      for (let b = 0; b < 4 + g.cells.length * 2; b++) {
        const cx = rng() * W, cy = rng() * H, R = (5 + rng() * 6) * u, col = colors[Math.floor(rng() * colors.length)];
        const ft = g.footer; // keep fireworks out of the caption area
        if (cx > ft.x - R && cx < ft.x + ft.w + R && cy > ft.y - R && cy < ft.y + ft.h + R) continue;
        ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 0.25 * u;
        ctx.shadowColor = col; ctx.shadowBlur = u;
        for (let k = 0; k < 18; k++) {
          const a = (k / 18) * Math.PI * 2 + rng() * 0.1;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(a) * R * 0.25, cy + Math.sin(a) * R * 0.25);
          ctx.lineTo(cx + Math.cos(a) * R * 0.85, cy + Math.sin(a) * R * 0.85);
          ctx.stroke();
          ctx.beginPath(); ctx.arc(cx + Math.cos(a) * R, cy + Math.sin(a) * R, 0.3 * u, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.restore();
      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = Math.max(1, 0.35 * u);
      ctx.strokeRect(pad * 0.35, pad * 0.35, W - pad * 0.7, H - pad * 0.7);
      ctx.globalAlpha = 0.5;
      ctx.strokeRect(pad * 0.5, pad * 0.5, W - pad, H - pad);
      ctx.globalAlpha = 1;
    },
  },
  {
    id: 'valentine', name: 'Valentine’s', emoji: '💘', theme: true, ink: '#ffffff', font: 'pacifico', minPad: 7, caption: 'be mine ♡',
    paint(ctx, g) {
      const { W, H, u, pad, rng } = g;
      const grd = ctx.createLinearGradient(0, 0, W * 0.3, H);
      grd.addColorStop(0, '#ff6b96'); grd.addColorStop(1, '#d6245a');
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, W, H);
      const n = Math.min(260, Math.round((W * H) / (u * u * 60)));
      for (let i = 0; i < n; i++) {
        ctx.save(); ctx.translate(rng() * W, rng() * H); ctx.rotate((rng() - 0.5) * 0.8);
        heartPath(ctx, (2 + rng() * 2.5) * u);
        ctx.fillStyle = `rgba(255,255,255,${(0.12 + rng() * 0.22).toFixed(2)})`; ctx.fill(); ctx.restore();
      }
      // lace scallops on all edges
      const r = pad * 0.16, step = r * 1.7, band = pad * 0.1;
      ctx.fillStyle = '#fff5f8';
      ctx.fillRect(0, 0, W, band); ctx.fillRect(0, H - band, W, band);
      ctx.fillRect(0, 0, band, H); ctx.fillRect(W - band, 0, band, H);
      for (let x = 0; x <= W; x += step) {
        ctx.beginPath(); ctx.arc(x, band, r, 0, Math.PI * 2); ctx.arc(x, H - band, r, 0, Math.PI * 2); ctx.fill();
      }
      for (let y = 0; y <= H; y += step) {
        ctx.beginPath(); ctx.arc(band, y, r, 0, Math.PI * 2); ctx.arc(W - band, y, r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#ff6b96';
      for (let x = step / 2; x <= W; x += step) {
        ctx.beginPath(); ctx.arc(x, band * 0.5, r * 0.25, 0, Math.PI * 2); ctx.arc(x, H - band * 0.5, r * 0.25, 0, Math.PI * 2); ctx.fill();
      }
    },
  },
  {
    id: 'birthday', name: 'Birthday', emoji: '🎂', theme: true, ink: '#ff4f9a', font: 'pacifico', minPad: 8, sideArt: true, caption: 'happy birthday!',
    paint(ctx, g) {
      const { W, H, u, pad, rng } = g;
      ctx.fillStyle = '#fff4fa';
      ctx.fillRect(0, 0, W, H);
      const pastel = ['#ffb3d1', '#ffe08a', '#a8e6ff', '#c9b6ff', '#b5f0c8', '#ffc29e'];
      const n = Math.min(500, Math.round((W * H) / (u * u * 30)));
      for (let i = 0; i < n; i++) {
        ctx.fillStyle = pastel[Math.floor(rng() * pastel.length)];
        ctx.globalAlpha = 0.55;
        ctx.beginPath(); ctx.arc(rng() * W, rng() * H, (0.3 + rng() * 0.5) * u, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      // bunting across the top
      const fh = pad * 0.62, fw = fh * 0.8, sag = pad * 0.12;
      const yAt = (x) => pad * 0.12 + Math.sin((x / W) * Math.PI) * sag;
      ctx.strokeStyle = '#c98aa6'; ctx.lineWidth = Math.max(1, 0.15 * u);
      ctx.beginPath();
      for (let x = 0; x <= W; x += W / 40) { if (x) ctx.lineTo(x, yAt(x)); else ctx.moveTo(x, yAt(x)); }
      ctx.stroke();
      let k = 0;
      for (let x = fw * 0.2; x < W - fw * 0.5; x += fw * 1.05, k++) {
        const y1 = yAt(x), y2 = yAt(x + fw);
        ctx.fillStyle = pastel[k % pastel.length];
        ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x + fw, y2); ctx.lineTo(x + fw / 2, (y1 + y2) / 2 + fh); ctx.closePath(); ctx.fill();
      }
    },
    over(ctx, g) {
      const { W, u, pad, footer } = g;
      const R = Math.min(footer.h * 0.24, 6 * u);
      if (R < 2 * u) return;
      [[g.artL + R * 1.2, '#ff8fc1'], [g.artR - R * 1.2, '#8fd3ff']].forEach(([x, col], i) => {
        const y = footer.y + footer.h * 0.4;
        ctx.save();
        ctx.strokeStyle = '#c98aa6'; ctx.lineWidth = Math.max(1, 0.15 * u);
        ctx.beginPath(); ctx.moveTo(x, y + R);
        ctx.bezierCurveTo(x + R * 0.4, y + R * 1.5, x - R * 0.4, y + R * 1.9, x + (i ? -1 : 1) * R * 0.2, y + R * 2.4);
        ctx.stroke();
        ctx.beginPath(); ctx.ellipse(x, y, R * 0.78, R, 0, 0, Math.PI * 2);
        ctx.fillStyle = col; ctx.fill();
        ctx.beginPath(); ctx.moveTo(x - R * 0.12, y + R * 1.12); ctx.lineTo(x + R * 0.12, y + R * 1.12); ctx.lineTo(x, y + R * 0.96); ctx.fill();
        ctx.beginPath(); ctx.ellipse(x - R * 0.3, y - R * 0.35, R * 0.14, R * 0.24, -0.5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fill();
        ctx.restore();
      });
    },
  },
  {
    id: 'summer', name: 'Summer', emoji: '🏖️', theme: true, ink: '#1b7fb6', font: 'caveat', sideArt: true, caption: 'summer lovin’',
    paint(ctx, g) {
      const { W, H, u, footer } = g;
      const grd = ctx.createLinearGradient(0, 0, 0, H);
      grd.addColorStop(0, '#7fd3ff'); grd.addColorStop(0.55, '#c8eeff'); grd.addColorStop(0.8, '#fff1cf'); grd.addColorStop(1, '#ffe0a3');
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, W, H);
      const wh = Math.min(footer.h * 0.22, 6 * u);
      [['#3fb6f0', 1], ['#7fd3ff', 0.66], ['#ffffff', 0.3]].forEach(([col, k]) => {
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.moveTo(0, H);
        for (let x = 0; x <= W; x += W / 60) ctx.lineTo(x, H - wh * k - Math.sin((x / W) * Math.PI * 6) * wh * 0.18);
        ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
      });
    },
    over(ctx, g) {
      const { u, pad, footer } = g;
      const R = Math.min(footer.h * 0.2, 5 * u);
      if (R < 2 * u) return;
      const x = g.artL + R * 1.6, y = footer.y + footer.h * 0.42;
      ctx.save();
      ctx.strokeStyle = '#ffb703'; ctx.lineWidth = R * 0.14; ctx.lineCap = 'round';
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * R * 1.25, y + Math.sin(a) * R * 1.25); ctx.lineTo(x + Math.cos(a) * R * 1.6, y + Math.sin(a) * R * 1.6); ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.fillStyle = '#ffd36e'; ctx.fill();
      ctx.restore();
    },
  },
  {
    id: 'halloween', name: 'Halloween', emoji: '🎃', theme: true, ink: '#ffb347', font: 'caveat', sideArt: true, caption: 'spooky cute',
    paint(ctx, g) {
      const { W, H, u, rng } = g;
      const grd = ctx.createLinearGradient(0, 0, 0, H);
      grd.addColorStop(0, '#3a2160'); grd.addColorStop(1, '#6b3574');
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < Math.min(600, (W * H) / (u * u * 25)); i++) {
        ctx.fillStyle = `rgba(255,236,200,${(0.2 + rng() * 0.5).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(rng() * W, rng() * H, (0.06 + rng() * 0.18) * u, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,179,71,.22)';
      ctx.beginPath(); ctx.arc(W * 0.8, H * 0.12, 14 * u, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0b0612';
      for (let i = 0; i < 6 + g.cells.length * 2; i++) {
        const s = (4 + rng() * 4) * u;
        ctx.save(); ctx.translate(rng() * W, rng() * H); ctx.rotate((rng() - 0.5) * 0.6);
        ctx.beginPath();
        ctx.moveTo(0, -s * 0.06);
        for (const side of [-1, 1]) {
          ctx.moveTo(0, -s * 0.06);
          ctx.quadraticCurveTo(side * s * 0.2, -s * 0.28, side * s * 0.5, -s * 0.18);
          ctx.quadraticCurveTo(side * s * 0.42, -s * 0.02, side * s * 0.46, s * 0.1);
          ctx.quadraticCurveTo(side * s * 0.33, 0, side * s * 0.28, s * 0.12);
          ctx.quadraticCurveTo(side * s * 0.18, 0.02 * s, side * s * 0.12, s * 0.14);
          ctx.quadraticCurveTo(side * s * 0.06, s * 0.04, 0, s * 0.12);
        }
        ctx.fill();
        ctx.beginPath(); ctx.ellipse(0, 0, s * 0.07, s * 0.11, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    },
    over(ctx, g) {
      const { W, u, pad, footer } = g;
      const R = Math.min(footer.h * 0.24, 6 * u);
      if (R < 2 * u) return;
      const x = g.artR - R * 1.3, y = footer.y + footer.h * 0.48;
      ctx.save();
      ctx.fillStyle = '#4e7a2c';
      ctx.fillRect(x - R * 0.08, y - R * 1.05, R * 0.16, R * 0.35);
      ['#e8741c', '#f28c28', '#e8741c'].forEach((c, i) => {
        ctx.beginPath(); ctx.ellipse(x + (i - 1) * R * 0.38, y, R * 0.55, R * 0.8, 0, 0, Math.PI * 2);
        ctx.fillStyle = c; ctx.fill();
      });
      ctx.fillStyle = '#3a1d0a';
      ctx.beginPath(); ctx.moveTo(x - R * 0.42, y - R * 0.15); ctx.lineTo(x - R * 0.2, y - R * 0.15); ctx.lineTo(x - R * 0.31, y - R * 0.38); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x + R * 0.42, y - R * 0.15); ctx.lineTo(x + R * 0.2, y - R * 0.15); ctx.lineTo(x + R * 0.31, y - R * 0.38); ctx.fill();
      ctx.beginPath(); ctx.arc(x, y + R * 0.15, R * 0.38, 0.15 * Math.PI, 0.85 * Math.PI); ctx.lineTo(x, y + R * 0.3); ctx.closePath(); ctx.fill();
      ctx.restore();
    },
  },
  {
    id: 'garden', name: 'Garden', emoji: '🌷', theme: true, ink: '#d94a85', font: 'playfair', caption: 'bloom with me',
    paint(ctx, g) {
      const { W, H, u, rng } = g;
      const grd = ctx.createLinearGradient(0, 0, 0, H);
      grd.addColorStop(0, '#f5fcf2'); grd.addColorStop(1, '#dff3dc');
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, W, H);
      const count = 24 + g.cells.length * 8;
      for (let i = 0; i < count; i++) {
        const x = rng() * W, y = rng() * H;
        ctx.save(); ctx.translate(x, y); ctx.rotate(rng() * Math.PI * 2);
        ctx.fillStyle = rng() < 0.5 ? '#8fd19e' : '#6fbf86';
        ctx.beginPath(); ctx.ellipse(0, -2.2 * u, 0.9 * u, 2 * u, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      const petals = ['#ff9cc8', '#ffc2dd', '#c9a7ff', '#ffffff', '#ffb38a'];
      for (let i = 0; i < count; i++) {
        const s = (2.4 + rng() * 2.6) * u;
        ctx.save(); ctx.translate(rng() * W, rng() * H); ctx.rotate(rng() * Math.PI);
        flowerPath(ctx, s); ctx.fillStyle = petals[Math.floor(rng() * petals.length)]; ctx.fill();
        ctx.beginPath(); ctx.arc(0, 0, s * 0.14, 0, Math.PI * 2); ctx.fillStyle = '#ffd36e'; ctx.fill();
        ctx.restore();
      }
    },
  },
];
{ // seasonal first
  const order = ['holiday', 'newyear', 'valentine', 'birthday', 'cinema', 'adventure', 'starry', 'retro', 'party', 'summer', 'halloween', 'garden'];
  THEMES.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
}
FRAMES.push(...THEMES);
const themeCaption = (t, d = new Date()) => (typeof t.caption === 'function' ? t.caption(d) : t.caption || '');

function renderThemeThumb(fr) {
  const c = document.createElement('canvas');
  const W = 200, H = 150, u = 2;
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  const pad = (fr.minPad || 6) * u;
  const footer = { x: 0, y: H - 34, w: W, h: 34 };
  const cell = { x: pad, y: pad, w: W - 2 * pad, h: H - pad - 34 };
  const g = { W, H, u, pad, cells: [cell], footer, ...artBounds(footer, W, pad, u), rng: rngFrom(3) };
  paintFrame(ctx, W, H, fr, u, g);
  const grd = ctx.createLinearGradient(cell.x, cell.y, cell.x + cell.w, cell.y + cell.h);
  grd.addColorStop(0, '#ffd6e6'); grd.addColorStop(1, '#f3a6c8');
  ctx.fillStyle = grd;
  ctx.beginPath(); ctx.roundRect(cell.x, cell.y, cell.w, cell.h, 4); ctx.fill();
  if (fr.over) fr.over(ctx, { ...g, rng: rngFrom(5) });
  return c.toDataURL();
}

/* ---------------- Frame painting ---------------- */
function makePatternTile(fr, u) {
  const t = document.createElement('canvas');
  const c = t.getContext('2d');
  if (fr.pattern === 'gingham') {
    const s = Math.max(4, Math.round(7 * u));
    t.width = t.height = s * 2;
    c.fillStyle = 'rgba(255,105,160,.26)';
    c.fillRect(0, 0, s, s * 2);
    c.fillRect(0, 0, s * 2, s);
  } else if (fr.pattern === 'hearts') {
    const s = Math.max(10, Math.round(14 * u));
    t.width = t.height = s;
    c.fillStyle = 'rgba(255,255,255,.8)';
    [[0.25, 0.25, -0.25], [0.75, 0.75, 0.25]].forEach(([x, y, r]) => {
      c.save(); c.translate(s * x, s * y); c.rotate(r); heartPath(c, s * 0.2); c.fill(); c.restore();
    });
  } else if (fr.pattern === 'dots') {
    const s = Math.max(8, Math.round(9 * u));
    t.width = t.height = s;
    c.fillStyle = 'rgba(255,255,255,.55)';
    [[0.25, 0.25], [0.75, 0.75]].forEach(([x, y]) => { c.beginPath(); c.arc(s * x, s * y, s * 0.13, 0, Math.PI * 2); c.fill(); });
  }
  return t;
}

function paintFrame(ctx, W, H, fr, u, g) {
  if (fr.paint) { fr.paint(ctx, g); return; }
  if (fr.gradient) {
    const g = ctx.createLinearGradient(0, 0, W * 0.4, H);
    fr.gradient.forEach((c, i, a) => g.addColorStop(i / (a.length - 1), c));
    ctx.fillStyle = g;
  } else ctx.fillStyle = fr.bg;
  ctx.fillRect(0, 0, W, H);
  if (fr.pattern) {
    ctx.fillStyle = ctx.createPattern(makePatternTile(fr, u), 'repeat');
    ctx.fillRect(0, 0, W, H);
  }
}

function formatDate(d) {
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).toLowerCase();
}

function drawFooterText(ctx, rect, W, design, fr, hasStickers, date) {
  const cap = design.caption.trim();
  const dateStr = design.showDate ? formatDate(date) : '';
  if (!cap && !dateStr) return;
  const font = FONTS.find((f) => f.id === design.font) || FONTS[0];
  const maxW = rect.w * (hasStickers ? 0.64 : 0.84);
  ctx.save();
  ctx.fillStyle = fr.ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const cx = rect.x + rect.w / 2, cy = rect.y + rect.h / 2;
  // sizes follow the box height, but never get huge in a big caption box
  const wide = rect.w / rect.h > 5; // short caption bar on a print: use more of its height
  let capSize = Math.min(rect.h * (dateStr ? (wide ? 0.46 : 0.34) : (wide ? 0.6 : 0.42)), rect.w * 0.16) * font.scale;
  const dateSize = Math.min(rect.h * (cap ? (wide ? 0.17 : 0.12) : (wide ? 0.3 : 0.18)), rect.w * (cap ? 0.05 : 0.07));
  if (cap) {
    ctx.font = `${font.style} ${capSize}px ${font.family}`;
    const w = ctx.measureText(cap).width;
    if (w > maxW) { capSize *= maxW / w; ctx.font = `${font.style} ${capSize}px ${font.family}`; }
  }
  let capY = cy, dateY = cy;
  if (cap && dateStr) {
    const gap = Math.max(capSize, dateSize * 2.2) * 0.35;
    const block = capSize + gap + dateSize;
    capY = cy - block / 2 + capSize / 2;
    dateY = capY + capSize / 2 + gap + dateSize / 2;
  }
  if (cap) ctx.fillText(cap, cx, capY);
  if (dateStr) {
    ctx.font = `700 ${dateSize}px "Quicksand", sans-serif`;
    if ('letterSpacing' in ctx) ctx.letterSpacing = `${(dateSize * 0.18).toFixed(1)}px`;
    ctx.globalAlpha = 0.8;
    ctx.fillText(dateStr, cx, dateY);
  }
  ctx.restore();
}

/** Where side art (moon, compass, balloons…) may go inside the text area. */
function artBounds(footer, W, pad, u) {
  return { artL: Math.max(pad, footer.x + 2 * u), artR: Math.min(W - pad, footer.x + footer.w - 2 * u) };
}

/** Draws one photo (filtered, cover-cropped to the box) with soft shadow and corners. */
function drawPhotoCell(ctx, tmp, shot, cell, f, adj, radius, u) {
  if (tmp.width !== cell.w || tmp.height !== cell.h) { tmp.width = cell.w; tmp.height = cell.h; }
  const tctx = tmp.getContext('2d');
  const src = cropRect(shot.raw.width, shot.raw.height, cell.w / cell.h);
  renderTo(tctx, shot.raw, src, cell.w, cell.h, f, { mirror: shot.mirror, adj });
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(cell.x, cell.y, cell.w, cell.h, radius);
  ctx.shadowColor = 'rgba(120,20,60,.2)';
  ctx.shadowBlur = 2.2 * u;
  ctx.shadowOffsetY = 0.6 * u;
  ctx.fillStyle = '#fff';
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.clip();
  ctx.drawImage(tmp, cell.x, cell.y);
  ctx.restore();
}

/** 4×6 print layouts: 3600×2400 px (600 dpi), smaller only if the device needs it. */
function composeTemplate(out, r, L) {
  const t = L.tpl, d = r.design;
  const fr = FRAMES.find((x) => x.id === d.frame) || FRAMES[0];
  const f = filterById(r.filterId);
  let k = 24;
  if (t.W * t.H * k * k > MAX_OUTPUT_PIXELS) k = Math.sqrt(MAX_OUTPUT_PIXELS / (t.W * t.H));
  const W = Math.round(t.W * k), H = Math.round(t.H * k);
  out.width = W;
  out.height = H;
  const ctx = out.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  const pad = 5 * k, u = pad / 6;
  const px = (b) => ({ x: Math.round(b.x * k), y: Math.round(b.y * k), w: Math.round(b.w * k), h: Math.round(b.h * k) });
  const cells = t.slots.map(px);
  const split = !!t.text.caption;
  const textRect = px(split ? t.text.caption : t.text);
  const dateRect = split ? px(t.text.date) : null;
  const geo = { W, H, u, pad, cells, footer: textRect, ...artBounds(textRect, W, pad, u), rng: rngFrom((d.seed ^ 0x5bd1e995) >>> 0) };
  paintFrame(ctx, W, H, fr, u, geo);
  const tmp = document.createElement('canvas');
  const radius = d.rounded ? 2.4 * u : 0;
  r.shots.forEach((s, i) => { if (cells[i]) drawPhotoCell(ctx, tmp, s, cells[i], f, r.adj, radius, u); });
  if (fr.over) fr.over(ctx, { ...geo, rng: rngFrom((d.seed ^ 0x2545f491) >>> 0) });
  const sprinkle = d.sprinkle !== false && d.stickers !== 'none';
  const narrow = (sprinkle && textRect.h > W * 0.06) || !!fr.sideArt;
  if (split) {
    drawFooterText(ctx, textRect, W, { ...d, showDate: false }, fr, narrow, r.date);
    drawFooterText(ctx, dateRect, W, { ...d, caption: '' }, fr, false, r.date);
  } else drawFooterText(ctx, textRect, W, d, fr, narrow, r.date);
  if (sprinkle) placeStickers(ctx, cells, textRect, W, d);
  return { W, H };
}

/** Builds the final framed image into `out`. Returns {W,H}. */
function compose(out, r) {
  const L = LAYOUTS[r.layout];
  if (L.tpl) return composeTemplate(out, r, L);
  const d = r.design;
  const fr = FRAMES.find((x) => x.id === d.frame) || FRAMES[0];
  const f = filterById(r.filterId);
  const first = r.shots[0].raw;
  const sw = first.width, sh = first.height;
  const hasText = !!(d.caption.trim() || d.showDate);
  const cols = L.id === 'grid' ? 2 : 1;
  const rows = Math.ceil(r.shots.length / cols);
  let cellW = { single: sw, polaroid: Math.min(sw, 2400), grid: Math.min(sw, 1800) }[L.id] ?? Math.min(sw, 2000);
  let cellH, u, pad, gap, footer, W, H;
  const measure = () => {
    cellH = Math.round((cellW * sh) / sw);
    u = cellW / 100;
    if (L.id === 'single') { pad = 3 * u; gap = 0; footer = hasText ? 13 * u : 3 * u; }
    else if (L.id === 'polaroid') { pad = 6 * u; gap = 0; footer = 30 * u; }
    else if (L.id === 'grid') { pad = 5 * u; gap = 3 * u; footer = hasText ? 22 * u : 5 * u; }
    else { pad = 6 * u; gap = 4 * u; footer = hasText ? 32 * u : 6 * u; }
    if (fr.minPad) pad = Math.max(pad, fr.minPad * u);
    W = Math.round(pad * 2 + cols * cellW + (cols - 1) * gap);
    H = Math.round(pad + rows * cellH + (rows - 1) * gap + footer);
  };
  measure();
  if (W * H > MAX_OUTPUT_PIXELS) { // keep within what this device can handle
    cellW = Math.floor(cellW * Math.sqrt(MAX_OUTPUT_PIXELS / (W * H)));
    measure();
  }
  out.width = W;
  out.height = H;
  const ctx = out.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  const cells = r.shots.map((s, i) => ({
    x: Math.round(pad + (i % cols) * (cellW + gap)),
    y: Math.round(pad + Math.floor(i / cols) * (cellH + gap)),
    w: cellW, h: cellH,
  }));
  const footerRect = { x: 0, y: H - footer, w: W, h: footer };
  const geo = { W, H, u, pad, cells, footer: footerRect, ...artBounds(footerRect, W, pad, u), rng: rngFrom((d.seed ^ 0x5bd1e995) >>> 0) };
  paintFrame(ctx, W, H, fr, u, geo);

  const tmp = document.createElement('canvas');
  tmp.width = cellW;
  tmp.height = cellH;
  const tctx = tmp.getContext('2d');
  const radius = d.rounded ? 2.4 * u : 0;
  r.shots.forEach((s, i) => {
    const { x, y } = cells[i];
    renderTo(tctx, s.raw, { sx: 0, sy: 0, sw: s.raw.width, sh: s.raw.height }, cellW, cellH, f, { mirror: s.mirror, adj: r.adj });
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, cellW, cellH, radius);
    ctx.shadowColor = 'rgba(120,20,60,.2)';
    ctx.shadowBlur = 2.2 * u;
    ctx.shadowOffsetY = 0.6 * u;
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.clip();
    ctx.drawImage(tmp, x, y);
    ctx.restore();
  });

  if (fr.over) fr.over(ctx, { ...geo, rng: rngFrom((d.seed ^ 0x2545f491) >>> 0) });
  const sprinkle = d.sprinkle !== false && d.stickers !== 'none';
  drawFooterText(ctx, footerRect, W, d, fr, (sprinkle && footer > W * 0.08) || !!fr.sideArt, r.date);
  if (sprinkle) placeStickers(ctx, cells, footerRect, W, d);
  return { W, H };
}

/* ---------------- Result screen ---------------- */
let result = null;
let composeQueued = false;

async function openResult() {
  result = {
    shots: state.shots.slice(),
    layout: state.layout,
    filterId: state.filterId,
    adj: { ...state.adj },
    design: state.design,
    date: new Date(),
    savedKey: null,
    placed: [],
  };
  studio.selected = null;
  $('#dlSheet').classList.toggle('hidden', !/^strip/.test(result.layout));
  $('#captionInput').value = state.design.caption;
  $('#optDate').checked = state.design.showDate;
  $('#optRounded').checked = state.design.rounded;
  $('#resultModal').classList.remove('hidden');
  // let the screen appear first, then do the heavier work
  await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));
  if (!result) return;
  buildResultFilters();
  markDesign();
  await ensureFonts();
  buildStickerGrid();
  recompose();
}

async function ensureFonts() {
  try {
    await Promise.race([
      Promise.all(FONTS.map((f) => document.fonts.load(`${f.style} 40px ${f.family}`)).concat(document.fonts.load('700 40px "Quicksand"'))),
      sleep(2500),
    ]);
  } catch (_) { /* offline: system fallback fonts */ }
}

function recompose() {
  if (composeQueued) return;
  composeQueued = true;
  requestAnimationFrame(() => {
    composeQueued = false;
    if (!result) return;
    const { W, H } = compose(studio.base, result);
    drawFinal();
    $('#resultSize').textContent = `${W} × ${H} px · ${(W * H / 1e6).toFixed(1)} MP`;
  });
}

function buildResultFilters() {
  const wrap = $('#resultFilters');
  wrap.innerHTML = '';
  const s = result.shots[0];
  // render the 16 previews from one small square copy instead of the full-size photo
  const c0 = cropRect(s.raw.width, s.raw.height, 1);
  const small = document.createElement('canvas');
  small.width = small.height = 280;
  const sctx2 = small.getContext('2d');
  sctx2.imageSmoothingQuality = 'high';
  sctx2.drawImage(s.raw, c0.sx, c0.sy, c0.sw, c0.sh, 0, 0, 280, 280);
  const c = { sx: 0, sy: 0, sw: 280, sh: 280 };
  FILTERS.forEach((f) => {
    const b = document.createElement('button');
    b.className = 'fbtn';
    b.dataset.id = f.id;
    const cv = document.createElement('canvas');
    cv.width = cv.height = 140;
    renderTo(cv.getContext('2d'), small, c, 140, 140, f, { mirror: s.mirror, adj: result.adj });
    const label = document.createElement('span');
    label.textContent = f.name;
    b.append(cv, label);
    b.addEventListener('click', () => { result.filterId = f.id; result.savedKey = null; markDesign(); recompose(); });
    wrap.appendChild(b);
  });
}

function buildDesignControls() {
  const sw = $('#frameSwatches');
  FRAMES.filter((fr) => !fr.theme).forEach((fr) => {
    const b = document.createElement('button');
    b.className = 'swatch';
    b.dataset.id = fr.id;
    b.title = fr.name;
    const t = document.createElement('canvas');
    t.width = t.height = 72;
    paintFrame(t.getContext('2d'), 72, 72, fr, 0.9);
    b.style.backgroundImage = `url(${t.toDataURL()})`;
    b.addEventListener('click', () => setDesign({ frame: fr.id }));
    sw.appendChild(b);
  });

  const tc = $('#themeCards');
  THEMES.forEach((fr) => {
    const b = document.createElement('button');
    b.className = 'theme-card';
    b.dataset.id = fr.id;
    const img = document.createElement('img');
    img.src = renderThemeThumb(fr);
    img.alt = '';
    const label = document.createElement('span');
    label.textContent = `${fr.emoji} ${fr.name}`;
    b.append(img, label);
    b.addEventListener('click', () => {
      const hadSprinkle = state.design.sprinkle !== false;
      const patch = { frame: fr.id, font: fr.font || state.design.font, sprinkle: false };
      // fill in a matching caption, but never overwrite something she typed herself
      const cur = state.design.caption.trim();
      if (!cur || THEMES.some((t) => themeCaption(t) === cur)) patch.caption = themeCaption(fr);
      setDesign(patch);
      $('#captionInput').value = state.design.caption;
      if (hadSprinkle) toast('Hearts off for this theme. Flip the switch to bring them back ♡');
    });
    tc.appendChild(b);
  });

  $('#optSprinkle').addEventListener('change', (e) => {
    const on = e.target.checked;
    setDesign(on ? { sprinkle: true, stickers: state.design.stickers === 'none' ? 'hearts' : state.design.stickers } : { sprinkle: false });
  });

  const sc = $('#stickerChips');
  Object.entries(STICKER_SETS).filter(([id]) => id !== 'none').forEach(([id, set]) => {
    const b = document.createElement('button');
    b.className = 'chip';
    b.dataset.id = id;
    b.textContent = set.name;
    b.addEventListener('click', () => setDesign({ stickers: id }));
    sc.appendChild(b);
  });
  $('#shuffleStickers').addEventListener('click', () => setDesign({ seed: Math.floor(Math.random() * 1e9) }));

  const fc = $('#fontChips');
  FONTS.forEach((f) => {
    const b = document.createElement('button');
    b.className = 'chip';
    b.dataset.id = f.id;
    b.textContent = f.name;
    b.style.fontFamily = f.family;
    b.addEventListener('click', () => setDesign({ font: f.id }));
    fc.appendChild(b);
  });

  $('#captionInput').addEventListener('input', (e) => setDesign({ caption: e.target.value }));
  $('#optDate').addEventListener('change', (e) => setDesign({ showDate: e.target.checked }));
  $('#optRounded').addEventListener('change', (e) => setDesign({ rounded: e.target.checked }));
}

function setDesign(patch) {
  state.design = Object.assign({}, state.design, patch);
  if (result) { result.design = state.design; result.savedKey = null; }
  persist();
  markDesign();
  recompose();
}

function markDesign() {
  const d = state.design;
  $$('#frameSwatches .swatch').forEach((b) => b.classList.toggle('active', b.dataset.id === d.frame));
  $$('#themeCards .theme-card').forEach((b) => b.classList.toggle('active', b.dataset.id === d.frame));
  const sprinkleOn = d.sprinkle !== false && d.stickers !== 'none';
  $('#optSprinkle').checked = sprinkleOn;
  $('#stickerChips').classList.toggle('hidden', !sprinkleOn);
  $$('#stickerChips .chip').forEach((b) => b.classList.toggle('active', b.dataset.id === d.stickers));
  $$('#fontChips .chip').forEach((b) => b.classList.toggle('active', b.dataset.id === d.font));
  if (result) $$('#resultFilters .fbtn').forEach((b) => b.classList.toggle('active', b.dataset.id === result.filterId));
}

function closeResult() {
  $('#resultModal').classList.add('hidden');
  result = null;
  studio.selected = null;
  studio.drag = null;
  $('#selBox').classList.add('hidden');
}

/* ---------------- Sticker studio (place, drag, resize, rotate) ---------------- */
// 3D emoji: Microsoft Fluent Emoji (MIT licence, see assets/stickers/LICENSE-fluent-emoji.txt)
const EMOJI_STICKERS = ['red-heart', 'pink-heart', 'sparkling-heart', 'growing-heart', 'heart-with-ribbon', 'two-hearts',
  'revolving-hearts', 'heart-with-arrow', 'beating-heart', 'heart-on-fire', 'white-heart', 'purple-heart', 'love-letter', 'kiss-mark',
  'ribbon', 'sparkles', 'glowing-star', 'shooting-star', 'dizzy', 'crown', 'gem-stone', 'ring', 'cherry-blossom', 'tulip', 'rose',
  'hibiscus', 'bouquet', 'butterfly', 'rainbow', 'cloud', 'sun', 'crescent-moon', 'strawberry', 'cherries', 'peach', 'shortcake',
  'birthday-cake', 'cupcake', 'doughnut', 'soft-ice-cream', 'lollipop', 'candy', 'bubble-tea', 'teddy-bear', 'cat-face', 'rabbit-face',
  'dog-face', 'bear', 'unicorn', 'pig-face', 'hatching-chick', 'smiling-face-with-hearts', 'face-blowing-a-kiss', 'kissing-face',
  'pleading-face', 'smiling-face-with-halo', 'winking-face-with-tongue', 'smiling-face-with-sunglasses', 'partying-face',
  'camera-with-flash', 'sunglasses', 'lipstick', 'handbag', 'dress', 'balloon', 'party-popper', 'wrapped-gift', 'hundred-points', 'fire',
  'musical-notes'];

const PINK_GRAD = ['#ff8fc1', '#ff3d8b'];
const WORDS = [
  { text: 'xoxo', fill: PINK_GRAD, stroke: '#ffffff' },
  { text: 'love you', fill: '#ffffff', stroke: '#ff4f9a' },
  { text: 'cutie', fill: PINK_GRAD, stroke: '#ffffff' },
  { text: 'BESTIES', fill: '#ffffff', stroke: '#ff4f9a', font: '"Quicksand", sans-serif', style: '700' },
  { text: 'mwah!', fill: '#c8174a', stroke: '#ffd6e6' },
  { text: 'so cute', fill: PINK_GRAD, stroke: '#ffffff', font: '"Caveat", cursive', style: '700' },
  { text: 'my love', fill: '#ffffff', stroke: '#c8174a' },
  { text: 'SLAY', fill: PINK_GRAD, stroke: '#ffffff', font: '"Quicksand", sans-serif', style: '700' },
  { text: 'hello gorgeous', fill: '#ff4f9a', stroke: '#ffffff', font: '"Caveat", cursive', style: '700' },
  { text: 'babe', fill: ['#c9a7ff', '#ff8fc1'], stroke: '#ffffff' },
  { text: 'date night', fill: '#ffffff', stroke: '#ff7eb3', font: '"Playfair Display", serif', style: 'italic 600' },
  { text: 'forever ♡', fill: PINK_GRAD, stroke: '#ffffff', font: '"Caveat", cursive', style: '700' },
  { text: 'yay!', fill: '#ffd36e', stroke: '#ff4f9a' },
  { text: 'us ♡', fill: '#ffffff', stroke: '#ff4f9a' },
];
const SHAPES = [
  { t: 'heart', c: '#ff4f9a' }, { t: 'heart', c: '#ffb3d1' }, { t: 'heart', c: '#c8174a' }, { t: 'heart', c: '#ffffff' },
  { t: 'sparkle', c: '#ffd36e' }, { t: 'sparkle', c: '#ffffff' }, { t: 'sparkle', c: '#ff8fc1' }, { t: 'star', c: '#ffd36e' },
  { t: 'star', c: '#ff8fc1' }, { t: 'flower', c: '#ff8fc1' }, { t: 'flower', c: '#ffffff' }, { t: 'flower', c: '#c9a7ff' },
];

const studio = {
  tab: 'cute',
  base: document.createElement('canvas'), // frame + photos (no placed stickers)
  selected: null,
  drag: null,
  mine: [],
  mineUrls: [],
  thumbs: new Map(),
};
const stickerCache = new Map(); // lib id -> drawable (img / canvas / bitmap)
let nextPid = 1;

function loadImage(src) {
  return new Promise((res, rej) => {
    const im = new Image();
    im.onload = () => res(im);
    im.onerror = () => rej(new Error('image failed: ' + src));
    im.src = src;
  });
}

function renderWordSticker(w) {
  const size = 220;
  const font = `${w.style || ''} ${size}px ${w.font || '"Pacifico", cursive'}`;
  const c = document.createElement('canvas');
  let ctx = c.getContext('2d');
  ctx.font = font;
  const tw = ctx.measureText(w.text).width;
  c.width = Math.ceil(tw + size * 0.7);
  c.height = Math.ceil(size * 1.75);
  ctx = c.getContext('2d');
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const cx = c.width / 2, cy = c.height / 2;
  ctx.lineJoin = 'round';
  ctx.lineWidth = size * 0.2;
  ctx.strokeStyle = w.stroke;
  ctx.shadowColor = 'rgba(120,20,60,.28)';
  ctx.shadowBlur = size * 0.08;
  ctx.shadowOffsetY = size * 0.04;
  ctx.strokeText(w.text, cx, cy);
  ctx.shadowColor = 'transparent';
  if (Array.isArray(w.fill)) {
    const g = ctx.createLinearGradient(0, cy - size / 2, 0, cy + size / 2);
    g.addColorStop(0, w.fill[0]);
    g.addColorStop(1, w.fill[1]);
    ctx.fillStyle = g;
  } else ctx.fillStyle = w.fill;
  ctx.fillText(w.text, cx, cy);
  return c;
}

function renderShapeSticker(item) {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  drawSticker(c.getContext('2d'), item, 256, 262, 400, 0);
  return c;
}

async function getStickerSource(lib) {
  if (stickerCache.has(lib)) return stickerCache.get(lib);
  const i = lib.indexOf(':');
  const kind = lib.slice(0, i), key = lib.slice(i + 1);
  let src;
  if (kind === 'e') src = await loadImage(`assets/stickers/${key}.png`);
  else if (kind === 'w') src = renderWordSticker(WORDS[Number(key)]);
  else if (kind === 's') src = renderShapeSticker(SHAPES[Number(key)]);
  else if (kind === 'm') {
    const rec = studio.mine.find((m) => String(m.id) === key);
    if (!rec) throw new Error('sticker missing');
    src = await createImageBitmap(rec.blob);
  }
  stickerCache.set(lib, src);
  return src;
}

function thumbFor(lib) {
  if (studio.thumbs.has(lib)) return studio.thumbs.get(lib);
  const i = lib.indexOf(':');
  const kind = lib.slice(0, i), key = lib.slice(i + 1);
  let url;
  if (kind === 'e') url = `assets/stickers/${key}.png`;
  else {
    const src = kind === 'w' ? renderWordSticker(WORDS[Number(key)]) : renderShapeSticker(SHAPES[Number(key)]);
    stickerCache.set(lib, src);
    const t = document.createElement('canvas');
    const k = 160 / Math.max(src.width, src.height);
    t.width = Math.round(src.width * k);
    t.height = Math.round(src.height * k);
    const tc = t.getContext('2d');
    tc.imageSmoothingQuality = 'high';
    tc.drawImage(src, 0, 0, t.width, t.height);
    url = t.toDataURL();
  }
  studio.thumbs.set(lib, url);
  return url;
}

function buildStickerGrid() {
  const grid = $('#stickerGrid');
  grid.innerHTML = '';
  grid.classList.toggle('words', studio.tab === 'words');
  $$('#stickerTabs button').forEach((b) => b.classList.toggle('active', b.dataset.tab === studio.tab));
  $('#mineTools').classList.toggle('hidden', studio.tab !== 'mine');

  let libs = [];
  if (studio.tab === 'cute') libs = EMOJI_STICKERS.map((k) => 'e:' + k);
  else if (studio.tab === 'words') libs = WORDS.map((_, i) => 'w:' + i);
  else if (studio.tab === 'shapes') libs = SHAPES.map((_, i) => 's:' + i);
  else libs = studio.mine.map((m) => 'm:' + m.id);

  if (studio.tab === 'mine' && !libs.length) {
    const p = document.createElement('div');
    p.className = 'grid-empty';
    p.textContent = 'No stickers of your own yet. Paste one from Google (⌘V) or upload one ♡';
    grid.appendChild(p);
  }
  libs.forEach((lib) => {
    const b = document.createElement('button');
    b.className = 'stk';
    b.title = lib.startsWith('e:') ? lib.slice(2).replace(/-/g, ' ') : 'Add sticker';
    const img = document.createElement('img');
    img.alt = '';
    img.loading = 'lazy';
    img.src = lib.startsWith('m:') ? studio.mine.find((m) => 'm:' + m.id === lib).url : thumbFor(lib);
    b.appendChild(img);
    b.addEventListener('click', () => addPlaced(lib));
    if (lib.startsWith('m:')) {
      const x = document.createElement('span');
      x.className = 'x';
      x.textContent = '✕';
      x.title = 'Delete from my stickers';
      x.addEventListener('click', (e) => { e.stopPropagation(); deleteMine(Number(lib.slice(2))); });
      b.appendChild(x);
    }
    grid.appendChild(b);
  });
}

async function loadMine() {
  studio.mineUrls.forEach((u) => URL.revokeObjectURL(u));
  studio.mineUrls = [];
  try { studio.mine = (await DB.run('readonly', (s) => s.getAll(), 'stickers')).sort((a, b) => b.created - a.created); }
  catch (_) { studio.mine = []; }
  studio.mine.forEach((m) => { m.url = URL.createObjectURL(m.blob); studio.mineUrls.push(m.url); });
}

async function deleteMine(id) {
  await DB.run('readwrite', (s) => s.delete(id), 'stickers');
  stickerCache.delete('m:' + id);
  if (result) {
    result.placed = result.placed.filter((p) => p.lib !== 'm:' + id);
    result.savedKey = null;
    redraw();
  }
  await loadMine();
  buildStickerGrid();
}

/** Size of a placed sticker in output pixels. `s` is the long side as a fraction of the image width. */
function placedSize(p, W) {
  const img = stickerCache.get(p.lib);
  const L = p.s * W;
  if (!img) return { w: L, h: L };
  const ar = img.width / img.height;
  return ar >= 1 ? { w: L, h: L / ar } : { w: L * ar, h: L };
}

function drawPlaced(ctx, W, H, p) {
  const img = stickerCache.get(p.lib);
  if (!img) return;
  const { w, h } = placedSize(p, W);
  ctx.save();
  ctx.translate(p.x * W, p.y * H);
  ctx.rotate(p.rot);
  if (p.flip) ctx.scale(-1, 1);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, -w / 2, -h / 2, w, h);
  ctx.restore();
}

async function addPlaced(lib) {
  if (!result) return;
  try { await getStickerSource(lib); } catch (_) { toast('Couldn’t load that sticker'); return; }
  const n = result.placed.length;
  const W = studio.base.width, H = studio.base.height;
  const words = lib.startsWith('w:');
  // Spread new stickers around so they don't pile up in one spot
  const SPOTS = [[0.5, 0.42], [0.25, 0.25], [0.75, 0.25], [0.25, 0.7], [0.75, 0.7], [0.5, 0.15], [0.5, 0.75], [0.2, 0.48], [0.8, 0.48]];
  const [sx, sy] = SPOTS[n % SPOTS.length];
  const jitter = () => (Math.random() - 0.5) * 0.06;
  const p = {
    pid: nextPid++,
    lib,
    x: sx + jitter(),
    y: 0.5 + (sy - 0.5) * Math.min(1, (W * 1.3) / H) + jitter() * Math.min(1, W / H),
    s: words ? 0.5 : 0.24,
    rot: (Math.random() - 0.5) * 0.5,
    flip: false,
  };
  result.placed.push(p);
  result.savedKey = null;
  studio.selected = p.pid;
  redraw();
}

function selectedPlaced() {
  return result ? result.placed.find((p) => p.pid === studio.selected) : null;
}

function removeSelected() {
  if (!result || studio.selected == null) return;
  result.placed = result.placed.filter((p) => p.pid !== studio.selected);
  studio.selected = null;
  result.savedKey = null;
  redraw();
}

function drawFinal() {
  if (!result) return;
  const out = $('#resultCanvas');
  const base = studio.base;
  if (out.width !== base.width || out.height !== base.height) { out.width = base.width; out.height = base.height; }
  const ctx = out.getContext('2d');
  ctx.drawImage(base, 0, 0);
  result.placed.forEach((p) => drawPlaced(ctx, out.width, out.height, p));
  updateSelectionBox();
  prepareShare();
}

let redrawQueued = false;
function redraw() {
  if (redrawQueued) return;
  redrawQueued = true;
  requestAnimationFrame(() => { redrawQueued = false; drawFinal(); });
}

function updateSelectionBox() {
  const box = $('#selBox');
  const p = selectedPlaced();
  const cv = $('#resultCanvas');
  if (!p || !cv.width) { box.classList.add('hidden'); return; }
  const k = cv.clientWidth / cv.width;
  const { w, h } = placedSize(p, cv.width);
  const bw = Math.max(36, w * k), bh = Math.max(36, h * k);
  const cx = cv.offsetLeft + p.x * cv.width * k;
  const cy = cv.offsetTop + p.y * cv.height * k;
  Object.assign(box.style, {
    width: `${bw}px`, height: `${bh}px`, left: `${cx - bw / 2}px`, top: `${cy - bh / 2}px`, transform: `rotate(${p.rot}rad)`,
  });
  box.classList.remove('hidden');
}

function canvasPoint(e) {
  const cv = $('#resultCanvas');
  const r = cv.getBoundingClientRect();
  return { x: ((e.clientX - r.left) * cv.width) / r.width, y: ((e.clientY - r.top) * cv.height) / r.height };
}

function hitTest(pt) {
  const cv = $('#resultCanvas');
  const W = cv.width, H = cv.height;
  for (let i = result.placed.length - 1; i >= 0; i--) {
    const p = result.placed[i];
    const { w, h } = placedSize(p, W);
    const dx = pt.x - p.x * W, dy = pt.y - p.y * H;
    const c = Math.cos(-p.rot), s = Math.sin(-p.rot);
    const lx = dx * c - dy * s, ly = dx * s + dy * c;
    if (Math.abs(lx) <= w / 2 && Math.abs(ly) <= h / 2) return p;
  }
  return null;
}

function bindStudio() {
  const cv = $('#resultCanvas');

  $$('#stickerTabs button').forEach((b) => b.addEventListener('click', () => { studio.tab = b.dataset.tab; buildStickerGrid(); }));
  $('#clearPlaced').addEventListener('click', () => {
    if (!result || !result.placed.length) return;
    result.placed = [];
    studio.selected = null;
    result.savedKey = null;
    redraw();
  });

  const touches = new Map(); // active pointers on the photo (for two-finger pinch / rotate)
  const pinchInfo = () => {
    const [a, b] = [...touches.values()].map((t) => canvasPoint(t));
    return { dist: Math.max(1, Math.hypot(b.x - a.x, b.y - a.y)), ang: Math.atan2(b.y - a.y, b.x - a.x) };
  };
  cv.addEventListener('pointerdown', (e) => {
    if (!result) return;
    touches.set(e.pointerId, { clientX: e.clientX, clientY: e.clientY });
    if (touches.size === 2 && selectedPlaced()) {
      const p = selectedPlaced();
      const { dist, ang } = pinchInfo();
      studio.drag = { mode: 'pinch', p, dist, ang, s: p.s, rot: p.rot };
      e.preventDefault();
      return;
    }
    if (touches.size > 2) return;
    const pt = canvasPoint(e);
    const p = hitTest(pt);
    if (!p) { studio.selected = null; updateSelectionBox(); return; }
    e.preventDefault();
    studio.selected = p.pid;
    result.placed = result.placed.filter((x) => x !== p).concat(p); // bring to front
    studio.drag = { mode: 'move', p, start: pt, x: p.x, y: p.y };
    redraw();
  });
  cv.addEventListener('pointermove', (e) => {
    if (!result || studio.drag) return;
    cv.classList.toggle('can-move', !!hitTest(canvasPoint(e)));
  });

  $('#selRot').addEventListener('pointerdown', (e) => {
    const p = selectedPlaced();
    if (!p) return;
    e.preventDefault();
    e.stopPropagation();
    const pt = canvasPoint(e);
    const cx = p.x * cv.width, cy = p.y * cv.height;
    studio.drag = {
      mode: 'xform', p, cx, cy,
      dist: Math.max(1, Math.hypot(pt.x - cx, pt.y - cy)),
      ang: Math.atan2(pt.y - cy, pt.x - cx),
      s: p.s, rot: p.rot,
    };
  });

  window.addEventListener('pointermove', (e) => {
    if (touches.has(e.pointerId)) touches.set(e.pointerId, { clientX: e.clientX, clientY: e.clientY });
    const d = studio.drag;
    if (!d || !result) return;
    const pt = canvasPoint(e);
    if (d.mode === 'pinch') {
      if (touches.size < 2) return;
      const { dist, ang } = pinchInfo();
      d.p.s = Math.min(1.6, Math.max(0.03, (d.s * dist) / d.dist));
      d.p.rot = d.rot + ang - d.ang;
    } else if (d.mode === 'move') {
      d.p.x = Math.min(1.05, Math.max(-0.05, d.x + (pt.x - d.start.x) / cv.width));
      d.p.y = Math.min(1.05, Math.max(-0.05, d.y + (pt.y - d.start.y) / cv.height));
    } else {
      const dist = Math.hypot(pt.x - d.cx, pt.y - d.cy);
      d.p.s = Math.min(1.6, Math.max(0.03, (d.s * dist) / d.dist));
      let rot = d.rot + Math.atan2(pt.y - d.cy, pt.x - d.cx) - d.ang;
      // gentle snap to straight
      const snap = Math.round(rot / (Math.PI / 2)) * (Math.PI / 2);
      if (Math.abs(rot - snap) < 0.06) rot = snap;
      d.p.rot = rot;
    }
    result.savedKey = null;
    redraw();
  });
  const endPointer = (e) => {
    touches.delete(e.pointerId);
    if (!studio.drag) return;
    if (studio.drag.mode === 'pinch') {
      // one finger still down: carry on moving from here
      if (touches.size === 1) {
        const p = studio.drag.p;
        studio.drag = { mode: 'move', p, start: canvasPoint([...touches.values()][0]), x: p.x, y: p.y };
      } else studio.drag = null;
    } else studio.drag = null;
  };
  window.addEventListener('pointerup', endPointer);
  window.addEventListener('pointercancel', endPointer);

  $('#selDel').addEventListener('click', removeSelected);
  $('#selFlip').addEventListener('click', () => {
    const p = selectedPlaced();
    if (!p) return;
    p.flip = !p.flip;
    result.savedKey = null;
    redraw();
  });
  window.addEventListener('resize', updateSelectionBox);

  // Upload / paste / drop your own stickers
  $('#stickerFile').addEventListener('change', async (e) => {
    await importStickers([...e.target.files], true);
    e.target.value = '';
  });
  document.addEventListener('paste', async (e) => {
    const files = [...(e.clipboardData?.files || [])].filter((f) => f.type.startsWith('image/'));
    if (!files.length) return;
    e.preventDefault();
    await importStickers(files, true);
  });
  const modal = $('#resultModal');
  let dragDepth = 0;
  modal.addEventListener('dragenter', (e) => { e.preventDefault(); dragDepth++; modal.classList.add('dragging'); });
  modal.addEventListener('dragleave', () => { if (--dragDepth <= 0) { dragDepth = 0; modal.classList.remove('dragging'); } });
  modal.addEventListener('dragover', (e) => e.preventDefault());
  modal.addEventListener('drop', async (e) => {
    e.preventDefault();
    dragDepth = 0;
    modal.classList.remove('dragging');
    const files = [...e.dataTransfer.files].filter((f) => f.type.startsWith('image/'));
    if (files.length) { await importStickers(files, true); return; }
    // An image dragged straight from another tab: try to fetch it (only works if that site allows it)
    const url = (e.dataTransfer.getData('text/uri-list') || '').split('\n').find((l) => /^https?:/.test(l));
    if (!url) return;
    try {
      const resp = await fetch(url, { mode: 'cors' });
      const blob = await resp.blob();
      if (!blob.type.startsWith('image/')) throw new Error('not an image');
      await importStickers([blob], true);
    } catch (_) {
      toast('That site won’t share the image. Right-click it → Copy image, then ⌘V ♡');
    }
  });
}

/** Removes a plain white/near-white background that touches the edges (flood fill), if the image has no transparency. */
function removeWhiteBackground(canvas) {
  const w = canvas.width, h = canvas.height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  const at = (x, y) => (y * w + x) * 4;
  // Already transparent somewhere on the border? Leave it alone.
  for (let x = 0; x < w; x += 4) { if (d[at(x, 0) + 3] < 250 || d[at(x, h - 1) + 3] < 250) return false; }
  for (let y = 0; y < h; y += 4) { if (d[at(0, y) + 3] < 250 || d[at(w - 1, y) + 3] < 250) return false; }
  const isBg = (i) => d[i] > 228 && d[i + 1] > 228 && d[i + 2] > 228;
  const corners = [at(0, 0), at(w - 1, 0), at(0, h - 1), at(w - 1, h - 1)].filter(isBg).length;
  if (corners < 3) return false;

  const seen = new Uint8Array(w * h);
  const stack = [];
  const push = (x, y) => {
    const k = y * w + x;
    if (!seen[k] && isBg(k * 4)) { seen[k] = 1; stack.push(k); }
  };
  for (let x = 0; x < w; x++) { push(x, 0); push(x, h - 1); }
  for (let y = 0; y < h; y++) { push(0, y); push(w - 1, y); }
  while (stack.length) {
    const k = stack.pop();
    d[k * 4 + 3] = 0;
    const x = k % w, y = (k - x) / w;
    if (x > 0) push(x - 1, y);
    if (x < w - 1) push(x + 1, y);
    if (y > 0) push(x, y - 1);
    if (y < h - 1) push(x, y + 1);
  }
  // Soften the cut edge a little
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const k = y * w + x;
      if (seen[k]) continue;
      if (seen[k - 1] || seen[k + 1] || seen[k - w] || seen[k + w]) {
        const i = k * 4;
        const light = Math.min(d[i], d[i + 1], d[i + 2]);
        if (light > 190) d[i + 3] = Math.min(d[i + 3], 120);
      }
    }
  }
  ctx.putImageData(img, 0, 0);
  return true;
}

async function importStickers(files, place) {
  let added = 0, cleaned = 0, lastId = null;
  for (const f of files) {
    try {
      const bmp = await createImageBitmap(f);
      const k = Math.min(1, 1200 / Math.max(bmp.width, bmp.height));
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(bmp.width * k));
      c.height = Math.max(1, Math.round(bmp.height * k));
      const ctx = c.getContext('2d', { willReadFrequently: true });
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(bmp, 0, 0, c.width, c.height);
      if (removeWhiteBackground(c)) cleaned++;
      const blob = await toBlob(c, 'image/png');
      lastId = await DB.run('readwrite', (s) => s.add({ created: Date.now(), blob }), 'stickers');
      added++;
    } catch (err) {
      console.warn('sticker import failed', err);
    }
  }
  if (!added) { toast('Couldn’t read that image'); return; }
  await loadMine();
  studio.tab = 'mine';
  buildStickerGrid();
  if (place && result && lastId != null) await addPlaced('m:' + lastId);
  toast(`Added ${added} sticker${added > 1 ? 's' : ''}${cleaned ? ' · white background removed ✨' : ''} ♡`);
}

/* ---------------- Export ---------------- */
function stamp() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}_${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}
const toBlob = (canvas, type, q) => new Promise((r) => canvas.toBlob(r, type, q));
function downloadBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

async function withBusy(btn, fn) {
  const label = btn.textContent;
  btn.disabled = true;
  btn.textContent = 'Working…';
  try { await fn(); } finally { btn.disabled = false; btn.textContent = label; }
}

function bindExport() {
  $('#dlPng').addEventListener('click', (e) => withBusy(e.currentTarget, async () => {
    const blob = await toBlob($('#resultCanvas'), 'image/png');
    downloadBlob(blob, `pinkbooth_${stamp()}.png`);
    await saveToGallery(true);
    toast('Downloaded in full quality ♡');
  }));
  $('#dlJpg').addEventListener('click', (e) => withBusy(e.currentTarget, async () => {
    const blob = await toBlob($('#resultCanvas'), 'image/jpeg', 0.96);
    downloadBlob(blob, `pinkbooth_${stamp()}.jpg`);
    await saveToGallery(true);
    toast('Downloaded ♡');
  }));
  $('#dlSheet').addEventListener('click', (e) => withBusy(e.currentTarget, async () => {
    // 4×6 inch portrait sheet at 600 dpi with the strip twice, side by side (cut down the middle)
    const strip = $('#resultCanvas');
    let SW = 2400, SH = 3600;
    if (SW * SH > MAX_OUTPUT_PIXELS) { const k = Math.sqrt(MAX_OUTPUT_PIXELS / (SW * SH)); SW = Math.round(SW * k); SH = Math.round(SH * k); }
    const sheet = document.createElement('canvas');
    sheet.width = SW; sheet.height = SH;
    const ctx = sheet.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, SW, SH);
    const half = SW / 2;
    const k = Math.min((half * 0.96) / strip.width, (SH * 0.98) / strip.height);
    const dw = strip.width * k, dh = strip.height * k;
    for (let i = 0; i < 2; i++) ctx.drawImage(strip, i * half + (half - dw) / 2, (SH - dh) / 2, dw, dh);
    ctx.strokeStyle = 'rgba(0,0,0,.25)';
    ctx.setLineDash([SH * 0.01, SH * 0.008]);
    ctx.lineWidth = Math.max(1, SW / 1200);
    ctx.beginPath(); ctx.moveTo(half, 0); ctx.lineTo(half, SH); ctx.stroke();
    downloadBlob(await toBlob(sheet, 'image/png'), `pinkbooth_${stamp()}_print-4x6.png`);
    toast('Print sheet saved: print 4×6, cut down the middle ✂︎');
  }));
  $('#dlShots').addEventListener('click', (e) => withBusy(e.currentTarget, async () => {
    const f = filterById(result.filterId);
    const c = document.createElement('canvas');
    const base = stamp();
    for (let i = 0; i < result.shots.length; i++) {
      const s = result.shots[i];
      c.width = s.raw.width;
      c.height = s.raw.height;
      renderTo(c.getContext('2d'), s.raw, { sx: 0, sy: 0, sw: c.width, sh: c.height }, c.width, c.height, f, { mirror: s.mirror, adj: result.adj });
      downloadBlob(await toBlob(c, 'image/png'), `pinkbooth_${base}_shot${i + 1}.png`);
      await sleep(350);
    }
    toast(`Saved ${result.shots.length} full-res shot${result.shots.length > 1 ? 's' : ''} ♡`);
  }));
  $('#saveGallery').addEventListener('click', (e) => withBusy(e.currentTarget, async () => {
    const added = await saveToGallery(false);
    toast(added ? 'Saved to My Photos ♡' : 'Already saved ♡');
  }));
  $('#retake').addEventListener('click', () => {
    closeResult();
    state.shots = [];
    renderTray();
  });
  $('#closeResult').addEventListener('click', closeResult);
}

/* ---------------- Gallery (IndexedDB) ---------------- */
const DB = {
  db: null,
  open() {
    if (this.db) return Promise.resolve(this.db);
    return new Promise((res, rej) => {
      const r = indexedDB.open('pinkbooth', 2);
      r.onupgradeneeded = () => {
        const db = r.result;
        if (!db.objectStoreNames.contains('photos')) db.createObjectStore('photos', { keyPath: 'id', autoIncrement: true });
        if (!db.objectStoreNames.contains('stickers')) db.createObjectStore('stickers', { keyPath: 'id', autoIncrement: true });
      };
      r.onsuccess = () => { this.db = r.result; res(this.db); };
      r.onerror = () => rej(r.error);
    });
  },
  async run(mode, fn, store = 'photos') {
    const db = await this.open();
    return new Promise((res, rej) => {
      const tx = db.transaction(store, mode);
      const req = fn(tx.objectStore(store));
      tx.oncomplete = () => res(req.result);
      tx.onerror = () => rej(tx.error);
    });
  },
  add(rec) { return this.run('readwrite', (s) => s.add(rec)); },
  all() { return this.run('readonly', (s) => s.getAll()); },
  del(id) { return this.run('readwrite', (s) => s.delete(id)); },
};

async function saveToGallery(quiet) {
  if (!result) return false;
  const key = currentKey();
  if (result.savedKey === key) return false;
  const canvas = $('#resultCanvas');
  const blob = await toBlob(canvas, 'image/jpeg', 0.95);
  const t = document.createElement('canvas');
  const tw = 420;
  t.width = tw;
  t.height = Math.round((canvas.height / canvas.width) * tw);
  const tc = t.getContext('2d');
  tc.imageSmoothingQuality = 'high';
  tc.drawImage(canvas, 0, 0, t.width, t.height);
  const thumb = await toBlob(t, 'image/jpeg', 0.85);
  try {
    await DB.add({ created: Date.now(), blob, thumb, w: canvas.width, h: canvas.height, layout: result.layout });
    result.savedKey = key;
    refreshGallery();
    return true;
  } catch (e) {
    if (!quiet) toast('Couldn’t save to My Photos (storage full?)');
    return false;
  }
}

let galleryUrls = [];
let galleryItems = [];
async function refreshGallery() {
  galleryUrls.forEach((u) => URL.revokeObjectURL(u));
  galleryUrls = [];
  try { galleryItems = (await DB.all()).sort((a, b) => b.created - a.created); }
  catch (_) { galleryItems = []; }
  $('#galleryCount').textContent = galleryItems.length;
  const grid = $('#galleryGrid');
  grid.innerHTML = '';
  $('#galleryEmpty').classList.toggle('hidden', galleryItems.length > 0);
  galleryItems.forEach((it) => {
    const b = document.createElement('button');
    b.className = 'gitem';
    const img = document.createElement('img');
    const url = URL.createObjectURL(it.thumb);
    galleryUrls.push(url);
    img.src = url;
    img.alt = new Date(it.created).toLocaleString();
    b.appendChild(img);
    b.addEventListener('click', () => openViewer(it));
    grid.appendChild(b);
  });
}

let viewerItem = null;
let viewerUrl = null;
function openViewer(it) {
  viewerItem = it;
  if (viewerUrl) URL.revokeObjectURL(viewerUrl);
  viewerUrl = URL.createObjectURL(it.blob);
  $('#viewerImg').src = viewerUrl;
  $('#viewer').classList.remove('hidden');
}
function closeViewer() {
  $('#viewer').classList.add('hidden');
  viewerItem = null;
}
function bindGallery() {
  $('#galleryBtn').addEventListener('click', () => $('#gallery').classList.remove('hidden'));
  $('#closeGallery').addEventListener('click', () => $('#gallery').classList.add('hidden'));
  $('#viewerClose').addEventListener('click', closeViewer);
  $('#viewerDl').addEventListener('click', () => {
    if (!viewerItem) return;
    const d = new Date(viewerItem.created);
    downloadBlob(viewerItem.blob, `pinkbooth_${d.toISOString().slice(0, 19).replace(/[:T]/g, '-')}.jpg`);
  });
  $('#viewerDel').addEventListener('click', async () => {
    if (!viewerItem || !confirm('Delete this photo from My Photos?')) return;
    await DB.del(viewerItem.id);
    closeViewer();
    refreshGallery();
    toast('Deleted');
  });
  $('#viewer').addEventListener('click', (e) => { if (e.target.id === 'viewer') closeViewer(); });
}

/* ---------------- Misc ---------------- */
let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}

function bindKeys() {
  document.addEventListener('keydown', (e) => {
    const typing = /INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName) && document.activeElement.type !== 'range' && document.activeElement.type !== 'checkbox';
    if (e.key === 'Escape') {
      if (state.busy) { state.cancel = true; return; }
      if (state.manual && $('#resultModal').classList.contains('hidden')) { cancelManual(); return; }
      if (document.body.classList.contains('sheet-open')) { document.body.classList.remove('sheet-open'); return; }
      if (!$('#viewer').classList.contains('hidden')) return closeViewer();
      if (!$('#resultModal').classList.contains('hidden')) {
        if (studio.selected != null) { studio.selected = null; updateSelectionBox(); return; }
        return closeResult();
      }
      $('#gallery').classList.add('hidden');
      return;
    }
    if (typing) return;
    if ((e.key === 'Delete' || e.key === 'Backspace') && result && studio.selected != null) { e.preventDefault(); removeSelected(); return; }
    const modalOpen = !$('#resultModal').classList.contains('hidden') || !$('#viewer').classList.contains('hidden');
    if (modalOpen) return;
    if (e.code === 'Space') { e.preventDefault(); shoot(); }
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      if (state.busy) return;
      e.preventDefault();
      stepFilter(e.key === 'ArrowRight' ? 1 : -1);
    }
  });
}


/* ---------------- Phone & tablet extras ---------------- */
const CAN_SHARE_FILES = (() => {
  try {
    const f = new File([new Blob(['x'], { type: 'image/png' })], 'x.png', { type: 'image/png' });
    return !!(navigator.canShare && navigator.canShare({ files: [f] }));
  } catch (_) { return false; }
})();
const USE_SHARE = CAN_SHARE_FILES && IS_TOUCH;

function currentKey() {
  return result ? JSON.stringify([result.filterId, result.design, result.adj, result.placed]) : '';
}

// Safari only allows the share sheet right after a tap, so the PNG is prepared ahead of time.
let shareCache = { key: '', blob: null };
let shareTimer = null;
function prepareShare() {
  if (!USE_SHARE || !result) return;
  clearTimeout(shareTimer);
  shareTimer = setTimeout(async () => {
    if (!result || studio.drag) return;
    const key = currentKey();
    if (shareCache.key === key) return;
    const blob = await toBlob($('#resultCanvas'), 'image/png');
    if (result && currentKey() === key) shareCache = { key, blob };
  }, 700);
}

async function shareFile(blob, name) {
  const file = new File([blob], name, { type: blob.type });
  try {
    await navigator.share({ files: [file], title: 'Pink Booth' });
    return true;
  } catch (e) {
    if (e.name === 'AbortError') return true; // closed the sheet: fine
    return false;
  }
}

function bindMobile() {
  // Settings bottom sheet
  const openSheet = () => document.body.classList.add('sheet-open');
  const closeSheet = () => document.body.classList.remove('sheet-open');
  $('#openSettings').addEventListener('click', openSheet);
  $('#closeSettings').addEventListener('click', closeSheet);
  $('#sheetBackdrop').addEventListener('click', closeSheet);

  $('#flipCam').addEventListener('click', flipCamera);

  // Swipe left/right on the camera to change filter
  let swipe = null;
  stage.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return;
    swipe = { x: e.clientX, y: e.clientY };
  });
  stage.addEventListener('pointerup', (e) => {
    if (!swipe) return;
    const dx = e.clientX - swipe.x, dy = e.clientY - swipe.y;
    swipe = null;
    if (state.busy || Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
    stepFilter(dx < 0 ? 1 : -1);
  });
  stage.addEventListener('pointercancel', () => { swipe = null; });

  // Share / Save to Photos
  if (USE_SHARE) {
    $('#shareBtn').classList.remove('hidden');
    $('#viewerShare').classList.remove('hidden');
    $('#dlPng').classList.remove('primary');
  }
  $('#shareBtn').addEventListener('click', async (e) => {
    if (!result) return;
    const btn = e.currentTarget;
    const key = currentKey();
    let blob = shareCache.key === key ? shareCache.blob : null;
    if (!blob) {
      btn.disabled = true;
      btn.textContent = 'Getting it ready…';
      blob = await toBlob($('#resultCanvas'), 'image/png');
      shareCache = { key, blob };
      btn.disabled = false;
      btn.textContent = 'Save to Photos / Share';
    }
    const ok = await shareFile(blob, `pinkbooth_${stamp()}.png`);
    if (!ok) toast('Tap “Save to Photos / Share” once more ♡');
    saveToGallery(true);
  });
  $('#viewerShare').addEventListener('click', async () => {
    if (!viewerItem) return;
    const ok = await shareFile(viewerItem.blob, `pinkbooth_${viewerItem.id}.jpg`);
    if (!ok) toast('Sharing didn’t work, try Download instead');
  });

  // Install: Android/desktop Chrome prompt, iPhone/iPad instructions
  let deferredInstall = null;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstall = e;
    $('#installBtn').classList.remove('hidden');
  });
  $('#installBtn').addEventListener('click', async () => {
    if (!deferredInstall) return;
    deferredInstall.prompt();
    await deferredInstall.userChoice.catch(() => {});
    deferredInstall = null;
    $('#installBtn').classList.add('hidden');
  });
  window.addEventListener('appinstalled', () => {
    $('#installBtn').classList.add('hidden');
    toast('Pink Booth is on your home screen ♡');
  });
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  if (IS_IOS && !standalone && !localStorage.getItem('pinkbooth.iosTipSeen')) {
    setTimeout(() => $('#iosTip').classList.remove('hidden'), 4000);
  }
  $('#iosTipClose').addEventListener('click', () => {
    $('#iosTip').classList.add('hidden');
    localStorage.setItem('pinkbooth.iosTipSeen', '1');
  });

  // Offline support
  if ('serviceWorker' in navigator && window.isSecureContext) {
    navigator.serviceWorker.register('sw.js').catch((err) => console.warn('service worker', err));
  }
}

/* ---------------- Boot ---------------- */
buildFilters();
buildLayouts();
bindPanel();
buildDesignControls();
bindExport();
bindGallery();
bindKeys();
bindStudio();
bindMobile();
loadMine();
renderTray();
fitStage();
refreshGallery();
window.addEventListener('resize', fitStage);
$('#shootBtn').addEventListener('click', shoot);
navigator.mediaDevices?.addEventListener?.('devicechange', listCameras);
startCamera();
requestAnimationFrame(loop);
