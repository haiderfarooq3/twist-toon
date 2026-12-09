// twist-toon people: bold graphic cartoon adults and kids drawn in code. Strong head shapes (square, long, round,
// narrow), big noses, small eyes with a highlight dot, heavy brows that carry the expression, chunky hair, moustaches,
// hats, clothes with fold lines and chunky 4-finger hands. Every shape gets a two-tone cel shade (hard edge, cooler
// shadow), a warm rim on the lit edge and a thick ink outline that is heavier on the shadow side.
// World units are cm, y points down, the feet stand at (x, y). Deterministic: a pure function of the shot time.
import * as core from './core.js';
const { clamp, lerp, EASE, RNG, noise1, mix } = core;

export const SKIN = { pale: '#f6d3b6', light: '#f1bf98', fair: '#e5aa80', tan: '#c98e60', brown: '#9a6440', deep: '#6b4127' };
export const HAIR = { black: '#231b1c', dark: '#3a2618', brown: '#6a3f22', auburn: '#8a4423', ginger: '#b4602a', blond: '#d6a85a', gray: '#8f8a86', white: '#e6e1da' };

// ---------- drawing helpers shared by the kit (sets and props use them too) ----------
// smooth closed (or open) path through points (Catmull-Rom as cubic Beziers)
export function spline(pts, closed = true, tension = 1) {
  const p = new Path2D(), n = pts.length; if (n < 2) return p;
  const g = (i) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]), k = tension / 6;
  p.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < (closed ? n : n - 1); i++) { const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); p.bezierCurveTo(b[0] + (c[0] - a[0]) * k, b[1] + (c[1] - a[1]) * k, c[0] - (d[0] - b[0]) * k, c[1] - (d[1] - b[1]) * k, c[0], c[1]); }
  if (closed) p.closePath(); return p;
}
export const polyP = (pts) => { const p = new Path2D(); pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); return p; };
export const ellP = (x, y, rx, ry, rot = 0) => { const p = new Path2D(); p.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, Math.PI * 2); return p; };
export const rrP = (x, y, w, h, r) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
export const shifted = (path, dx, dy) => { const p = new Path2D(); p.addPath(path, new DOMMatrix([1, 0, 0, 1, dx, dy])); return p; };
// the light direction (toward the light) in the current drawing's local coordinates: flips and rotations handled
export function localLight(ctx) {
  const m = ctx.getTransform(), L = core.LOOK.light || {}; let dx = L.dx ?? -0.5, dy = L.dy ?? -0.8;
  const det = m.a * m.d - m.b * m.c || 1, lx = (m.d * dx - m.c * dy) / det, ly = (-m.b * dx + m.a * dy) / det, n = Math.hypot(lx, ly) || 1;
  return [lx / n, ly / n];
}
// ink width in local units: ~3.6 px at 1080 wide on a medium shot, a little heavier in close-ups, lighter in wide shots
export function inkW(ctx, k = 1) { const m = ctx.getTransform(), s = Math.hypot(m.a, m.b) || 1, sr = s / core.VIEW.px; return (k * 3.6 * core.VIEW.px * clamp(Math.pow(sr / 12, 0.33), 0.62, 1.85)) / s; }
export const inkCol = () => (core.LOOK.light && core.LOOK.light.ink) || '#1b1220';
// [lit, shadow, rim] tones of a base colour under the current look
export function tones(base) {
  const L = core.LOOK.light || {}, tw = core.LOOK.tw || {};
  const lit = mix(base, core.screen(base, L.key || '#fff2d8'), tw.keyAmt ?? 0.18);
  const sh = mix(base, core.multiply(core.multiply(base, tw.shadow || '#6e6aa8'), '#e4e4ec'), tw.shade ?? 0.62);
  const rim = mix(lit, tw.rim || L.rim || '#ffd49a', 0.72);
  return [lit, sh, rim];
}
// cel(ctx, path, base, { s: size, shade, rim, ink, inkK }): two-tone cel shading, hard edge, cooler shadow, warm rim
export function cel(ctx, path, base, o = {}) {
  const [lx, ly] = localLight(ctx), s = o.s ?? 10, tw = core.LOOK.tw || {}, [lit, sh, rim] = tones(base);
  ctx.save(); ctx.clip(path);
  const rimAmt = o.rim === false ? 0 : (o.rim ?? 1) * (tw.rimAmt ?? 1);
  if (rimAmt > 0.02) { ctx.fillStyle = mix(lit, rim, clamp(rimAmt)); ctx.fill(path); ctx.fillStyle = lit; ctx.fill(shifted(path, -lx * s * 0.085, -ly * s * 0.085)); }
  else { ctx.fillStyle = lit; ctx.fill(path); }
  if (o.shade !== false) { const off = s * (o.off ?? 0.3), p2 = new Path2D(); p2.addPath(path); p2.addPath(path, new DOMMatrix([1, 0, 0, 1, lx * off, ly * off])); ctx.fillStyle = sh; ctx.fill(p2, 'evenodd'); }
  ctx.restore();
  if (o.ink !== false) ink(ctx, path, o.inkK ?? 1);
}
export function ink(ctx, path, k = 1) {
  const w = inkW(ctx, k), [lx, ly] = localLight(ctx);
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = inkCol(); ctx.lineWidth = w; ctx.stroke(path);
  ctx.translate(-lx * w * 0.32, -ly * w * 0.32); ctx.lineWidth = w * 0.75; ctx.stroke(path); ctx.restore();
}
// an open ink line through points: line(ctx, pts, { k, color, smooth })
export function inkLine(ctx, pts, o = {}) { ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = o.color || inkCol(); ctx.lineWidth = o.width ?? inkW(ctx, o.k ?? 0.7); if (o.alpha != null) ctx.globalAlpha *= o.alpha; ctx.stroke(o.smooth === false ? (() => { const p = new Path2D(); pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); return p; })() : spline(pts, false)); ctx.restore(); }
// a tapered limb outline around a polyline: limb([[x, y], ...], [r0, r1, ...]) -> Path2D
export function limb(pts, radii) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    L.push([pts[i][0] - dy * radii[i], pts[i][1] + dx * radii[i]]); R.push([pts[i][0] + dy * radii[i], pts[i][1] - dx * radii[i]]);
  }
  const e = pts[n - 1], e0 = pts[n - 2], s = pts[0], s1 = pts[1];
  const cap = (p, q, r) => { const dx = p[0] - q[0], dy = p[1] - q[1], d = Math.hypot(dx, dy) || 1; return [p[0] + (dx / d) * r * 0.8, p[1] + (dy / d) * r * 0.8]; };
  return spline([...L, cap(e, e0, radii[n - 1]), ...R.reverse(), cap(s, s1, radii[0])], true, 0.9);
}

// ---------- heads ----------
const HEADS = {
  round: { w: 26, pts: [[0, 0], [0.34, 0.05], [0.49, 0.28], [0.5, 0.56], [0.42, 0.8], [0.22, 0.96], [0, 1]] },
  square: { w: 27, pts: [[0, 0], [0.37, 0.04], [0.48, 0.24], [0.5, 0.52], [0.5, 0.77], [0.42, 0.94], [0.2, 1], [0, 1]] },
  long: { w: 23.5, pts: [[0, 0], [0.36, 0.05], [0.47, 0.26], [0.47, 0.56], [0.43, 0.8], [0.3, 0.97], [0.12, 1.04], [0, 1.04]] },
  narrow: { w: 22.5, pts: [[0, 0], [0.36, 0.05], [0.48, 0.28], [0.45, 0.56], [0.36, 0.8], [0.16, 0.97], [0, 1]] },
};
const BROWS = { neutral: [0, 0, -0.01], worried: [-0.055, 0.015, 0], angry: [0.045, -0.03, 0], surprised: [-0.065, -0.05, -0.02], smile: [-0.02, -0.012, -0.01], sad: [-0.045, 0.025, 0], determined: [0.03, -0.008, 0], sleeping: [0.012, 0.012, 0] };
export const EXPRESSIONS = Object.keys(BROWS);

