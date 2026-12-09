// twist-toon props: bold flat cartoon objects with two-tone cel shading and ink outlines, drawn in code.
// PROPS.name(ctx, o, t, S): real size in cm, origin at the bottom centre unless noted. Deterministic (seeded noise only).
import * as core from './core.js';
import { cel, ink, inkLine, inkW, limb, spline, polyP, ellP, rrP, tones } from './toon.js';
const { clamp, lerp, RNG, mix, noise1, EASE } = core;
export const PROPS = {};

// ---------- the teddy bear: button eyes, stitched snout, plain brown ----------
PROPS.teddy = (c, o = {}, t = 0) => {
  const s = (o.size ?? 30) / 30, col = o.color || '#9a6a3c', muz = mix(col, '#f0d2a0', 0.55), pad = mix(col, '#f2d8b0', 0.5);
  c.save(); c.scale(s, s); if (o.lean) c.rotate(o.lean * core.DEG);
  // legs (sitting, feet forward), arms, body, head
  for (const sx of [-1, 1]) { cel(c, ellP(sx * 6.5, -4.5, 5.2, 4.6), col, { s: 9 }); cel(c, ellP(sx * 7.4, -4.3, 2.6, 2.9), pad, { s: 4, inkK: 0.6 }); }
  cel(c, ellP(0, -11, 9, 9.5), col, { s: 18, off: 0.26 });
  cel(c, ellP(0, -10, 5, 5.5), mix(col, '#f0d2a0', 0.25), { s: 8, ink: false, shade: false });
  for (const sx of [-1, 1]) cel(c, limb([[sx * 7, -17], [sx * 10.5, -12], [sx * 10, -8]], [3.1, 2.9, 2.7]), col, { s: 6 });
  for (const sx of [-1, 1]) { cel(c, ellP(sx * 6.6, -29.5, 3.6, 3.6), col, { s: 6 }); cel(c, ellP(sx * 6.6, -29.3, 1.9, 1.9), pad, { s: 3, inkK: 0.5 }); }
  cel(c, ellP(0, -23.5, 8, 7.2), col, { s: 15, off: 0.24 });
  cel(c, ellP(0, -20.8, 4.1, 3.2), muz, { s: 6, inkK: 0.7 });
  cel(c, spline([[-1.8, -22.4], [1.8, -22.4], [0.9, -20.9], [-0.9, -20.9]], true, 0.8), '#2a1812', { s: 2, inkK: 0.5 });
  inkLine(c, [[0, -20.9], [0, -19.4]], { k: 0.45 }); inkLine(c, [[-1.6, -18.7], [0, -19.4], [1.6, -18.7]], { k: 0.45 });
  // stitches down the tummy and button eyes
  for (let i = 0; i < 4; i++) inkLine(c, [[-0.8, -15 + i * 2.2], [0.8, -14.3 + i * 2.2]], { k: 0.3 });
  for (const sx of [-1, 1]) { c.fillStyle = '#120a0a'; c.beginPath(); c.arc(sx * 3.1, -25, 1.05, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.arc(sx * 3.1 + 0.35, -25.35, 0.35, 0, 7); c.fill(); }
  if (o.bow) { cel(c, polyP([[0, -16.5], [-3.5, -18.5], [-3.5, -14.5]]), o.bow, { s: 3, inkK: 0.5 }); cel(c, polyP([[0, -16.5], [3.5, -18.5], [3.5, -14.5]]), o.bow, { s: 3, inkK: 0.5 }); }
  c.restore();
};
// a half-made bear on cloth: body sewn, head unstuffed (o.done 0..1 fills the head in)
PROPS.cloth = (c, o = {}) => { const w = o.w ?? 30, h = o.h ?? 18; cel(c, spline([[-w / 2, 0], [-w * 0.45, -h * 0.9], [0, -h], [w * 0.48, -h * 0.85], [w / 2, 0]], true, 0.6), o.color || '#c9a27a', { s: h, off: 0.15 }); for (let i = 0; i < 3; i++) inkLine(c, [[-w * 0.3 + i * w * 0.25, -h * 0.2], [-w * 0.25 + i * w * 0.25, -h * 0.7]], { k: 0.3, alpha: 0.6 }); };
PROPS.stuffing = (c, o = {}) => { const R = RNG('stuff', o.seed ?? 1); for (let i = 0; i < (o.n ?? 6); i++) cel(c, ellP(R.r(-8, 8), -R.r(2, 6), R.r(2.2, 3.6), R.r(1.8, 2.8)), '#f4f0e8', { s: 4, inkK: 0.5 }); };
PROPS.needle = (c, o = {}) => { const l = o.l ?? 7; inkLine(c, [[0, 0], [0, -l]], { width: 0.45, color: '#c8ccd4' }); inkLine(c, [[0, -l * 0.9], [o.tx ?? 6, -(o.ty ?? 2)], [(o.tx ?? 6) + 4, 4]], { width: 0.3, color: o.thread || '#c0392b' }); };
PROPS.pen = (c, o = {}) => { cel(c, rrP(-0.8, -14, 1.6, 12, 0.6), o.color || '#3a2a22', { s: 2, inkK: 0.5 }); cel(c, polyP([[-0.7, -2.2], [0.7, -2.2], [0, 0.6]]), '#c8c0b0', { s: 1.5, inkK: 0.4 }); };

// ---------- the old black bear: on four legs, rope around the neck (no wounds, nothing graphic) ----------
PROPS.blackbear = (c, o = {}, t = 0) => {
  const s = (o.size ?? 100) / 100, fur = o.color || '#2b2629', muz = '#8c6c52', br = Math.sin(t * 1.7) * 0.8;
  c.save(); c.scale(s, s);
  const legs = [[-38, -2], [-20, 0], [26, -2], [42, 0]];
  legs.forEach(([x], i) => { if (i % 2 === 0) cel(c, limb([[x, -48], [x + 1, -22], [x + 2, -3]], [10, 8, 7.5]), mix(fur, '#000', 0.25), { s: 16 }); });
  cel(c, spline([[-52, -62], [-30, -82 + br], [8, -84 + br], [40, -78], [58, -62], [56, -40], [30, -34], [-20, -34], [-50, -40]], true, 0.9), fur, { s: 60, off: 0.2 });
  legs.forEach(([x], i) => { if (i % 2 === 1) cel(c, limb([[x, -46], [x + 1, -20], [x + 2, -3]], [10.5, 8.5, 8]), fur, { s: 16 }); });
  for (const [x] of legs) cel(c, ellP(x + 4, -2.5, 8, 3.5), mix(fur, '#000', 0.2), { s: 6, inkK: 0.6 });
  // fur clumps
  for (let i = 0; i < 6; i++) inkLine(c, [[-40 + i * 15, -76 + (i % 2) * 4], [-36 + i * 15, -70 + (i % 2) * 4]], { k: 0.35, color: '#5a5258' });
  // head (facing +x), drooping a little: old and tired
  const hx = 62, hy = -66 + (o.droop ?? 6);
  cel(c, ellP(hx - 10, hy - 16, 6, 6), fur, { s: 8 }); cel(c, ellP(hx - 10, hy - 16, 3, 3), '#4a3c40', { s: 3, ink: false });
  cel(c, spline([[hx - 20, hy - 12], [hx - 2, hy - 18], [hx + 14, hy - 8], [hx + 28, hy + 2], [hx + 26, hy + 10], [hx + 6, hy + 12], [hx - 16, hy + 10]], true, 0.9), fur, { s: 30, off: 0.22 });
  cel(c, spline([[hx + 6, hy - 4], [hx + 24, hy], [hx + 27, hy + 8], [hx + 10, hy + 10], [hx + 2, hy + 6]], true, 0.9), muz, { s: 10 });
  c.fillStyle = mix(muz, '#ffffff', 0.35); c.globalAlpha = 0.6; c.beginPath(); c.ellipse(hx + 12, hy + 5, 5, 2.5, 0.2, 0, 7); c.fill(); c.globalAlpha = 1;
  cel(c, ellP(hx + 26, hy + 2, 3, 2.4), '#141014', { s: 3, inkK: 0.5 });
  c.fillStyle = '#100c10'; c.beginPath(); c.ellipse(hx + 4, hy - 5, 1.7, 1.4, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(hx + 4.5, hy - 5.6, 0.55, 0, 7); c.fill();
  inkLine(c, [[hx + 1, hy - 8], [hx + 7, hy - 7.2]], { k: 0.6, color: '#6a6066' });
  // rope collar
  const rc = '#c8a466';
  c.save(); c.lineCap = 'round'; c.strokeStyle = mix(rc, '#000', 0.25); c.lineWidth = 3.6; c.beginPath(); c.ellipse(hx - 12, hy + 4, 5.5, 13, -0.35, 0, 7); c.stroke(); c.strokeStyle = rc; c.lineWidth = 2.4; c.stroke(); c.restore();
  if (o.ropeTo) { const k = [hx - 12, hy + 16]; const e = [o.ropeTo[0] / s, o.ropeTo[1] / s], m = [(k[0] + e[0]) / 2, Math.max(k[1], e[1]) + (o.slack ?? 10)]; PROPS.rope(c, { pts: [k, m, e] }); }
  c.restore();
};
PROPS.rope = (c, o = {}) => {
  const pts = o.pts || [[0, 0], [40, 0]], p = spline(pts, false);
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = core.LOOK.light?.ink || '#1b1220'; c.lineWidth = (o.w ?? 2.4) + inkW(c, 1.1); c.stroke(p);
  c.strokeStyle = o.color || '#c8a466'; c.lineWidth = o.w ?? 2.4; c.stroke(p); c.setLineDash([1.2, 2.2]); c.strokeStyle = '#8a6a3a'; c.lineWidth = (o.w ?? 2.4) * 0.5; c.stroke(p); c.restore();
};
PROPS.ropecoil = (c, o = {}) => { const R = RNG('coil', o.seed ?? 1), pts = []; for (let i = 0; i < 26; i++) { const a = i * 0.62, r = 9 + Math.sin(i * 0.9) * 2 + i * 0.25; pts.push([Math.cos(a) * r * 1.6, -2 - Math.abs(Math.sin(a)) * r * 0.32 + R.r(-0.4, 0.4)]); } pts.push([pts[pts.length - 1][0] + 24, -1], [(o.tail ?? 50), -1.5]); PROPS.rope(c, { pts, w: 2.2 }); };

// ---------- a rifle: always lowered or slung, never aimed at anyone. origin = the grip ----------
PROPS.rifle = (c, o = {}) => {
  const L = o.l ?? 112; c.save();
  cel(c, rrP(-1.2, -L * 0.62, 2.4, L * 0.62, 1), '#3a3a40', { s: 3, inkK: 0.6 });
  cel(c, spline([[-2.6, -L * 0.1], [2.6, -L * 0.12], [3.4, L * 0.22], [5.2, L * 0.36], [-1.4, L * 0.38], [-2.4, L * 0.2]], true, 0.6), '#7a4a2a', { s: 6, inkK: 0.7 });
  if (o.strap !== false) inkLine(c, [[-2, -L * 0.45], [-7, -L * 0.1], [-5, L * 0.3]], { k: 0.55, color: '#4a3020' });
  c.restore();
};

// ---------- paper things ----------
PROPS.newspaper = (c, o = {}) => {
  const w = o.w ?? 56, h = o.h ?? 38, R = RNG('np', o.seed ?? 1);
  const p = spline([[-w / 2, -h], [0, -h - 1.5], [w / 2, -h], [w / 2 + 1, 0], [0, 1], [-w / 2 - 1, 0]], true, 0.25);
  cel(c, p, '#ece4d0', { s: w * 0.4, off: 0.15 }); inkLine(c, [[0, -h - 1], [0, 0.5]], { k: 0.55 });
  c.fillStyle = 'rgba(40,30,30,0.55)';
  for (const side of [-1, 1]) { const x0 = side < 0 ? -w / 2 + 3 : 3, cw = w / 2 - 6; c.fillRect(x0, -h + 3, cw, 3.2); for (let col = 0; col < 2; col++) for (let r = 0; r < 9; r++) { if (side > 0 && col === 0 && r < 5 && o.picture !== false) continue; c.fillRect(x0 + col * (cw / 2 + 0.6), -h + 9 + r * 3.2, cw / 2 - 1.2 - R.r(0, 3), 1.1); } }
  if (o.picture !== false) { c.save(); c.translate(3 + (w / 2 - 6) / 4, -h + 9); c.strokeStyle = 'rgba(30,20,20,0.85)'; c.lineWidth = 0.6; c.strokeRect(0, 0, (w / 2 - 6) / 2, 15); c.restore(); }
};
// our own cartoon drawing: a man in a wide hat turning away from a small bear (o.ink 0..1 draws it in)
PROPS.cartoonpage = (c, o = {}) => {
  const w = o.w ?? 40, h = o.h ?? 30, k = o.ink ?? 1;
  cel(c, rrP(-w / 2, -h, w, h, 0.6), '#f4eedc', { s: w * 0.3, off: 0.1, rim: false });
  c.save(); c.beginPath(); c.rect(-w / 2, -h, w * clamp(k * 1.15, 0, 1), h); c.clip();
  const ln = (pts, wd = 0.55) => inkLine(c, pts, { width: wd * (w / 40), color: '#1c1614' });
  const sx = w / 40, sy = h / 30, P = (x, y) => [x * sx, y * sy];
  // man (left), body turned away, one hand raised: no
  ln([P(-9, -4), P(-8, -14)]); ln([P(-8, -14), P(-11, -20)]); ln([P(-8, -14), P(-4, -21)]); ln([P(-4, -21), P(-1.5, -22.5)]);
  ln([P(-9, -4), P(-12, -1)]); ln([P(-9, -4), P(-7, -1)]); c.beginPath(); c.ellipse(...P(-8.5, -17), 2.4 * sx, 2.6 * sy, 0, 0, 7); c.lineWidth = 0.55 * sx; c.strokeStyle = '#1c1614'; c.stroke();
  ln([P(-12.5, -19.2), P(-4.5, -19.2)], 0.7); ln([P(-10.6, -19.4), P(-10, -21.5), P(-7.2, -21.6), P(-6.6, -19.4)]);
  ln([P(-12, -11), P(-9, -6)]); ln([P(-12.5, -12), P(-3, -2)], 0.5);
  // small bear (right) sitting, ears up, a snout, little paws, looking at the man
  c.beginPath(); c.ellipse(...P(9, -6), 4.2 * sx, 3.6 * sy, 0, 0, 7); c.stroke(); c.beginPath(); c.ellipse(...P(9, -11.5), 2.8 * sx, 2.5 * sy, 0, 0, 7); c.stroke();
  c.beginPath(); c.ellipse(...P(7.2, -10.6), 1.3 * sx, 0.9 * sy, 0, 0, 7); c.stroke(); ln([P(6.2, -6.5), P(5, -4.5)], 0.45); ln([P(11.8, -6.5), P(13, -4.5)], 0.45); ln([P(6.5, -2.6), P(5.2, -2.2)], 0.45); ln([P(11.5, -2.6), P(12.8, -2.2)], 0.45);
  for (const ex of [7, 11]) { c.beginPath(); c.arc(...P(ex, -14), 0.9 * sx, 0, 7); c.stroke(); }
  c.fillStyle = '#1c1614'; c.beginPath(); c.arc(...P(8.2, -12.4), 0.35 * sx, 0, 7); c.fill(); c.beginPath(); c.arc(...P(10.2, -12.4), 0.35 * sx, 0, 7); c.fill(); c.beginPath(); c.arc(...P(6.3, -10.8), 0.45 * sx, 0, 7); c.fill();
  ln([P(2, -2), P(17, -2)], 0.45); ln([P(14, -2), P(15, -9)], 0.45);
  for (let i = 0; i < 5; i++) ln([P(-16 + i * 2.2, -26), P(-15 + i * 2.2, -24.5)], 0.3);
  c.restore();
};
PROPS.paper = (c, o = {}) => { const w = o.w ?? 21, h = o.h ?? 28; cel(c, rrP(-w / 2, -h, w, h, 0.5), o.color || '#f2ecdc', { s: w * 0.3, off: 0.12, rim: false }); if (o.lines !== false) { c.fillStyle = 'rgba(40,40,60,0.35)'; for (let i = 0; i < (o.n ?? 8); i++) c.fillRect(-w / 2 + 2.5, -h + 4 + i * (h - 7) / 8, (w - 5) * (0.55 + 0.4 * ((i * 37) % 7) / 7), 0.55); } };
PROPS.letter = (c, o = {}) => { const w = o.w ?? 20, h = o.h ?? 26, R = RNG('letter', o.seed ?? 1); cel(c, rrP(-w / 2, -h, w, h, 0.4), '#f6efdc', { s: w * 0.3, off: 0.12, rim: false }); inkLine(c, [[-w / 2 + 0.5, -h * 0.66], [w / 2 - 0.5, -h * 0.66]], { k: 0.25, alpha: 0.5 }); inkLine(c, [[-w / 2 + 0.5, -h * 0.33], [w / 2 - 0.5, -h * 0.33]], { k: 0.25, alpha: 0.5 }); const n = Math.round((o.lines ?? 9) * (o.written ?? 1)); c.strokeStyle = 'rgba(30,30,70,0.75)'; c.lineWidth = 0.4; for (let i = 0; i < n; i++) { c.beginPath(); const y = -h + 3.5 + i * 2.4, x0 = -w / 2 + 2.5, x1 = w / 2 - 2.5 - R.r(0, 5); c.moveTo(x0, y); for (let x = x0; x < x1; x += 1.3) c.lineTo(x, y + Math.sin(x * 2.3 + i) * 0.35); c.stroke(); } };
PROPS.envelope = (c, o = {}) => { const w = o.w ?? 22, h = o.h ?? 13; cel(c, rrP(-w / 2, -h, w, h, 0.6), '#efe2c4', { s: w * 0.3, off: 0.12, rim: false }); inkLine(c, [[-w / 2, -h], [0, -h * 0.42], [w / 2, -h]], { k: 0.4, smooth: false }); cel(c, rrP(w / 2 - 5, -h + 1.5, 3.6, 4.2, 0.3), '#b0403a', { s: 2, inkK: 0.4 }); };
// a hand-lettered sign board: sign({ text, w, h, color, letter })
PROPS.sign = (c, o = {}) => {
  const w = o.w ?? 60, h = o.h ?? 18, R = RNG('sign', o.text);
  cel(c, rrP(-w / 2, -h, w, h, 1.5), o.color || '#f1e6c8', { s: h, off: 0.12 });
  c.save(); c.strokeStyle = 'rgba(120,60,40,0.5)'; c.lineWidth = 0.5; c.strokeRect(-w / 2 + 1.6, -h + 1.6, w - 3.2, h - 3.2); c.restore();
  const str = o.text || 'SIGN'; let size = h * 0.56; c.save(); c.font = `800 ${size}px TaleCap, ToonHead, sans-serif`; let tw = c.measureText(str).width; if (tw > w * 0.86) { size *= (w * 0.86) / tw; c.font = `800 ${size}px TaleCap, ToonHead, sans-serif`; tw = c.measureText(str).width; }
  c.textBaseline = 'middle'; c.textAlign = 'left'; let x = -tw / 2;
  for (const ch of str) { const cw = c.measureText(ch).width; c.save(); c.translate(x + cw / 2, -h / 2 + R.r(-0.5, 0.5)); c.rotate(R.r(-0.06, 0.06)); c.fillStyle = o.letter || '#8a2420'; c.textAlign = 'center'; c.fillText(ch, 0, 0); c.restore(); x += cw; }
  c.restore();
};

// ---------- shop things ----------
const CANDY = ['#e8443a', '#f2b632', '#4aa0d8', '#6cc070', '#e86aa8', '#f4f0e0', '#9a5ad0'];
PROPS.jar = (c, o = {}) => {
  const w = o.w ?? 14, h = o.h ?? 20, R = RNG('jar', o.seed ?? 1), fill = o.fill ?? 0.7, cc = o.candy || CANDY[R.i(0, CANDY.length - 1)];
  const body = spline([[-w * 0.42, -h * 0.82], [-w / 2, -h * 0.6], [-w / 2, -h * 0.08], [-w * 0.4, 0], [w * 0.4, 0], [w / 2, -h * 0.08], [w / 2, -h * 0.6], [w * 0.42, -h * 0.82]], true, 0.7);
  c.save(); c.clip(body); c.fillStyle = 'rgba(200,225,235,0.28)'; c.fill(body);
  for (let i = 0; i < 26 * fill; i++) { const y = -1 - (i / (26 * fill)) * h * 0.78 * fill - R.r(0, 2), x = R.r(-w / 2 + 1, w / 2 - 1); c.fillStyle = R.f() < 0.6 ? cc : CANDY[R.i(0, CANDY.length - 1)]; c.beginPath(); c.arc(x, y, R.r(1.1, 1.9), 0, 7); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(-w * 0.32, -h * 0.72, w * 0.1, h * 0.55); c.restore();
  ink(c, body, 0.6); cel(c, rrP(-w * 0.36, -h * 0.96, w * 0.72, h * 0.16, 1.2), o.lid || '#b88a3a', { s: 4, inkK: 0.6 });
};
PROPS.jars = (c, o = {}) => { const n = o.n ?? 5, gap = o.gap ?? 16, R = RNG('jars', o.seed ?? 1); for (let i = 0; i < n; i++) { c.save(); c.translate((i - (n - 1) / 2) * gap, 0); PROPS.jar(c, { seed: (o.seed ?? 1) * 10 + i, w: (o.w ?? 13) * R.r(0.9, 1.1), h: (o.h ?? 19) * R.r(0.85, 1.15), fill: R.r(0.5, 0.95) }); c.restore(); } };
PROPS.bearbox = (c, o = {}) => {
  const w = o.w ?? 34, h = o.h ?? 22;
  if (o.bear !== false) { c.save(); c.translate(0, -h + 9); PROPS.teddy(c, { size: o.bearSize ?? 26, color: o.color }); c.restore(); }
  cel(c, polyP([[-w / 2, -h], [w / 2, -h], [w / 2, 0], [-w / 2, 0]]), o.box || '#c89a5a', { s: w * 0.5, off: 0.18 });
  cel(c, polyP([[-w / 2, -h], [-w / 2 - 6, -h - 7], [-w / 2 + 4, -h - 9], [-w / 2 + 6, -h]]), mix(o.box || '#c89a5a', '#fff', 0.1), { s: 6, inkK: 0.6 });
  inkLine(c, [[-w / 2 + 4, -h * 0.55], [w / 2 - 4, -h * 0.55]], { k: 0.4, alpha: 0.6 });
};
// a lamp: oil lamp on a table (kind 'oil') or a hanging shop lamp ('hang'). The glow is a separate post layer (S.glow).
PROPS.lamp = (c, o = {}, t = 0) => {
  if (o.kind === 'hang') { inkLine(c, [[0, -(o.cord ?? 60)], [0, -16]], { k: 0.7 }); cel(c, spline([[-14, 0], [-8, -14], [8, -14], [14, 0]], true, 0.5), '#3a5a4a', { s: 12 }); cel(c, ellP(0, 1, 5, 3.5), '#fff4c8', { s: 4, rim: false, shade: false }); return; }
  cel(c, spline([[-7, 0], [-8, -3], [-5, -10], [5, -10], [8, -3], [7, 0]], true, 0.6), '#b07a3a', { s: 10 });
  cel(c, rrP(-2.2, -14, 4.4, 4, 1), '#6a4a2a', { s: 3, inkK: 0.5 });
  const fl = 1 + Math.sin(t * 9) * 0.04 + noise1(t * 3, 'lampf') * 0.05;
  c.save(); c.globalAlpha = 0.5; c.fillStyle = '#fff1c4'; c.fill(spline([[-5.5, -14], [-6.2, -26], [-4, -34], [4, -34], [6.2, -26], [5.5, -14]], true, 0.6)); c.restore();
  ink(c, spline([[-5.5, -14], [-6.2, -26], [-4, -34], [4, -34], [6.2, -26], [5.5, -14]], true, 0.6), 0.6);
  c.fillStyle = '#ffe08a'; c.beginPath(); c.ellipse(0, -19 - 2 * fl, 1.8 * fl, 4 * fl, 0, 0, 7); c.fill(); c.fillStyle = '#fffbe8'; c.beginPath(); c.ellipse(0, -18.5, 0.8, 2, 0, 0, 7); c.fill();
};
PROPS.campfire = (c, o = {}, t = 0) => {
  const R = RNG('fire', o.seed ?? 1), s = (o.size ?? 60) / 60;
  c.save(); c.scale(s, s);
  for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; cel(c, ellP(Math.cos(a) * 24, -2 + Math.sin(a) * 4, 6, 4.5), '#7a7470', { s: 7, inkK: 0.6 }); }
  cel(c, limb([[-22, -3], [20, -12]], [3.4, 3]), '#5a3a22', { s: 6 }); cel(c, limb([[22, -3], [-18, -13]], [3.4, 3]), '#6a4228', { s: 6 });
  for (let i = 0; i < 4; i++) {
    const ph = t * (2.2 + i * 0.4) + i * 1.7, hgt = 34 - i * 6 + Math.sin(ph * 2.2) * 4 + noise1(t * 4 + i, 'flame') * 4, wv = noise1(t * 3 + i * 5, 'fw') * 4;
    const col = ['#e8402a', '#ff8a2a', '#ffc23a', '#fff1a0'][i], wd = 16 - i * 3.4;
    const p = spline([[-wd, -6], [-wd * 0.7, -hgt * 0.45], [wv * 0.6, -hgt], [wd * 0.7, -hgt * 0.5], [wd, -6]], true, 0.75);
    c.fillStyle = col; c.fill(p); if (i === 0) ink(c, p, 0.5);
  }
  c.restore();
};
PROPS.hound = (c, o = {}, t = 0) => {
  const s = (o.size ?? 60) / 60, col = o.color || '#c8a070', spot = o.spot || '#5a3a26', wag = Math.sin(t * 9) * 6;
  c.save(); c.scale(s, s);
  inkLine(c, [[-26, -40], [-36, -48 + wag * 0.3], [-40, -56 + wag]], { width: 2.4, color: col }); 
  for (const x of [-20, 16]) cel(c, limb([[x + 4, -30], [x + 2, -14], [x, -1]], [3.4, 3, 2.8]), mix(col, '#000', 0.2), { s: 5 });
  cel(c, spline([[-28, -40], [0, -44], [20, -40], [24, -30], [0, -26], [-26, -28]], true, 0.9), col, { s: 18 });
  cel(c, ellP(-8, -38, 7, 4), spot, { s: 6, inkK: 0.5 });
  for (const x of [-24, 12]) cel(c, limb([[x, -30], [x + 1, -14], [x + 2, -1]], [3.6, 3.2, 3]), col, { s: 5 });
  cel(c, spline([[16, -40], [26, -56], [38, -54], [46, -46], [44, -40], [30, -40]], true, 0.9), col, { s: 16 });
  cel(c, spline([[24, -54], [20, -42], [26, -34], [30, -46]], true, 0.9), spot, { s: 6, inkK: 0.6 });
  c.fillStyle = '#120c0c'; c.beginPath(); c.arc(36, -50, 1.1, 0, 7); c.fill(); c.beginPath(); c.arc(46, -45, 1.6, 0, 7); c.fill();
  c.restore();
};
PROPS.horse = (c, o = {}, t = 0) => {
  const s = (o.size ?? 160) / 160, col = o.color || '#7a4a2a', mane = '#2a1a14';
  c.save(); c.scale(s, s);
  for (const x of [-46, 40]) cel(c, limb([[x, -90], [x + 2, -45], [x, -2]], [7, 5, 4.4]), mix(col, '#000', 0.25), { s: 10 });
  cel(c, spline([[-60, -110], [0, -118], [50, -112], [64, -96], [40, -80], [-40, -80], [-64, -92]], true, 0.9), col, { s: 50 });
  for (const x of [-56, 30]) cel(c, limb([[x, -88], [x - 2, -45], [x, -2]], [7.5, 5.2, 4.6]), col, { s: 10 });
  cel(c, spline([[46, -110], [66, -150], [80, -158], [96, -132], [88, -126], [70, -120], [60, -96]], true, 0.85), col, { s: 30 });
  cel(c, spline([[50, -114], [66, -156], [60, -150], [44, -112]], true, 0.8), mane, { s: 8, inkK: 0.6 });
  inkLine(c, [[-62, -104], [-74, -80], [-70, -60]], { width: 3.2, color: mane });
  c.fillStyle = '#100a0a'; c.beginPath(); c.arc(80, -146, 1.4, 0, 7); c.fill();
  c.restore();
};

// ---------- furniture ----------
PROPS.table = (c, o = {}) => {
  const w = o.w ?? 110, h = o.h ?? 76, d = o.d ?? 14, col = o.color || '#7a4c2e';
  const legs = o.legs ?? 'both'; // 'both' | 'right' | 'left' | 'none' (a sitter's knees go under the open end)
  for (const [x, sd] of [[-w / 2 + 6, 'left'], [w / 2 - 10, 'right']]) if (legs === 'both' || legs === sd) cel(c, rrP(x, -h + 4, 5, h - 4, 1), mix(col, '#000', 0.15), { s: 5, inkK: 0.7 });
  cel(c, polyP([[-w / 2 - 2, -h], [w / 2 + 2, -h], [w / 2 - 2, -h - d], [-w / 2 + 2, -h - d]]), mix(col, '#ffffff', 0.08), { s: d, off: 0.15 });
  cel(c, rrP(-w / 2 - 2, -h, w + 4, 6, 1), mix(col, '#000', 0.1), { s: 6, inkK: 0.8 });
  if (o.cloth) cel(c, polyP([[-w / 2 - 3, -h - 0.5], [w / 2 + 3, -h - 0.5], [w / 2 + 4, -h + 14], [-w / 2 - 4, -h + 14]]), o.cloth, { s: 10, inkK: 0.7 });
};
PROPS.counter = (c, o = {}) => {
  const w = o.w ?? 200, h = o.h ?? 98, d = o.d ?? 16, col = o.color || '#6a3e24';
  cel(c, rrP(-w / 2, -h + 6, w, h - 6, 1), col, { s: 30, off: 0.12 });
  for (let i = 0; i < Math.floor(w / 40); i++) { const x = -w / 2 + 8 + i * 40; cel(c, rrP(x, -h + 20, 32, h - 34, 2), mix(col, '#000', 0.12), { s: 14, inkK: 0.5 }); }
  cel(c, polyP([[-w / 2 - 4, -h], [w / 2 + 4, -h], [w / 2, -h - d], [-w / 2, -h - d]]), mix(col, '#e8c8a0', 0.25), { s: d, off: 0.12 });
  cel(c, rrP(-w / 2 - 4, -h, w + 8, 7, 1), mix(col, '#000', 0.05), { s: 7, inkK: 0.8 });
};
PROPS.chair = (c, o = {}) => { const col = o.color || '#5a3a24'; cel(c, rrP(-18, -86, 5, 86, 1), col, { s: 5, inkK: 0.6 }); cel(c, rrP(-18, -46, 36, 6, 1), col, { s: 6, inkK: 0.6 }); cel(c, rrP(13, -46, 4, 46, 1), col, { s: 4, inkK: 0.6 }); cel(c, rrP(-18, -84, 6, 30, 2), mix(col, '#fff', 0.08), { s: 6, inkK: 0.6 }); };
PROPS.desk = (c, o = {}) => { // a drawing desk with a slanted top (cartoonist)
  const w = o.w ?? 110, h = o.h ?? 92, col = o.color || '#8a5a34';
  for (const x of [-w / 2 + 4, w / 2 - 10]) cel(c, rrP(x, -h + 8, 6, h - 8, 1), mix(col, '#000', 0.2), { s: 6, inkK: 0.7 });
  cel(c, polyP([[-w / 2 - 2, -h + 6], [w / 2 + 2, -h + 6], [w / 2 - 4, -h - 18], [-w / 2 + 4, -h - 14]]), mix(col, '#fff', 0.1), { s: 20, off: 0.12 });
  cel(c, rrP(-w / 2 - 2, -h + 4, w + 4, 6, 1), col, { s: 6, inkK: 0.8 });
};
PROPS.bed = (c, o = {}) => { // headboard at the left, pillow, blanket drawn separately (PROPS.blanket)
  const w = o.w ?? 190, h = o.h ?? 52, col = o.color || '#6a4a7a';
  cel(c, rrP(-w / 2 - 8, -h - 52, 12, h + 52, 3), mix(col, '#000', 0.1), { s: 10 }); cel(c, rrP(w / 2 - 4, -h - 18, 10, h + 18, 3), mix(col, '#000', 0.1), { s: 8 });
  cel(c, rrP(-w / 2, -h, w, h - 8, 3), col, { s: 20, off: 0.15 }); cel(c, rrP(-w / 2, -h - 8, w, 10, 3), '#f2eee6', { s: 10, off: 0.2 });
  cel(c, spline([[-w / 2 + 4, -h - 8], [-w / 2 + 6, -h - 26], [-w / 2 + 44, -h - 28], [-w / 2 + 50, -h - 9]], true, 0.8), '#f6f2ea', { s: 18, off: 0.2 });
};
PROPS.blanket = (c, o = {}) => { const w = o.w ?? 150, h = o.h ?? 34, col = o.color || '#3a6aa8'; const p = spline([[-w / 2, 0], [-w / 2 + 6, -h * 0.85], [-w * 0.2, -h], [w * 0.2, -h * 0.82], [w / 2, -h * 0.5], [w / 2 + 6, 0]], true, 0.7); cel(c, p, col, { s: h, off: 0.25 }); c.save(); c.clip(p); c.globalAlpha = 0.25; for (let i = -8; i < 8; i++) { c.fillStyle = '#ffffff'; c.fillRect(i * 14, -h - 5, 5, h + 10); } c.restore(); inkLine(c, [[-w * 0.1, -h * 0.9], [-w * 0.05, -h * 0.4]], { k: 0.4 }); inkLine(c, [[w * 0.2, -h * 0.75], [w * 0.24, -h * 0.3]], { k: 0.4 }); };
PROPS.crate = (c, o = {}) => { const w = o.w ?? 50, h = o.h ?? 36; cel(c, rrP(-w / 2, -h, w, h, 1), o.color || '#b88a52', { s: w * 0.4, off: 0.15 }); inkLine(c, [[-w / 2, -h / 2], [w / 2, -h / 2]], { k: 0.4 }); };
PROPS.willow = (c, o = {}, t = 0) => { // a weeping willow: thick trunk, drooping strands that sway
  const s = (o.size ?? 420) / 420, sway = Math.sin(t * 0.9) * 2;
  c.save(); c.scale(s, s);
  cel(c, spline([[-26, 0], [-16, -120], [-28, -220], [-6, -260], [22, -230], [14, -120], [30, 0]], true, 0.7), '#5a4232', { s: 50, off: 0.22 });
  for (let i = 0; i < 4; i++) inkLine(c, [[-10 + i * 7, -30 - i * 40], [-4 + i * 7, -60 - i * 40]], { k: 0.4, alpha: 0.7 });
  const R = RNG('willow', o.seed ?? 1), greens = ['#5f8a3c', '#77a048', '#4a7432', '#8ab452'];
  cel(c, spline([[-190, -250], [-120, -330], [0, -360], [130, -330], [200, -250], [120, -230], [-120, -230]], true, 0.9), '#5a8438', { s: 120, off: 0.18 });
  for (let i = 0; i < 26; i++) { const x0 = R.r(-180, 180), y0 = -250 - R.r(0, 70), len = R.r(130, 230) * (1 - Math.abs(x0) / 400), col = greens[i % 4], wv = sway * (1 + (i % 3)); cel(c, spline([[x0 - 12, y0], [x0 + 12, y0], [x0 + 10 + wv, y0 + len * 0.6], [x0 + 3 + wv * 1.4, y0 + len], [x0 - 7 + wv, y0 + len * 0.6]], true, 0.8), col, { s: 20, inkK: 0.6 }); }
  c.restore();
};
PROPS.tree = (c, o = {}) => { const s = (o.size ?? 380) / 380, R = RNG('tree', o.seed ?? 1), col = o.color || '#4a6a34'; c.save(); c.scale(s, s); cel(c, spline([[-16, 0], [-10, -160], [-4, -240], [8, -240], [12, -160], [18, 0]], true, 0.6), o.bark || '#4a382c', { s: 30 }); for (let i = 0; i < 5; i++) cel(c, ellP(R.r(-70, 70), -240 - R.r(0, 90), R.r(55, 80), R.r(45, 65)), mix(col, '#000', R.r(0, 0.2)), { s: 100, off: 0.2 }); c.restore(); };
PROPS.bush = (c, o = {}) => { const R = RNG('bush', o.seed ?? 1), w = o.w ?? 80; for (let i = 0; i < 5; i++) cel(c, ellP(R.r(-w / 2.5, w / 2.5), -R.r(10, 26), R.r(16, 26), R.r(12, 20)), o.color || '#4f7a36', { s: 30 }); };
PROPS.paperstack = (c, o = {}) => { for (let i = 0; i < (o.n ?? 5); i++) cel(c, rrP(-(o.w ?? 28) / 2 + (i % 2) * 1.2, -i * 1.4 - 1.4, o.w ?? 28, 1.4, 0.3), '#efe8d6', { s: 2, inkK: 0.4, rim: false }); };
PROPS.inkwell = (c) => { cel(c, spline([[-4, 0], [-4.5, -4], [-2, -6], [2, -6], [4.5, -4], [4, 0]], true, 0.6), '#2a2a3a', { s: 6, inkK: 0.6 }); };
PROPS.moon = (c, o = {}) => { const r = o.r ?? 30; core.glow(c, 0, 0, r * 3.2, '#bcd2ff', 0.35, 'screen'); cel(c, ellP(0, 0, r, r), '#f4f0dc', { s: r * 2, off: 0.22, rim: false, inkK: 0.8 }); c.fillStyle = 'rgba(150,150,170,0.3)'; for (const [x, y, rr] of [[-8, -6, 6], [9, 8, 4], [6, -12, 3]]) { c.beginPath(); c.arc(x * r / 30, y * r / 30, rr * r / 30, 0, 7); c.fill(); } };