// ---------- body ----------
function bodyOf(o) {
  const kid = !!o.kid, fem = !!o.fem, build = o.build || 'average';
  const hh = (o.headH ?? (kid ? 29 : 30)) * (o.headScale ?? 1), Hgt = o.height ?? (kid ? 116 : fem ? 168 : 180), Lb = Hgt - hh;
  const bw = { slim: 0.86, average: 1, heavy: 1.22, broad: 1.08 }[build] ?? 1, sb = { slim: 0.92, average: 1, heavy: 1.08, broad: 1.14 }[build] ?? 1;
  return {
    kid, fem, hh, Hgt, Lb, chinY: -Lb, shY: -Lb * 0.935, chestY: -Lb * 0.84, waistY: -Lb * 0.66, hipY: -Lb * 0.555, kneeY: -Lb * 0.29,
    shW: (kid ? 13.5 : fem ? 16.5 : 21) * sb, waistW: (kid ? 12 : fem ? 12 : 16.5) * bw, hipW: (kid ? 12 : fem ? 15 : 16) * bw, neckW: kid ? 4.2 : fem ? 4.3 : 5.8,
    ua: Lb * 0.205, fa: Lb * 0.19, armR: (kid ? 3.7 : fem ? 3.9 : 5.1) * Math.sqrt(bw), legR: (kid ? 5 : fem ? 5.4 : 6.8) * Math.sqrt(bw), hs: kid ? 7.6 : fem ? 8.6 : 10.4,
  };
}
// outfits: colours + parts. colors: { coat, vest, shirt, pants, tie, apron, shoes, dress }
const OUTFITS = {
  suit: { coat: '#3d4256', vest: '#6a4a3a', shirt: '#f2ece0', pants: '#33374a', tie: '#8a2a2a', shoes: '#2a2020', parts: ['coat', 'vest', 'tie'] },
  apron: { vest: '#3b3346', shirt: '#efe6d6', pants: '#4a3c36', tie: '#7a2430', apron: '#f4efe4', shoes: '#2a2020', parts: ['vest', 'bow', 'apron', 'rolled'] },
  vest: { vest: '#5a4636', shirt: '#ece4d4', pants: '#3a3a44', tie: '#2c3550', shoes: '#2a2020', parts: ['vest', 'tie', 'rolled'] },
  hunting: { coat: '#9a8058', shirt: '#d9cdb0', pants: '#8a7454', tie: '#a3372c', belt: '#4a3020', shoes: '#4a3022', parts: ['hunting', 'boots'] },
  guide: { coat: '#6b6a4a', shirt: '#c9b48a', pants: '#5a4a36', tie: '#7a5a2a', shoes: '#3a2a1e', parts: ['guide'] },
  dress: { dress: '#2f5f6a', shirt: '#f3ede2', apron: '#f4efe4', shoes: '#2a2020', parts: ['dress', 'collar'] },
  pyjamas: { shirt: '#8fb3dc', pants: '#8fb3dc', tie: '#f1f1f6', shoes: '#f0b8a0', parts: ['pyjamas'] },
  hoodie: { shirt: '#c84a3a', pants: '#3c4f78', tie: '#f2f2f2', shoes: '#f2f2f2', parts: ['hoodie'] },
  shirt: { shirt: '#e8e0cf', pants: '#4a4048', shoes: '#2a2020', parts: [] },
};
const HANDS = ['relax', 'fist', 'open', 'point', 'pinch', 'flat'];

// pose targets (local, facing right): F = the near arm (drawn over the body, the check's 'R' hand), B = the far arm ('L')
export const POSES = {
  stand: (B, s) => ({ F: [s.F[0] - 3, B.hipY + 5], B: [s.B[0] + 3, B.hipY + 5] }),
  hips: (B, s) => ({ F: [s.F[0] - 2, B.waistY + 3], B: [s.B[0] + 2, B.waistY + 3], hF: 'fist', hB: 'fist', bendB: -1 }),
  point: (B, s) => ({ F: [s.F[0] + (B.ua + B.fa) * 0.9, B.shY - 4], hF: 'point' }),
  stop: (B, s) => ({ F: [s.F[0] + (B.ua + B.fa) * 0.88, B.shY + 2], hF: 'open', upF: true }),
  handsup: (B, s) => ({ F: [s.F[0] - 6, B.shY - (B.ua + B.fa) * 0.78], B: [s.B[0] + 8, B.shY - (B.ua + B.fa) * 0.78], hF: 'open', hB: 'open', upF: true, upB: true, bendB: -1 }),
  wave: (B, s) => ({ F: [s.F[0] - 12, B.shY - B.fa * 0.95], hF: 'open', upF: true }),
  hold: (B, s, o) => ({ F: [s.F[0] + (o.dx ?? B.ua * 0.95), o.y ?? B.waistY - 2], hF: 'fist' }),
  holdup: (B, s, o) => ({ F: [s.F[0] + (o.dx ?? B.ua * 1.05), o.y ?? B.shY - 4], hF: 'fist' }),
  holdBoth: (B, s, o) => ({ both: [o.x ?? (s.F[0] + s.B[0]) / 2 + B.ua * 0.75, o.y ?? B.chestY + 10], hF: 'fist', hB: 'fist' }),
  read: (B, s, o) => ({ both: [o.x ?? (s.F[0] + s.B[0]) / 2 + B.ua * 0.8, o.y ?? B.chestY + 4], hF: 'fist', hB: 'fist' }),
  hug: (B, s) => ({ F: [B.shW * 0.35 + 4, B.chestY + 14], B: [B.shW * 0.6 + 8, B.chestY + 4], hF: 'relax', hB: 'relax', bendB: -1 }),
  reach: (B, s) => ({ F: [s.F[0] + (B.ua + B.fa) * 0.92, B.shY + 12], hF: 'open' }),
  carry: (B, s) => ({ F: [s.F[0] + B.ua * 0.95, B.waistY + 2], B: [s.B[0] + B.ua * 0.85, B.waistY - 2], hF: 'fist', hB: 'fist' }),
  think: (B, s) => ({ F: [B.shW * 0.45, B.chinY + 2], hF: 'fist' }),
  work: (B, s, o) => ({ F: [s.F[0] + (o.dx ?? B.ua * 1.15), (o.top ?? -76) - 3], B: [s.B[0] + (o.dxB ?? B.ua * 0.95), (o.top ?? -76) - 8], hF: 'pinch', hB: 'fist', abs: true }),
  write: (B, s, o) => ({ F: [s.F[0] + (o.dx ?? B.ua * 1.25), (o.top ?? -76) - 2], B: [s.B[0] + B.ua * 0.6, (o.top ?? -76) - 2], hF: 'pinch', hB: 'flat', abs: true }),
  table: (B, s, o) => ({ F: [s.F[0] + B.ua * 1.1, (o.top ?? -76) - 2], B: [s.B[0] + B.ua * 0.85, (o.top ?? -76) - 3], hF: 'flat', hB: 'flat', abs: true }),
  shrug: (B, s) => ({ F: [s.F[0] - 10, B.waistY - 6], B: [s.B[0] + 10, B.waistY - 6], hF: 'open', hB: 'open', bendB: -1 }),
};

// ---------- the character ----------
// S.char({ x, y, scale, depth, seed, name, kid, fem, build: slim|average|heavy|broad, height, head: round|square|long|narrow,
//   nose: button|long|hooked, skin, hair: short|parted|bun|bald|messy|swept|none, hairColor, beard: none|walrus|handlebar|
//   full|stubble, glasses: round, hat: bowler|top|hunting|cap|bonnet, outfit, colors, face: 1|-1 (facing right|left),
//   turn 0..1 (front..profile), expr, pose, poseOpts, stance: stand|sit|lie, seat, blush })
export function makeToon(S, o = {}) {
  const seed = o.seed || o.name || 'toon', B = bodyOf(o), outfit = { ...(OUTFITS[o.outfit || 'suit'] || OUTFITS.suit), ...(o.colors || {}) };
  const parts = new Set(outfit.parts || []);
  const skin = SKIN[o.skin] || o.skin || SKIN.light, hairC = HAIR[o.hairColor] || o.hairColor || HAIR.dark;
  const headShape = HEADS[o.head] ? o.head : 'round', hw = HEADS[headShape].w * (o.headW ?? 1) * (B.kid ? 1.12 : B.fem ? 0.9 : 1) * (B.hh / 30), hh = B.hh;
  const tt = (v, d = 0) => (typeof v === 'string' ? S.at(v) : v ?? d);
  const a = { isActor: true, pov: false, o, seed, x: o.x ?? 0, y: o.y ?? 0, scale: o.scale ?? 1, depth: o.depth ?? 1, alpha: 1, hidden: false, items: [], B };
  const poseK = [{ t: 0, name: o.pose || 'stand', blend: 0, opts: o.poseOpts || {} }], exprK = [{ t: 0, name: o.expr || 'neutral' }];
  const turnK = [{ t: 0, v: (o.face ?? (o.flip ? -1 : 1)) * (o.turn ?? 0.45), dur: 0 }], moves = [], shakes = [], stanceK = [{ t: 0, v: o.stance || 'stand' }];
  const sortK = (k) => k.sort((p, q) => p.t - q.t);
  a.pose = (name, at = 0, blend = 0.3, opts = {}) => { if (!POSES[name]) console.warn('no pose', name); poseK.push({ t: tt(at), name, blend, opts }); sortK(poseK); return a; };
  a.expr = (name, at = 0) => { exprK.push({ t: tt(at), name }); sortK(exprK); return a; };
  a.turn = (v, at = 0, dur = 0.4) => { turnK.push({ t: tt(at), v, dur }); sortK(turnK); return a; };
  a.stance = (v, at = 0) => { stanceK.push({ t: tt(at), v }); sortK(stanceK); return a; };
  a.move = (m) => { moves.push({ to: m.to, t0: tt(m.t0, 0), t1: tt(m.t1, S.dur), ease: m.ease || 'inOut', gait: m.gait ?? 'walk' }); moves.sort((p, q) => p.t0 - q.t0); return a; };
  a.walk = (x, t0 = 0, t1 = S.dur) => a.move({ to: [x, a.y], t0, t1, ease: 'linear' });
  a.shake = (at = 0, until = null, amt = 1) => { shakes.push({ t0: tt(at), t1: until == null ? S.dur : tt(until), amt }); return a; };
  a.nod = (at = 0, until = null) => { shakes.push({ t0: tt(at), t1: until == null ? S.dur : tt(until), amt: 1, nod: true }); return a; };
  // hold(prop name | draw(ctx, t), { hand: 'F'|'B'|'R'|'L'|'both', at, until, anchor: [x, y], anchors, angle, follow, scale, grip, name, crop, ...prop opts })
  a.hold = (what, h = {}) => {
    const hand = h.hand === 'both' ? 'both' : h.hand === 'B' || h.hand === 'L' ? 'L' : 'R';
    const fn = typeof what === 'function' ? what : (c, t) => { const P = S.kit.PROPS[what]; if (!P) throw new Error(`no prop "${what}"`); P(c, { ...h, scale: 1 }, t, S); };
    const it = { name: h.name || (typeof what === 'string' ? what : 'item'), hand, grip: h.grip || 'wrap', t0: tt(h.at, 0), t1: h.until != null ? tt(h.until) : 1e9, hidden: false, crop: !!h.crop, draw: fn, anchor: h.anchor || [0, 0], anchors: h.anchors, angle: h.angle ?? 0, follow: !!h.follow, scale: h.scale ?? 1, front: h.front };
    a.items.push(it); return it;
  };
  const posAt = (t) => { let x = o.x ?? 0, y = o.y ?? 0, walking = false, ph = 0; for (const m of moves) { if (t <= m.t0) break; const k = (EASE[m.ease] || EASE.inOut)((t - m.t0) / Math.max(1e-3, m.t1 - m.t0)); const nx = lerp(x, m.to[0], k), ny = lerp(y, m.to[1], k); if (t < m.t1 && m.gait) { walking = true; ph = (Math.abs(nx - x) + Math.abs(ny - y)); } x = nx; y = ny; } return { x, y, walking, dist: ph }; };
  const turnAt = (t) => { let v = turnK[0].v; for (let i = 1; i < turnK.length; i++) { const k = turnK[i]; if (t < k.t) break; v = lerp(v, k.v, EASE.inOut((t - k.t) / Math.max(1e-3, k.dur))); } return v; };
  const exprAt = (t) => { let e = exprK[0].name; for (const k of exprK) if (t >= k.t) e = k.name; return e; };
  const stanceAt = (t) => { let e = stanceK[0].v; for (const k of stanceK) if (t >= k.t) e = k.v; return e; };
  // shoulders and pose targets at time t
  const shoulders = (turn) => ({ F: [-B.shW * lerp(0.9, 0.42, turn), B.shY + 3], B: [B.shW * lerp(0.9, 0.5, turn), B.shY + 3] });
  function targets(t, turn) {
    const sh = shoulders(turn); let cur = null;
    for (let i = 0; i < poseK.length; i++) {
      const k = poseK[i]; if (i > 0 && t < k.t) break;
      const P = (POSES[k.name] || POSES.stand)(B, sh, k.opts || {}), def = POSES.stand(B, sh);
      const q = { abs: !!P.abs, F: P.F || def.F, B: P.B || def.B, hF: P.hF || 'relax', hB: P.hB || 'relax', upF: !!P.upF, upB: !!P.upB, bendF: P.bendF ?? 1, bendB: P.bendB ?? 1, both: P.both || null, name: k.name };
      if (!cur) { cur = q; continue; }
      const w = EASE.inOut((t - k.t) / Math.max(1e-3, k.blend));
      cur = { ...q, F: [lerp(cur.F[0], q.F[0], w), lerp(cur.F[1], q.F[1], w)], B: [lerp(cur.B[0], q.B[0], w), lerp(cur.B[1], q.B[1], w)], hF: w < 0.5 ? cur.hF : q.hF, hB: w < 0.5 ? cur.hB : q.hB, upF: w < 0.5 ? cur.upF : q.upF, upB: w < 0.5 ? cur.upB : q.upB, both: q.both && cur.both ? [lerp(cur.both[0], q.both[0], w), lerp(cur.both[1], q.both[1], w)] : q.both, w };
    }
    return { sh, ...cur };
  }
  const ik = (s, tg, l1, l2, bend) => {
    let dx = tg[0] - s[0], dy = tg[1] - s[1]; const d0 = Math.hypot(dx, dy) || 1e-3, d = clamp(d0, Math.abs(l1 - l2) + 0.5, l1 + l2 - 0.3);
    const th = Math.atan2(dy, dx), al = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), e = [s[0] + Math.cos(th + bend * al) * l1, s[1] + Math.sin(th + bend * al) * l1];
    const w = [s[0] + Math.cos(th) * d, s[1] + Math.sin(th) * d]; return { e, w };
  };
  // the full state of the figure at time t (local coordinates, facing right)
  function state(t) {
    const pos = posAt(t), sv = turnAt(t), flip = sv < 0, turn = clamp(Math.abs(sv), 0, 1), stance = stanceAt(t), tg = targets(t, turn);
    let my = 0; const seat = o.seat ?? (B.kid ? 32 : 46);
    if (stance === 'sit') my = -seat - B.hipY;
    const breathe = Math.sin(t * 2.1 + core.hash(seed) % 7) * 0.5;
    const walk = pos.walking ? pos.dist * 0.055 : 0; // gait phase from distance walked
    const bob = pos.walking ? -Math.abs(Math.sin(walk * Math.PI)) * 2.2 : 0;
    let headTurn = turn, nod = 0, tilt = o.tilt ?? 0;
    for (const s of shakes) if (t > s.t0 && t < s.t1) { const k = Math.sin((t - s.t0) * Math.PI * 2 * 1.6) * Math.min(1, (t - s.t0) / 0.15, (s.t1 - t) / 0.15) * s.amt; if (s.nod) nod += k * 2.5; else { headTurn = clamp(turn + k * 0.32, 0, 1); tilt += k * 3; } }
    return { t, pos, flip, turn, headTurn, stance, tg, my: my + bob + breathe * 0.15, walk, walking: pos.walking, nod, tilt, expr: exprAt(t), blink: blinkAt(t) };
  }
  const blinkAt = (t) => { const per = 2.9 + (core.hash(seed + 'b') % 100) / 60, ph = (t + (core.hash(seed) % 100) / 37) % per; return ph < 0.11; };
  // arm geometry
  function arm(st, side) {
    const sh = st.tg.sh[side].slice(); sh[1] += st.my; let tgt = st.tg[side].slice(); if (!st.tg.abs) tgt[1] += st.my; // table poses give floor-based targets
    const bothIt = st.tg.both && a.items.find((it) => it.hand === 'both' && !it.hidden && st.t >= it.t0 && st.t < it.t1);
    if (st.tg.both) { const c = [st.tg.both[0], st.tg.both[1] + st.my], an = bothIt && bothIt.anchors ? bothIt.anchors[side === 'B' ? 1 : 0] : [side === 'B' ? 9 : -9, 0]; tgt = [c[0] + an[0] * (bothIt ? bothIt.scale : 1), c[1] + an[1] * (bothIt ? bothIt.scale : 1)]; }
    if (st.walking && !st.tg.both && st.tg.name === 'stand') tgt[0] += Math.sin(st.walk * Math.PI) * 9 * (side === 'F' ? 1 : -1);
    const r = ik(sh, tgt, B.ua, B.fa, side === 'F' ? st.tg.bendF : st.tg.bendB);
    const up = side === 'F' ? st.tg.upF : st.tg.upB, shape = side === 'F' ? st.tg.hF : st.tg.hB;
    let dir = [r.w[0] - r.e[0], r.w[1] - r.e[1]]; const dl = Math.hypot(dir[0], dir[1]) || 1; dir = [dir[0] / dl, dir[1] / dl];
    if (up) dir = [0.15, -1];
    if (shape === 'flat') dir = [1, 0.25];
    const n = Math.hypot(dir[0], dir[1]); dir = [dir[0] / n, dir[1] / n];
    const grip = [r.w[0] + dir[0] * B.hs * 0.45, r.w[1] + dir[1] * B.hs * 0.45];
    return { sh, e: r.e, w: r.w, dir, grip, shape, center: st.tg.both ? [st.tg.both[0], st.tg.both[1] + st.my] : null };
  }
  // ---------- drawing the parts ----------
  const sleeveC = () => (parts.has('dress') ? outfit.dress : parts.has('coat') || parts.has('hunting') || parts.has('guide') ? outfit.coat : outfit.shirt);
  function drawArm(c, st, A, side, withHand = true, only = null) {
    const sc = sleeveC(), rolled = parts.has('rolled') || parts.has('apron');
    if (only !== 'hand') {
      if (rolled) {
        const mid = [lerp(A.e[0], A.w[0], 0.3), lerp(A.e[1], A.w[1], 0.3)];
        cel(c, limb([A.e, A.w], [B.armR * 0.82, B.armR * 0.66]), skin, { s: B.armR * 2 });
        cel(c, limb([A.sh, A.e, mid], [B.armR * 1.08, B.armR * 1.0, B.armR * 1.12]), sc, { s: B.armR * 2.2 });
        cel(c, limb([[lerp(A.e[0], A.w[0], 0.12), lerp(A.e[1], A.w[1], 0.12)], [lerp(A.e[0], A.w[0], 0.34), lerp(A.e[1], A.w[1], 0.34)]], [B.armR * 1.18, B.armR * 1.15]), sc, { s: B.armR * 2 });
      } else {
        cel(c, limb([A.sh, A.e, A.w], [B.armR * 1.1, B.armR * 0.98, B.armR * 0.86]), sc, { s: B.armR * 2.2 });
        if (parts.has('hoodie') || parts.has('pyjamas')) cel(c, limb([[lerp(A.e[0], A.w[0], 0.86), lerp(A.e[1], A.w[1], 0.86)], A.w], [B.armR * 0.9, B.armR * 0.86]), mix(sc, '#ffffff', 0.15), { s: B.armR });
        else if (!parts.has('dress')) { const cf = [lerp(A.e[0], A.w[0], 0.9), lerp(A.e[1], A.w[1], 0.9)]; cel(c, limb([cf, A.w], [B.armR * 0.82, B.armR * 0.8]), outfit.shirt, { s: B.armR }); }
        // elbow fold
        const ex = A.e, d1 = [A.w[0] - A.e[0], A.w[1] - A.e[1]], l = Math.hypot(...d1) || 1;
        inkLine(c, [[ex[0] - d1[1] / l * B.armR * 0.6, ex[1] + d1[0] / l * B.armR * 0.6], [ex[0] + d1[0] / l * 3, ex[1] + d1[1] / l * 3]], { k: 0.45 });
      }
    }
    if (withHand) drawHand(c, A.w, A.dir, A.shape, side, st);
  }
  function drawHand(c, w, dir, shape, side, st) {
    const s = B.hs, ang = Math.atan2(dir[1], dir[0]) - Math.PI / 2, thumbSide = side === 'F' ? 1 : -1;
    c.save(); c.translate(w[0], w[1]); c.rotate(ang);
    // local: +y along the forearm (out of the wrist), x across; thumb toward +x for the near hand
    const flipX = (st.flip ? -1 : 1) * thumbSide; c.scale(flipX >= 0 ? 1 : -1, 1);
    const sk = skin;
    if (shape === 'open') {
      for (let i = 0; i < 4; i++) { const fx = (-0.3 + i * 0.2) * s, ang2 = (-0.17 + i * 0.11); const tip = [fx + Math.sin(ang2) * s * 0.55, s * 0.5 + Math.cos(ang2) * s * 0.55 * (i === 0 || i === 3 ? 0.85 : 1)]; cel(c, limb([[fx, s * 0.45], tip], [s * 0.11, s * 0.1]), sk, { s: s * 0.3, inkK: 0.7 }); }
      cel(c, limb([[s * 0.28, s * 0.2], [s * 0.6, s * 0.48]], [s * 0.13, s * 0.11]), sk, { s: s * 0.3, inkK: 0.7 });
      cel(c, rrP(-s * 0.42, -s * 0.04, s * 0.8, s * 0.6, s * 0.2), sk, { s: s * 0.7, inkK: 0.8 });
    } else if (shape === 'point') {
      cel(c, limb([[-s * 0.05, s * 0.5], [-s * 0.05, s * 1.12]], [s * 0.12, s * 0.11]), sk, { s: s * 0.3, inkK: 0.7 });
      cel(c, rrP(-s * 0.4, -s * 0.02, s * 0.8, s * 0.72, s * 0.28), sk, { s: s * 0.8, inkK: 0.8 });
      inkLine(c, [[-s * 0.32, s * 0.5], [s * 0.3, s * 0.5]], { k: 0.4 });
      cel(c, ellP(s * 0.3, s * 0.3, s * 0.14, s * 0.22, -0.4), sk, { s: s * 0.3, inkK: 0.6 });
    } else if (shape === 'fist' || shape === 'pinch') {
      cel(c, rrP(-s * 0.42, -s * 0.02, s * 0.84, s * 0.78, s * 0.3), sk, { s: s * 0.8, inkK: 0.85 });
      for (const fx of [-0.16, 0.06]) inkLine(c, [[fx * s, s * 0.46], [fx * s, s * 0.74]], { k: 0.4 });
      cel(c, ellP(s * 0.32, s * 0.34, s * 0.15, s * 0.26, -0.3), sk, { s: s * 0.3, inkK: 0.6 });
      if (shape === 'pinch') cel(c, limb([[s * 0.1, s * 0.6], [s * 0.18, s * 0.95]], [s * 0.11, s * 0.1]), sk, { s: s * 0.3, inkK: 0.6 });
    } else if (shape === 'flat') {
      cel(c, rrP(-s * 0.4, -s * 0.02, s * 0.8, s * 1.02, s * 0.32), sk, { s: s * 0.8, inkK: 0.85 });
      for (const fx of [-0.18, 0.02, 0.2]) inkLine(c, [[fx * s, s * 0.6], [fx * s, s * 0.96]], { k: 0.38 });
      cel(c, ellP(s * 0.36, s * 0.32, s * 0.13, s * 0.24, -0.5), sk, { s: s * 0.3, inkK: 0.6 });
    } else {
      cel(c, spline([[-s * 0.38, 0], [s * 0.38, 0], [s * 0.42, s * 0.6], [s * 0.18, s * 1.0], [-s * 0.2, s * 0.98], [-s * 0.42, s * 0.6]]), sk, { s: s * 0.8, inkK: 0.85 });
      for (const fx of [-0.12, 0.08]) inkLine(c, [[fx * s, s * 0.66], [fx * s + s * 0.02, s * 0.95]], { k: 0.38 });
      cel(c, ellP(s * 0.36, s * 0.34, s * 0.13, s * 0.24, -0.25), sk, { s: s * 0.3, inkK: 0.6 });
    }
    c.restore();
  }
  function legPts(st, side) {
    const hx = side === 'F' ? -B.hipW * 0.45 : B.hipW * 0.42, hip = [hx + st.turn * 2, B.hipY + 4 + st.my], th = B.hipY * -1 - (-B.kneeY), sh = -B.kneeY;
    if (st.stance === 'sit') { const knee = [hip[0] + (th + 4) * 0.97, hip[1] + 3], ank = [knee[0] + 3, -7]; return [hip, knee, ank]; }
    if (st.walking) { const ph = st.walk * Math.PI + (side === 'F' ? 0 : Math.PI), a1 = Math.sin(ph) * 0.42, kb = Math.max(0, Math.sin(ph - 1.3)) * 0.75; const knee = [hip[0] + Math.sin(a1) * th, hip[1] + Math.cos(a1) * th], ank = [knee[0] + Math.sin(a1 - kb) * (sh - 7), knee[1] + Math.cos(a1 - kb) * (sh - 7)]; return [hip, knee, ank]; }
    return [hip, [hx * 1.02, B.kneeY + st.my * 0], [hx * 1.05, -7]];
  }
  function drawLegs(c, st) {
    if (parts.has('dress')) { for (const sd of ['B', 'F']) { const L = legPts(st, sd), an = L[2]; drawShoe(c, an, st, sd); } return; }
    for (const sd of ['B', 'F']) {
      const L = legPts(st, sd); const pc = parts.has('boots') ? outfit.pants : outfit.pants;
      cel(c, limb(L, [B.legR * 1.05, B.legR * 0.9, B.legR * 0.78]), pc, { s: B.legR * 2.4 });
      if (parts.has('boots')) { const k = L[1], an = L[2]; cel(c, limb([[lerp(k[0], an[0], 0.3), lerp(k[1], an[1], 0.3)], an], [B.legR * 0.95, B.legR * 0.85]), outfit.shoes, { s: B.legR * 2 }); }
      inkLine(c, [[L[1][0] - B.legR * 0.5, L[1][1] - 1], [L[1][0] + B.legR * 0.2, L[1][1] + 2]], { k: 0.4 });
      drawShoe(c, L[2], st, sd);
    }
  }
  function drawShoe(c, an, st, sd) {
    const l = B.kid ? 15 : 24, h = B.kid ? 7 : 9, x = an[0] - l * 0.28, y = an[1] - h * 0.3 + 0.5;
    cel(c, spline([[x, y + h * 0.2], [x + l * 0.45, y - h * 0.35], [x + l * 0.9, y + h * 0.15], [x + l, y + h * 0.75], [x + l * 0.5, y + h * 0.95], [x, y + h * 0.9]]), outfit.shoes, { s: h * 1.4 });
  }
  function torsoPath(st) {
    const my = st.my, tr = st.turn, nf = 1, fb = lerp(1, 0.82, tr), ox = tr * 2.5;
    const top = B.chinY + 4 + my, sh = B.shY + my, w = B.waistY + my, hp = B.hipY + 6 + my;
    return spline([[ox - B.neckW * nf, top], [ox - B.shW * 0.82, sh + 0.5], [ox - B.shW * 1.0, sh + 6], [ox - B.shW * 0.92, sh + 18], [ox - B.waistW, w], [ox - B.hipW * 1.02, hp], [ox + B.hipW * fb * 1.02, hp], [ox + B.waistW * fb, w], [ox + B.shW * 0.92 * fb, sh + 18], [ox + B.shW * fb, sh + 6], [ox + B.shW * 0.82 * fb, sh + 0.5], [ox + B.neckW * fb, top]], true, 0.75);
  }
  function drawTorso(c, st) {
    const my = st.my, ox = st.turn * 2.5, cx = ox + st.turn * B.shW * 0.28, top = B.chinY + 4 + my, w = B.waistY + my, hp = B.hipY + 6 + my, chest = B.chestY + my;
    // neck
    cel(c, rrP(cx - B.neckW, B.chinY - 6 + my, B.neckW * 2, 12, 3), skin, { s: B.neckW * 2 });
    if (parts.has('dress')) {
      const LF = legPts(st, 'F'), kn = LF[1], an = LF[2];
      const sk = st.stance === 'sit' ? spline([[ox - B.waistW, w - 2], [ox + B.waistW, w - 2], [kn[0] + 6, kn[1] - 9], [kn[0] + 12, kn[1] + 6], [an[0] + 9, -6], [kn[0] - 22, -4], [ox - B.hipW * 1.4, hp + 6]], true, 0.6) : spline([[ox - B.waistW, w - 2], [ox + B.waistW, w - 2], [ox + B.hipW * 1.9, -4], [ox + B.hipW * 2.1, 0], [ox - B.hipW * 1.9, 0], [ox - B.hipW * 1.75, -4]], true, 0.6);
      cel(c, sk, outfit.dress, { s: B.hipW * 2 }); if (st.stance !== 'sit') { inkLine(c, [[cx - 2, w + 10], [cx - 6, -6]], { k: 0.45 }); inkLine(c, [[cx + 9, w + 14], [cx + 14, -8]], { k: 0.45 }); } else inkLine(c, [[kn[0] - 4, kn[1] + 2], [kn[0] - 8, -10]], { k: 0.45 });
      if (o.apron !== false && outfit.apron && o.apronOn) { cel(c, spline([[cx - B.waistW * 0.9, w + 1], [cx + B.waistW * 0.9, w + 1], [cx + B.hipW * 1.2, -22], [cx - B.hipW * 1.1, -22]], true, 0.4), outfit.apron, { s: 20 }); }
    }
    const tp = torsoPath(st), base = parts.has('dress') ? outfit.dress : parts.has('coat') ? outfit.coat : parts.has('hunting') || parts.has('guide') ? outfit.coat : parts.has('vest') ? outfit.shirt : outfit.shirt;
    cel(c, tp, base, { s: B.shW * 1.6, off: 0.24 });
    c.save(); c.clip(tp);
    const V = (k) => [cx, top + (w - top) * k];
    if (parts.has('vest')) { // waistcoat over the shirt, V-neck
      const vp = spline([[cx - B.shW * 0.8, B.shY + my + 2], [cx - B.neckW * 0.9, top + 6], [cx, chest + 6], [cx + B.neckW * 0.9, top + 6], [cx + B.shW * 0.8, B.shY + my + 2], [cx + B.shW, B.shY + my + 20], [cx + B.waistW * 1.05, w + 8], [cx + 2, w + 12], [cx - B.waistW * 1.05, w + 8], [cx - B.shW, B.shY + my + 20]], true, 0.5);
      cel(c, vp, outfit.vest, { s: B.shW * 1.4, off: 0.22 });
      for (let i = 0; i < 4; i++) { const p = [cx + 0.5, chest + 9 + i * ((w - chest) / 4)]; c.fillStyle = mix(outfit.vest, '#e8d8b0', 0.5); c.beginPath(); c.arc(p[0], p[1], 0.9, 0, 7); c.fill(); }
    }
    if (parts.has('coat')) { // open jacket: lapels over the waistcoat
      cel(c, spline([[cx - B.neckW * 1.1, top + 2], [cx - 2.5, chest + 14], [cx - B.waistW * 0.6, w + 10], [cx - B.shW * 1.2, w + 10], [cx - B.shW * 1.2, top]], true, 0.3), outfit.coat, { s: 14 });
      cel(c, spline([[cx + B.neckW * 1.1, top + 2], [cx + 2.5, chest + 14], [cx + B.waistW * 0.6, w + 10], [cx + B.shW * 1.2, w + 10], [cx + B.shW * 1.2, top]], true, 0.3), outfit.coat, { s: 14 });
    }
    if (parts.has('hunting') || parts.has('guide')) {
      inkLine(c, [[cx, top + 6], [cx + 0.5, hp]], { k: 0.5 });
      for (let i = 0; i < 4; i++) { c.fillStyle = '#3a2a1a'; c.beginPath(); c.arc(cx + 2, top + 12 + i * (hp - top - 14) / 4, 0.9, 0, 7); c.fill(); }
      for (const sx of [-1, 1]) { const px = cx + sx * B.shW * 0.5; cel(c, rrP(px - 5, chest - 3, 10, 9, 1.5), mix(outfit.coat, '#000', 0.08), { s: 8, inkK: 0.5 }); cel(c, rrP(px - 5.5, chest - 4, 11, 4, 1.2), mix(outfit.coat, '#000', 0.15), { s: 5, inkK: 0.5 }); }
      if (parts.has('hunting')) { cel(c, rrP(cx - B.waistW * 1.3, w - 1, B.waistW * 2.6, 5.5, 1), outfit.belt, { s: 5, inkK: 0.6 }); cel(c, rrP(cx - 2.2, w - 0.5, 4.4, 4.5, 0.6), '#c8a050', { s: 3, inkK: 0.4 }); }
      // neckerchief
      cel(c, polyP([[cx - B.neckW * 1.2, top + 1], [cx + B.neckW * 1.2, top + 1], [cx + 1.5, top + 11]]), outfit.tie, { s: 8, inkK: 0.6 });
    }
    if (parts.has('tie')) cel(c, polyP([[cx - 1.3, top + 3], [cx + 1.3, top + 3], [cx + 2.2, chest + 2], [cx, chest + 6], [cx - 2.2, chest + 2]]), outfit.tie, { s: 4, inkK: 0.6 });
    if (parts.has('bow')) { cel(c, polyP([[cx, top + 3.5], [cx - 4, top + 1], [cx - 4, top + 6.5]]), outfit.tie, { s: 4, inkK: 0.55 }); cel(c, polyP([[cx, top + 3.5], [cx + 4, top + 1], [cx + 4, top + 6.5]]), outfit.tie, { s: 4, inkK: 0.55 }); }
    if (parts.has('apron')) { // bib apron with a neck strap
      const ap = spline([[cx - B.waistW * 0.75, chest - 4], [cx + B.waistW * 0.75, chest - 4], [cx + B.waistW * 0.85, w], [cx + B.hipW * 1.25, hp + 30], [cx - B.hipW * 1.2, hp + 30], [cx - B.waistW * 0.85, w]], true, 0.3);
      c.restore(); c.save();
      cel(c, ap, outfit.apron, { s: 18, off: 0.2 }); inkLine(c, [[cx - B.waistW * 0.75, chest - 3], [cx - B.neckW, top + 2]], { k: 0.7 }); inkLine(c, [[cx + B.waistW * 0.75, chest - 3], [cx + B.neckW, top + 2]], { k: 0.7 });
      inkLine(c, [[cx - 4, w + 8], [cx - 6, hp + 22]], { k: 0.4 }); inkLine(c, [[cx + 6, w + 10], [cx + 8, hp + 20]], { k: 0.4 });
      c.restore(); c.save(); c.clip(tp);
    }
    if (parts.has('dress')) { cel(c, rrP(cx - B.waistW * 1.1, w - 3, B.waistW * 2.2, 4, 1), mix(outfit.dress, '#000', 0.25), { s: 4, inkK: 0.5 }); for (let i = 0; i < 4; i++) { c.fillStyle = '#f3e9d2'; c.beginPath(); c.arc(cx + 0.5, top + 9 + i * 6, 0.8, 0, 7); c.fill(); } }
    if (parts.has('pyjamas')) { c.globalAlpha = 0.35; for (let i = -6; i < 6; i++) { c.fillStyle = outfit.tie; c.fillRect(cx + i * 6, top - 5, 2, hp - top + 10); } c.globalAlpha = 1; inkLine(c, [[cx, top + 4], [cx + 0.5, hp]], { k: 0.45 }); }
    if (parts.has('hoodie')) { cel(c, rrP(cx - B.waistW * 0.75, w - 2, B.waistW * 1.5, 12, 3), mix(outfit.shirt, '#000', 0.08), { s: 10, inkK: 0.5 }); inkLine(c, [[cx - 2.5, top + 4], [cx - 3, chest + 2]], { k: 0.4, color: '#f4f4f4' }); inkLine(c, [[cx + 2.5, top + 4], [cx + 3, chest + 2]], { k: 0.4, color: '#f4f4f4' }); }
    // fold lines at the waist
    inkLine(c, [[cx - B.waistW * 0.8, w - 3], [cx - B.waistW * 0.3, w + 1]], { k: 0.4 });
    c.restore();
    if (parts.has('collar') || parts.has('dress')) cel(c, rrP(cx - B.neckW * 1.25, B.chinY - 1 + my, B.neckW * 2.5, 7, 2.5), outfit.shirt, { s: 6, inkK: 0.6 });
    else if (!parts.has('hunting') && !parts.has('guide') && !parts.has('pyjamas') && !parts.has('hoodie')) { cel(c, polyP([[cx - B.neckW * 1.2, top - 1], [cx - 0.5, top + 6], [cx - B.neckW * 0.6, top - 4]]), outfit.shirt, { s: 5, inkK: 0.6 }); cel(c, polyP([[cx + B.neckW * 1.2, top - 1], [cx + 0.5, top + 6], [cx + B.neckW * 0.6, top - 4]]), outfit.shirt, { s: 5, inkK: 0.6 }); }
    if (parts.has('hoodie')) cel(c, spline([[cx - B.shW * 0.85, B.shY + my + 1], [cx - B.neckW * 1.6, top - 5], [cx + B.neckW * 1.6, top - 5], [cx + B.shW * 0.85, B.shY + my + 1], [cx, top + 3]], true, 0.6), mix(outfit.shirt, '#000', 0.12), { s: 10, inkK: 0.7 });
  }
  // the head: H = { x, y (crown), w, h }
  function headGeom(st) { const cx = st.turn * B.shW * 0.28 + st.turn * 2.5 + st.headTurn * 1.5; return { x: cx, y: B.chinY - hh + st.my + st.nod * 0.4, w: hw, h: hh }; }
  function drawHead(c, st) {
    const G = headGeom(st), tr = st.headTurn, U = (u, v) => [G.x + u * G.w, G.y + v * G.h];
    c.save(); c.translate(G.x, G.y + G.h * 0.9); c.rotate((st.tilt + st.nod) * core.DEG); c.translate(-G.x, -(G.y + G.h * 0.9));
    const P = HEADS[headShape].pts, sq = (v) => (v > 0.55 ? tr * 0.07 * (v - 0.55) / 0.45 : 0);
    const out = [...P.map(([u, v]) => [u * lerp(1, 0.86, tr) + sq(v), v]), ...P.slice(1, -1).reverse().map(([u, v]) => [-u * lerp(1, 1.08, tr) + sq(v), v])].map(([u, v]) => [u - tr * 0.04, v]);
    const fx = tr * 0.2, earU = tr < 0.22 ? null : lerp(-0.47, -0.16, (tr - 0.22) / 0.78);
    // back hair (bun, long) behind the head
    if (o.hair === 'bun') { cel(c, ellP(...U(-0.28 - tr * 0.08, 0.02), G.w * 0.2, G.w * 0.19), hairC, { s: G.w * 0.4 }); }
    if (tr < 0.22) for (const sx of [-1, 1]) cel(c, ellP(...U(sx * 0.5, 0.53), G.w * 0.075, G.h * 0.1), skin, { s: 4 });
    const headP = spline(out.map(([u, v]) => U(u, v)), true, 0.95);
    cel(c, headP, skin, { s: G.w, off: 0.2 });
    // cheeks
    c.save(); c.globalAlpha = 0.22 * (o.blush ?? 1); c.fillStyle = '#e0605a'; c.beginPath(); c.ellipse(...U(fx - 0.24, 0.68), G.w * 0.09, G.h * 0.045, 0, 0, 7); c.fill(); if (tr < 0.6) { c.beginPath(); c.ellipse(...U(fx + 0.26 - tr * 0.1, 0.68), G.w * 0.07, G.h * 0.04, 0, 0, 7); c.fill(); } c.restore();
    // ear
    if (earU != null) { const e = U(earU, 0.54), ep = ellP(e[0], e[1], G.w * 0.085, G.h * 0.105); cel(c, ep, skin, { s: 5, inkK: 0.75 }); inkLine(c, [[e[0] + G.w * 0.02, e[1] - G.h * 0.05], [e[0] - G.w * 0.025, e[1]], [e[0] + G.w * 0.015, e[1] + G.h * 0.04]], { k: 0.4 }); }
    drawHair(c, st, G, U, out, fx, earU);
    // eyes
    const ex = [fx - 0.18 * (1 - tr * 0.3), fx + 0.17 * (1 - tr * 0.5)], ey = 0.5, ez = [1, 1 - tr * 0.28], ex2 = st.expr;
    const sleeping = ex2 === 'sleeping' || st.blink;
    ex.forEach((u, i) => {
      const p = U(u, ey), rx = G.w * 0.046 * ez[i], ry = G.h * (ex2 === 'surprised' ? 0.07 : ex2 === 'smile' ? 0.045 : 0.06);
      if (sleeping) inkLine(c, [[p[0] - rx * 1.6, p[1] - ry * 0.2], [p[0], p[1] + ry * 0.45], [p[0] + rx * 1.6, p[1] - ry * 0.2]], { k: 0.75 });
      else { c.fillStyle = '#17101a'; c.beginPath(); c.ellipse(p[0], p[1], rx, ry, 0, 0, 7); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(p[0] + rx * 0.35, p[1] - ry * 0.38, Math.max(rx, ry) * 0.36, 0, 7); c.fill(); }
      // heavy brow
      const bd = BROWS[ex2] || BROWS.neutral, inner = i === 0 ? 1 : -1, bx0 = u + inner * 0.075, bx1 = u - inner * 0.11 * ez[i], by = 0.385;
      inkLine(c, [U(bx0, by + bd[0]), U((bx0 + bx1) / 2, by + (bd[0] + bd[1]) / 2 + bd[2] - 0.012), U(bx1, by + bd[1])], { width: G.h * (B.fem || B.kid ? 0.04 : 0.058), color: mix(hairC, '#120c0c', 0.45) });
    });
    // nose
    const nb = o.nose || 'button', nx = fx + 0.02 + tr * 0.08;
    let np;
    if (nb === 'long') np = spline([U(nx - 0.04, 0.5), U(nx + 0.08 + tr * 0.1, 0.64), U(nx + 0.13 + tr * 0.1, 0.71), U(nx + 0.04 + tr * 0.06, 0.76), U(nx - 0.08, 0.73), U(nx - 0.06, 0.62)], true, 0.85);
    else if (nb === 'hooked') np = spline([U(nx - 0.03, 0.47), U(nx + 0.1 + tr * 0.08, 0.53), U(nx + 0.15 + tr * 0.1, 0.66), U(nx + 0.08 + tr * 0.06, 0.74), U(nx - 0.06, 0.72), U(nx - 0.05, 0.6)], true, 0.85);
    else np = ellP(...U(nx + 0.02 + tr * 0.03, 0.655), G.w * 0.11, G.h * 0.085);
    cel(c, np, mix(skin, '#e07a60', 0.12), { s: G.w * 0.22, off: 0.34, inkK: 0.85 });
    // mouth
    const mu = fx + 0.03 + tr * 0.03, mv = 0.82, hasM = o.beard && o.beard !== 'stubble' && o.beard !== 'none';
    const mp = (pts) => inkLine(c, pts.map(([u, v]) => U(u, v)), { k: 0.75 });
    if (ex2 === 'smile') { const sp = spline([U(mu - 0.14, mv - 0.02), U(mu, mv + 0.05), U(mu + 0.14, mv - 0.02), U(mu, mv + 0.075)], true, 0.6); c.fillStyle = '#5a1a1e'; c.fill(sp); ink(c, sp, 0.6); }
    else if (ex2 === 'surprised') { const sp = ellP(...U(mu, mv + 0.01), G.w * 0.05, G.h * 0.045); c.fillStyle = '#4a1418'; c.fill(sp); ink(c, sp, 0.6); }
    else if (!hasM) {
      if (ex2 === 'sad' || ex2 === 'angry') mp([[mu - 0.09, mv + 0.025], [mu, mv - 0.005], [mu + 0.09, mv + 0.025]]);
      else if (ex2 === 'worried') mp([[mu - 0.09, mv + 0.01], [mu - 0.03, mv - 0.008], [mu + 0.03, mv + 0.012], [mu + 0.09, mv - 0.005]]);
      else if (ex2 === 'determined') mp([[mu - 0.09, mv + 0.005], [mu + 0.09, mv - 0.005]]);
      else if (ex2 === 'sleeping') mp([[mu - 0.04, mv + 0.01], [mu + 0.04, mv + 0.012]]);
      else mp([[mu - 0.08, mv], [mu, mv + 0.012], [mu + 0.08, mv - 0.004]]);
    }
    drawBeard(c, st, G, U, fx, nx);
    if (o.glasses) { const gl = (u, i) => { const p = U(u, 0.5), r = G.w * 0.12; return ellP(p[0], p[1], r * ez[i], r); }; c.save(); c.globalAlpha = 0.16; c.fillStyle = '#e8f4ff'; ex.forEach((u, i) => c.fill(gl(u, i))); c.restore(); ex.forEach((u, i) => ink(c, gl(u, i), 0.55)); inkLine(c, [U(ex[0] + 0.12, 0.49), U(nx, 0.47), U(ex[1] - 0.12 * ez[1], 0.49)], { k: 0.5 }); if (earU != null) inkLine(c, [U(ex[0] - 0.12, 0.49), U(earU + 0.05, 0.47)], { k: 0.5 }); }
    drawHat(c, st, G, U, fx);
    c.restore();
  }
  function drawHair(c, st, G, U, out, fx, earU) {
    const style = o.hair || 'short'; if (style === 'none' || (o.hat && o.hat !== 'bonnet' && style === 'bald')) return;
    const top = out.filter(([u, v]) => v < 0.5), ordered = [...top.filter(([u]) => u >= 0).sort((p, q) => q[1] - p[1]), ...top.filter(([u]) => u < 0).sort((p, q) => p[1] - q[1])];
    const lift = style === 'messy' ? 0.06 : style === 'swept' ? 0.05 : style === 'bun' ? 0.025 : 0.03;
    const outer = ordered.map(([u, v]) => [u * 1.07, (v - 0.5) * 1.07 + 0.5 - lift * (1 - v * 2)]);
    const eu = earU ?? -0.5;
    let line;
    if (style === 'bald') { const p = spline([U(-0.53, 0.3), U(-0.55, 0.6), U(-0.4, 0.66), U(eu + 0.09, 0.42), U(eu - 0.02, 0.3)], true, 0.8); cel(c, p, hairC, { s: 6, inkK: 0.7 }); return; }
    if (style === 'bun') line = [[-0.52, 0.56], [eu - 0.01, 0.52], [eu + 0.04, 0.34], [eu + 0.12, 0.28], [fx - 0.08, 0.17], [fx + 0.18, 0.2], [0.44, 0.34]];
    else if (style === 'messy') line = [[-0.5, 0.58], [eu, 0.42], [eu + 0.08, 0.36], [eu + 0.12, 0.27], [fx - 0.1, 0.27], [fx, 0.21], [fx + 0.1, 0.29], [fx + 0.22, 0.22], [0.42, 0.3]];
    else line = [[-0.52, 0.6], [-0.42, 0.62], [eu - 0.03, 0.4], [eu + 0.1, 0.38], [eu + 0.11, 0.5], [eu + 0.16, 0.48], [eu + 0.16, 0.3], [fx - 0.12, 0.21], [fx + 0.18, 0.19], [0.46, 0.27]];
    const pts = [...outer.map(([u, v]) => U(u, v)), ...line.map(([u, v]) => U(u, v))];
    const hp = spline(pts, true, 0.8);
    cel(c, hp, hairC, { s: G.w * 0.5, off: 0.22 });
    if (style === 'parted') inkLine(c, [U(fx - 0.12, 0.04), U(fx - 0.06, 0.2)], { k: 0.5 });
    if (style === 'messy') for (let i = 0; i < 4; i++) { const u = -0.3 + i * 0.2; cel(c, polyP([U(u - 0.08, 0.06), U(u + 0.02, -0.12 - (i % 2) * 0.05), U(u + 0.1, 0.05)]), hairC, { s: 5, inkK: 0.7 }); }
    const strands = style === 'bun' ? 4 : 3; for (let i = 0; i < strands; i++) { const u = -0.32 + i * 0.22; inkLine(c, [U(u, 0.06 + i * 0.02), U(u + 0.12, 0.16)], { k: 0.35, alpha: 0.7 }); }
  }
  function drawBeard(c, st, G, U, fx, nx) {
    const bd = o.beard; if (!bd || bd === 'none') return;
    const hc = o.beardColor ? HAIR[o.beardColor] || o.beardColor : hairC, mu = fx + 0.03 + st.headTurn * 0.04;
    if (bd === 'stubble') { c.save(); c.globalAlpha = 0.28; c.fillStyle = hc; c.fill(spline([U(mu - 0.4, 0.6), U(mu + 0.3, 0.6), U(mu + 0.32, 0.9), U(mu, 1.0), U(mu - 0.38, 0.88)], true, 0.8)); c.restore(); return; }
    if (bd === 'full') { cel(c, spline([U(-0.42, 0.52), U(mu - 0.2, 0.74), U(mu + 0.2, 0.74), U(0.43 + st.headTurn * 0.04, 0.55), U(0.4, 0.86), U(mu + 0.1, 1.1), U(mu - 0.15, 1.1), U(-0.38, 0.86)], true, 0.8), hc, { s: G.w * 0.6, inkK: 0.8 }); }
    if (bd === 'walrus' || bd === 'full') {
      const m = spline([U(mu - 0.06, 0.71), U(mu + 0.2, 0.7), U(mu + 0.27, 0.8), U(mu + 0.22, 0.9), U(mu + 0.1, 0.84), U(mu, 0.86), U(mu - 0.12, 0.84), U(mu - 0.24, 0.9), U(mu - 0.28, 0.8), U(mu - 0.2, 0.7)], true, 0.9);
      cel(c, m, hc, { s: G.w * 0.3, off: 0.3, inkK: 0.85 }); for (const du of [-0.14, -0.05, 0.05, 0.14]) inkLine(c, [U(mu + du, 0.76), U(mu + du * 1.15, 0.84)], { k: 0.35 });
    } else if (bd === 'handlebar') {
      const m = spline([U(mu, 0.72), U(mu + 0.16, 0.74), U(mu + 0.28, 0.72), U(mu + 0.33, 0.64), U(mu + 0.3, 0.75), U(mu + 0.15, 0.8), U(mu, 0.78), U(mu - 0.15, 0.8), U(mu - 0.3, 0.75), U(mu - 0.33, 0.64), U(mu - 0.28, 0.72), U(mu - 0.16, 0.74)], true, 0.8);
      cel(c, m, hc, { s: G.w * 0.2, inkK: 0.8 });
    }
  }
  function drawHat(c, st, G, U, fx) {
    const hat = o.hat; if (!hat) return; const hc = o.hatColor || { bowler: '#2a2626', top: '#1f1c1e', hunting: '#8c7452', cap: '#6a6258', bonnet: '#4a6a7a' }[hat] || '#333';
    if (hat === 'bowler') { cel(c, spline([U(-0.42, 0.2), U(-0.4, -0.02), U(0, -0.2), U(0.42, -0.02), U(0.44, 0.2)], true, 0.9), hc, { s: G.w }); cel(c, spline([U(-0.62, 0.22), U(0, 0.16), U(0.64, 0.2), U(0.6, 0.28), U(0, 0.25), U(-0.6, 0.3)], true, 0.7), hc, { s: 6 }); cel(c, rrP(...U(-0.42, 0.13), G.w * 0.86, G.h * 0.06, 1), '#14110f', { s: 3, inkK: 0.5 }); }
    else if (hat === 'top') { cel(c, polyP([U(-0.38, 0.18), U(-0.36, -0.62), U(0.38, -0.62), U(0.4, 0.18)]), hc, { s: G.w }); cel(c, spline([U(-0.62, 0.22), U(0, 0.15), U(0.64, 0.2), U(0.6, 0.28), U(0, 0.25), U(-0.6, 0.3)], true, 0.7), hc, { s: 6 }); }
    else if (hat === 'hunting') {
      cel(c, spline([U(-0.46, 0.2), U(-0.42, -0.12), U(-0.12, -0.26), U(0.02, -0.18), U(0.16, -0.27), U(0.44, -0.12), U(0.48, 0.2)], true, 0.85), hc, { s: G.w, off: 0.24 });
      cel(c, rrP(...U(-0.47, 0.08), G.w * 0.95, G.h * 0.1, 1.5), mix(hc, '#000', 0.5), { s: 4, inkK: 0.5 });
      cel(c, spline([U(-0.86, 0.26), U(-0.4, 0.15), U(0.2, 0.14), U(0.9 + st.headTurn * 0.1, 0.22), U(0.98 + st.headTurn * 0.1, 0.3), U(0.3, 0.29), U(-0.5, 0.31), U(-0.9, 0.33)], true, 0.8), hc, { s: 6, off: 0.5 });
    } else if (hat === 'cap') { cel(c, spline([U(-0.52, 0.26), U(-0.46, 0.0), U(0.1, -0.1), U(0.46, 0.04), U(0.7 + st.headTurn * 0.1, 0.2), U(0.42, 0.26)], true, 0.85), hc, { s: G.w }); }
    else if (hat === 'bonnet') { cel(c, spline([U(-0.6, 0.62), U(-0.62, 0.05), U(0, -0.18), U(0.58, 0.05), U(0.5, 0.3), U(0.0, 0.1), U(-0.4, 0.4)], true, 0.85), hc, { s: G.w }); }
  }
  // ---------- public geometry ----------
  a.state = state;
  a.frame = (t) => { const st = state(t); return { my: st.my * a.scale, B: { shY: B.shY, hipY: B.hipY } }; };
  a.headBox = (t) => {
    const st = state(t), G = headGeom(st), extra = o.hat === 'top' ? 0.62 : o.hat ? 0.27 : (o.hair === 'messy' ? 0.12 : 0.05);
    const brimW = o.hat === 'hunting' ? 0.95 : o.hat ? 0.65 : 0.55;
    let pts = [[G.x - G.w * brimW, G.y - G.h * extra], [G.x + G.w * brimW, G.y - G.h * extra], [G.x - G.w * 0.55, G.y + G.h * 1.04], [G.x + G.w * 0.55, G.y + G.h * 1.04], [G.x, G.y + G.h * 0.5]];
    pts = pts.map((p) => xf(st, p));
    const xs = pts.slice(0, 4).map((p) => p[0]), ys = pts.slice(0, 4).map((p) => p[1]);
    const wp = (p) => [st.pos.x + p[0] * a.scale * (st.flip ? -1 : 1), st.pos.y + p[1] * a.scale];
    const A0 = wp([Math.min(...xs), Math.min(...ys)]), A1 = wp([Math.max(...xs), Math.max(...ys)]), E = wp(pts[4]);
    const x0 = Math.min(A0[0], A1[0]), x1 = Math.max(A0[0], A1[0]), y0 = Math.min(A0[1], A1[1]), y1 = Math.max(A0[1], A1[1]);
    return { x0, y0, x1, y1, cx: (x0 + x1) / 2, eyeY: E[1], h: G.h * a.scale, hf: (y1 - y0) };
  };
  a.gripAt = (t, side = 'F') => { const st = state(t), A = arm(st, side === 'B' || side === 'L' ? 'B' : 'F'), p = xf(st, A.grip); return [st.pos.x + p[0] * a.scale * (st.flip ? -1 : 1), st.pos.y + p[1] * a.scale]; };
  // lying down: the figure is turned -80 degrees about the hip and laid on y = 0
  function xf(st, p) { if (st.stance !== 'lie') return p; const an = -(o.lieAngle ?? 80) * core.DEG, piv = [0, B.hipY], dx = p[0] - piv[0], dy = p[1] - piv[1]; return [piv[0] + dx * Math.cos(an) - dy * Math.sin(an), piv[1] + dx * Math.sin(an) + dy * Math.cos(an) - B.hipY - B.shW * 0.95]; }
  function drawItem(c, st, it, A) {
    c.save();
    if (it.hand === 'both') { const cc = A.F.center || [(A.F.grip[0] + A.B.grip[0]) / 2, (A.F.grip[1] + A.B.grip[1]) / 2]; c.translate(cc[0], cc[1]); }
    else { const g = (it.hand === 'L' ? A.B : A.F).grip; c.translate(g[0], g[1]); if (it.follow) c.rotate(Math.atan2(A[it.hand === 'L' ? 'B' : 'F'].dir[1], A[it.hand === 'L' ? 'B' : 'F'].dir[0]) - Math.PI / 2); }
    if (it.angle) c.rotate(it.angle * core.DEG);
    c.scale(it.scale, it.scale); c.translate(-it.anchor[0], -it.anchor[1]);
    it.draw(c, st.t); c.restore();
  }
  a.draw = (c, t, part) => {
    if (a.hidden) return;
    const st = state(t), only = typeof part === 'object' && part ? part : null, mode = typeof part === 'string' ? part : 'all';
    c.save(); c.translate(st.pos.x, st.pos.y); c.scale(a.scale * (st.flip ? -1 : 1), a.scale);
    if (st.stance === 'lie') { const an = -(o.lieAngle ?? 80) * core.DEG; c.translate(0, -B.hipY - B.shW * 0.95); c.translate(0, B.hipY); c.rotate(an); c.translate(0, -B.hipY); }
    const A = { F: arm(st, 'F'), B: arm(st, 'B') };
    const live = a.items.filter((it) => !it.hidden && t >= it.t0 && t < it.t1);
    if (only && only.item) { drawItem(c, st, only.item, A); c.restore(); return; }
    if (only && only.hand) { const sd = only.hand === 'L' ? 'B' : 'F'; drawHand(c, A[sd].w, A[sd].dir, A[sd].shape, sd, st); c.restore(); return; }
    if (mode === 'all' || mode === 'body') {
      drawArm(c, st, A.B, 'B', mode === 'all' && !live.some((it) => it.hand === 'L' || it.hand === 'both'), mode === 'body' ? 'arm' : null);
      if (st.stance !== 'lie' || o.legs) drawLegs(c, st);
      drawTorso(c, st); drawHead(c, st);
    }
    if (mode === 'all' || mode === 'arms') {
      if (mode === 'arms') cel(c, limb([A.B.e, A.B.w], [B.armR * 0.95, B.armR * 0.84]), parts.has('rolled') || parts.has('apron') ? skin : sleeveC(), { s: B.armR * 2 });
      for (const it of live) if (it.hand === 'L' || (it.hand === 'both' && !it.front)) drawItem(c, st, it, A);
      if (live.some((it) => it.hand === 'L' || it.hand === 'both') || mode === 'arms') drawHand(c, A.B.w, A.B.dir, A.B.shape, 'B', st);
      for (const it of live) if (it.hand === 'R' && it.grip !== 'rest') drawItem(c, st, it, A);
      drawArm(c, st, A.F, 'F', true);
      for (const it of live) if ((it.hand === 'R' && it.grip === 'rest') || (it.hand === 'both' && it.front)) drawItem(c, st, it, A);
    }
    c.restore();
  };
  return a;
}
