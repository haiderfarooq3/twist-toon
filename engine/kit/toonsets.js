// twist-toon sets + light grades. A set is a stack of flat painted layers (bold shapes, simple perspective, depth by
// value): far layers are lighter and cooler (haze), near layers carry the ink. SETS[name](S, o) adds the layers and
// returns useful positions. Looks (S.look): dusk, night, lamp, day, forest, gloom.
import * as core from './core.js';
import { cel, ink, inkLine, spline, polyP, ellP, rrP, tones } from './toon.js';
import { PROPS } from './toonprops.js';
const { clamp, lerp, RNG, mix, noise1 } = core;

// ---------- light grades: key/rim light, cool shadow tint, sky, halftone + vignette strength ----------
Object.assign(core.LOOKS, {
  dusk: { light: { dx: 0.85, dy: -0.45, key: '#ffc690', rim: '#ffb070', ink: '#1d1222' }, tw: { shadow: '#5e5aa6', shade: 0.62, keyAmt: 0.22, rimAmt: 1, sky: ['#2f3470', '#8a4c86', '#e9766a', '#ffc27e'], ht: 0.2, vig: 0.42 }, grade: { tint: '#ff7a50', amt: 0.1, mode: 'soft-light' }, bloom: 0.2, haze: '#b0708a', post: { contrast: 1.1, saturate: 1.14 } },
  night: { light: { dx: -0.6, dy: -0.7, key: '#b8ccff', rim: '#ffc27a', ink: '#0e0c18' }, tw: { shadow: '#33407e', shade: 0.66, keyAmt: 0.1, rimAmt: 0.85, sky: ['#090d26', '#16224c', '#2a3c6e'], ht: 0.26, vig: 0.5 }, grade: { tint: '#2a3a72', amt: 0.24, mode: 'multiply' }, bloom: 0.22, haze: '#121a3a', post: { contrast: 1.08, saturate: 1.1 } },
  lamp: { light: { dx: 0.75, dy: -0.5, key: '#ffc070', rim: '#ffb050', ink: '#1a1018' }, tw: { shadow: '#4c4a8c', shade: 0.62, keyAmt: 0.26, rimAmt: 1, sky: ['#141a3a', '#24305a'], ht: 0.22, vig: 0.5 }, grade: { tint: '#ff9a40', amt: 0.1, mode: 'soft-light' }, bloom: 0.2, haze: '#2a1e2a', post: { contrast: 1.1, saturate: 1.12 } },
  day: { light: { dx: -0.6, dy: -0.8, key: '#fff4dc', rim: '#fff0c8', ink: '#1d1620' }, tw: { shadow: '#7c86c4', shade: 0.5, keyAmt: 0.14, rimAmt: 0.55, sky: ['#4f8fd8', '#9cc8ee', '#e6f0f2'], ht: 0.12, vig: 0.3 }, grade: { tint: '#ffcc80', amt: 0.06, mode: 'soft-light' }, bloom: 0.12, haze: '#c8dcea', post: { contrast: 1.08, saturate: 1.12 } },
  forest: { light: { dx: 0.7, dy: -0.6, key: '#ffe0a0', rim: '#ffd27a', ink: '#141a12' }, tw: { shadow: '#3f6a78', shade: 0.6, keyAmt: 0.2, rimAmt: 1, sky: ['#7d9a78', '#d4c47c', '#f6dc92'], ht: 0.2, vig: 0.45 }, grade: { tint: '#c8a040', amt: 0.1, mode: 'soft-light' }, bloom: 0.24, haze: '#9aa878', post: { contrast: 1.1, saturate: 1.1 } },
  gloom: { light: { dx: -0.4, dy: -0.9, key: '#c8d0dc', rim: '#aab8d0', ink: '#10141c' }, tw: { shadow: '#3c4a66', shade: 0.6, keyAmt: 0.06, rimAmt: 0.3, sky: ['#30384a', '#525a6a', '#727a84'], ht: 0.3, vig: 0.58 }, grade: { tint: '#3a4a64', amt: 0.26, mode: 'multiply' }, bloom: 0.05, haze: '#4a525e', post: { contrast: 1.05, saturate: 0.5 } },
});

const BIG = 3000;
// big flat fills (walls, floors): plain rectangles, never clipped paths (huge clip paths break on some GPUs)
const flat = (c, x, y, w, h, col) => { const [lit] = tones(col); c.fillStyle = lit; c.fillRect(x, y, w, h); };
const sky = (S, stops, depth = 0.2) => S.layer(depth, (c) => { const g = c.createLinearGradient(0, -1400, 0, 200); stops.forEach((s, i) => g.addColorStop(i / Math.max(1, stops.length - 1), s)); c.fillStyle = g; c.fillRect(-BIG, -3000, BIG * 2, 3600); });
// a warm or cool light pool drawn after the grade (practical lights keep their colour)
export function glow(S, x, y, r, color = '#ffc070', amt = 0.5, depth = 1) { return S.layer(depth, (c, t) => { const f = 1 + noise1(t * 3, 'gl' + x) * 0.04; core.glow(c, x, y, r * f, color, amt, 'screen'); }, { post: true }); }
const hazeC = (col, k) => mix(col, core.LOOK.haze || '#888', k);

export const SETS = {};
// city street with brownstones and a small shop front. o: { look, shopX, sign, jars, teddy, windowSign, lamps, far }
SETS.street = (S, o = {}) => {
  S.look(o.look || 'dusk');
  const sx = o.shopX ?? 0, R = RNG('street', o.seed ?? 1);
  sky(S, core.LOOKS[o.look || 'dusk'].tw.sky);
  if (o.sun !== false) glow(S, sx + 260, -330, 260, '#ffb070', 0.35, 0.25);
  // far skyline (bridge towers, roofs). Random numbers are taken here, once: a layer is painted again when the camera moves
  const roofs = Array.from({ length: 24 }, () => ({ w: 90 + R.r(0, 60), h: 260 + R.r(0, 220), dx: R.r(-20, 20) }));
  S.layer(0.45, (c) => { c.fillStyle = hazeC('#5a4a7a', 0.45); roofs.forEach(({ w, h, dx }, i) => c.fillRect((i - 12) * 120 + dx, -h, w, h + 400)); c.fillStyle = hazeC('#4a3e6a', 0.35); c.fillRect(-BIG, -40, BIG * 2, 600); });
  // brownstones row
  S.layer(0.8, (c) => {
    const cols = ['#8a4a3a', '#7a4234', '#94563e', '#6e3e32'];
    for (let i = -6; i <= 6; i++) {
      const x = sx + i * 150 - 75, h = 430 + ((i * 37) % 3) * 30, col = hazeC(cols[(i + 12) % 4], 0.18);
      if (i === 0) continue;
      cel(c, rrP(x, -h, 150, h + 2, 0), col, { s: 120, off: 0.06, inkK: 0.8 });
      cel(c, rrP(x - 4, -h - 14, 158, 16, 1), hazeC('#4a2e2a', 0.2), { s: 12, inkK: 0.7 });
      for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) { const wx = x + 18 + k * 44, wy = -h + 50 + r * 110, lit = RNG('win', i, r, k).f() < 0.4; cel(c, rrP(wx, wy, 26, 56, 2), lit ? '#ffc870' : hazeC('#2a2a4a', 0.2), { s: 20, off: lit ? 0 : 0.1, inkK: 0.6, rim: false }); cel(c, rrP(wx - 4, wy - 8, 34, 8, 1), hazeC('#c8b4a0', 0.2), { s: 6, inkK: 0.5 }); }
      cel(c, polyP([[x + 40, -60], [x + 110, -60], [x + 118, 0], [x + 32, 0]]), hazeC('#6a5a52', 0.2), { s: 40, inkK: 0.6 });
    }
  });
  // the candy shop front at the subject plane
  S.layer(0.97, (c, t) => {
    const w = 170, x = sx - w / 2;
    cel(c, rrP(x - 10, -380, w + 20, 382, 0), '#2e4a52', { s: 120, off: 0.08 });
    cel(c, rrP(x - 14, -300, w + 28, 34, 2), '#1c2e34', { s: 30, inkK: 0.8 });
    c.save(); c.font = '800 21px TaleCap, ToonHead, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffd23a'; c.fillText(o.sign || 'CANDY', sx, -283); c.restore();
    // awning
    const aw = spline([[x - 16, -262], [x + w + 16, -262], [x + w + 26, -222], [x - 26, -222]], true, 0.2); cel(c, aw, '#b8343a', { s: 30, off: 0.2 });
    c.save(); c.clip(aw); c.fillStyle = '#f2e8d8'; for (let i = 0; i < 9; i++) c.fillRect(x - 26 + i * 24, -264, 12, 44); c.restore(); ink(c, aw, 0.9);
    // the display window
    const wx = x + 12, wy = -210, ww = 104, wh = 128;
    cel(c, rrP(wx - 6, wy - 6, ww + 12, wh + 12, 2), '#1c2e34', { s: 20 });
    c.save(); const g = c.createLinearGradient(0, wy, 0, wy + wh); g.addColorStop(0, '#ffd890'); g.addColorStop(1, '#e89a50'); c.fillStyle = g; c.fillRect(wx, wy, ww, wh); c.restore();
    c.save(); c.beginPath(); c.rect(wx, wy, ww, wh); c.clip();
    cel(c, rrP(wx, wy + 52, ww, 5, 1), '#6a3e24', { s: 5, inkK: 0.6 }); cel(c, rrP(wx, wy + wh - 18, ww, 18, 1), '#6a3e24', { s: 10, inkK: 0.6 });
    if (o.jars !== false) { c.save(); c.translate(wx + ww / 2, wy + 52); PROPS.jars(c, { n: 5, gap: 19, w: 14, h: 22, seed: 3 }); c.restore(); }
    if (o.teddy) { c.save(); c.translate(wx + ww * 0.36, wy + wh - 18); PROPS.teddy(c, { size: 44 }); c.restore(); }
    else if (o.jars !== false) { c.save(); c.translate(wx + ww / 2, wy + wh - 18); PROPS.jars(c, { n: 4, gap: 22, w: 16, h: 26, seed: 5 }); c.restore(); }
    if (o.windowSign) { c.save(); c.translate(wx + ww * 0.72, wy + wh - 20); c.rotate(-0.06); PROPS.sign(c, { text: o.windowSign, w: 52, h: 17 }); c.restore(); }
    c.globalAlpha = 0.25; c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(wx + 10, wy); c.lineTo(wx + 34, wy); c.lineTo(wx + 4, wy + wh); c.lineTo(wx - 20, wy + wh); c.fill(); c.restore();
    ink(c, rrP(wx, wy, ww, wh, 0), 0.8); inkLine(c, [[wx + ww / 2, wy], [wx + ww / 2, wy + 50]], { k: 0.6 });
    // door
    cel(c, rrP(x + w - 46, -212, 40, 212, 2), '#24363c', { s: 30 }); cel(c, rrP(x + w - 40, -200, 28, 70, 2), '#ffc870', { s: 10, shade: false, inkK: 0.6, rim: false });
    cel(c, rrP(x - 10, -82, 22, 82, 0), '#1c2e34', { s: 10 });
  });
  glow(S, sx - 25, -160, 120, '#ffb860', 0.35, 0.98);
  // sidewalk + street
  S.layer(1, (c) => { flat(c, -BIG, 0, BIG * 2, 40, '#8a7a7a'); c.fillStyle = 'rgba(0,0,0,0.12)'; for (let i = -40; i < 40; i++) c.fillRect(i * 60, 0, 2, 40); flat(c, -BIG, 40, BIG * 2, 8, '#6a5e5e'); flat(c, -BIG, 48, BIG * 2, 600, '#4a4048'); });
  for (const lx of o.lamps || [sx - 210, sx + 230]) { S.layer(0.99, (c) => { cel(c, rrP(lx - 3, -250, 6, 252, 1), '#1e2226', { s: 6 }); cel(c, polyP([[lx - 11, -250], [lx + 11, -250], [lx + 7, -278], [lx - 7, -278]]), '#ffd890', { s: 12, shade: false, rim: false }); cel(c, polyP([[lx - 13, -278], [lx + 13, -278], [lx, -292]]), '#1e2226', { s: 10 }); }); glow(S, lx, -262, 90, '#ffcf80', 0.5, 0.99); }
  return { shop: { x: sx, window: { x: sx - 85 + 12 + 52, y: -146 } }, floor: 20 };
};
// shop interior: shelves of candy jars behind a counter, a hanging lamp. o: { look, counterX, counterW, bears 0..1, lampX, crowd }
SETS.shop = (S, o = {}) => {
  S.look(o.look || 'lamp');
  const cx = o.counterX ?? 0, R = RNG('shop', o.seed ?? 1);
  S.layer(0.7, (c) => {
    flat(c, -BIG, -600, BIG * 2, 620, '#6a4a3c');
    c.fillStyle = 'rgba(40,20,20,0.18)'; for (let i = -60; i < 60; i++) c.fillRect(i * 24, -600, 10, 620);
    for (let row = 0; row < 4; row++) {
      const y = -110 - row * 58; cel(c, rrP(cx - 320, y, 640, 7, 1), '#5a3420', { s: 7, inkK: 0.7 });
      for (let i = 0; i < 16; i++) {
        const x = cx - 300 + i * 40; c.save(); c.translate(x, y);
        if ((o.bears ?? 0) > 0 && RNG('sb', row, i).f() < (o.bears ?? 0)) PROPS.teddy(c, { size: 34 + (i % 3) * 3, color: ['#9a6a3c', '#a8763e', '#8a5a34', '#b8864a'][(i + row) % 4] }); else PROPS.jar(c, { seed: row * 20 + i, w: 22, h: 34 });
        c.restore();
      }
    }
  });
  if (o.lamp !== false) { const lx = o.lampX ?? cx + 40; S.layer(0.8, (c) => { c.save(); c.translate(lx, -330); PROPS.lamp(c, { kind: 'hang', cord: 300 }); c.restore(); }); glow(S, lx, -320, 260, '#ffc070', 0.45, 0.8); }
  let counter = null;
  if (o.counter !== false) { counter = S.prop('counter', { x: cx, y: o.counterY ?? 30, w: o.counterW ?? 260, depth: 1.002 }); if (o.onCounter) S.layer(1.0025, (c, t) => o.onCounter(c, t, (o.counterY ?? 30) - 98 - 8)); }
  S.layer(0.98, (c) => { flat(c, -BIG, 0, BIG * 2, 600, '#4a3428'); c.fillStyle = 'rgba(0,0,0,0.12)'; for (let i = -40; i < 40; i++) c.fillRect(i * 46, 0, 2, 600); });
  return { counter: { top: (o.counterY ?? 30) - 98 - 8, y: o.counterY ?? 30 } };
};
// night workroom: dark wall, a window, a table with an oil lamp. o: { look, tableX, tableW, top, lampX, window }
SETS.workroom = (S, o = {}) => {
  S.look(o.look || 'lamp');
  const tx = o.tableX ?? 30, top = o.top ?? 76, lx = o.lampX ?? tx + 30;
  S.layer(0.7, (c) => {
    flat(c, -BIG, -600, BIG * 2, 620, '#3a3448');
    c.fillStyle = 'rgba(255,255,255,0.04)'; for (let i = -60; i < 60; i++) c.fillRect(i * 30, -600, 14, 620);
    if (o.window !== false) { const wx = o.windowX ?? tx - 150; cel(c, rrP(wx - 6, -236, 92, 132, 2), '#2a2030', { s: 20 }); c.fillStyle = '#1a2650'; c.fillRect(wx, -230, 80, 120); c.fillStyle = '#f4f0dc'; c.beginPath(); c.arc(wx + 56, -200, 9, 0, 7); c.fill(); inkLine(c, [[wx + 40, -230], [wx + 40, -110]], { k: 0.7 }); inkLine(c, [[wx, -170], [wx + 80, -170]], { k: 0.7 }); }
    for (let i = 0; i < 3; i++) cel(c, rrP(tx + 60 + i * 26, -260 + i * 4, 20, 26, 2), ['#8a5a3a', '#a07040', '#7a4a34'][i], { s: 12, inkK: 0.6 });
    cel(c, rrP(tx + 50, -232, 110, 6, 1), '#4a3020', { s: 6, inkK: 0.6 });
  });
  S.layer(0.98, (c) => { flat(c, -BIG, 0, BIG * 2, 600, '#2a2228'); });
  const table = S.prop('table', { x: tx, y: 0, w: o.tableW ?? 120, h: top, depth: 1.002, cloth: o.cloth, legs: o.legs ?? 'right' });
  const lamp = o.lamp !== false ? S.prop('lamp', { x: lx, y: -top - 6, depth: 1.003 }) : null;
  if (lamp) glow(S, lx, -top - 26, 170, '#ffb860', 0.55, 1.003);
  return { table: { x: tx, top: -top - 6, y: 0 }, lamp };
};
// Mississippi forest: tree lines, a willow, grass, shafts of low sun. o: { look, willowX, willow, trees, shafts }
SETS.forest = (S, o = {}) => {
  S.look(o.look || 'forest');
  const L = core.LOOKS[o.look || 'forest'], R = RNG('forest', o.seed ?? 1);
  sky(S, L.tw.sky);
  const far = Array.from({ length: 32 }, () => ({ dx: R.r(-30, 30), size: 420 + R.r(0, 160) })), near = Array.from({ length: 20 }, (_, i) => ({ x: (i - 10) * 170 + R.r(-40, 40), size: 520 + R.r(0, 120) }));   // once, like the roofs of the street
  S.layer(0.35, (c) => { far.forEach(({ dx, size }, i) => { c.save(); c.translate((i - 16) * 110 + dx, 0); PROPS.tree(c, { size, color: hazeC('#5a7a52', 0.55), bark: hazeC('#4a4a3c', 0.55), seed: i - 16 }); c.restore(); }); c.fillStyle = hazeC('#6a7a4a', 0.5); c.fillRect(-BIG, -20, BIG * 2, 600); });
  S.layer(0.65, (c) => { near.forEach(({ x, size }, i) => { if (o.willowX != null && Math.abs(x - o.willowX) < 160) return; c.save(); c.translate(x, 0); PROPS.tree(c, { size, color: hazeC('#3f6430', 0.25), bark: hazeC('#3a2e24', 0.25), seed: 30 + i }); c.restore(); }); c.fillStyle = hazeC('#5a6e36', 0.2); c.fillRect(-BIG, -10, BIG * 2, 600); });
  if (o.shafts !== false) S.layer(0.7, (c, t) => { c.save(); c.globalCompositeOperation = 'screen'; for (let i = 0; i < 5; i++) { const x = -400 + i * 230 + Math.sin(t * 0.3 + i) * 6; const g = c.createLinearGradient(x, -600, x - 240, 0); g.addColorStop(0, 'rgba(255,226,150,0.22)'); g.addColorStop(1, 'rgba(255,226,150,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x, -700); c.lineTo(x + 70, -700); c.lineTo(x - 180, 0); c.lineTo(x - 290, 0); c.fill(); } c.restore(); }, { post: true });
  let willow = null; if (o.willowX != null) willow = S.prop('willow', { x: o.willowX, y: o.willowY ?? -6, size: o.willowSize ?? 420, depth: 0.96 });
  S.layer(0.99, (c) => { flat(c, -BIG, -6, BIG * 2, 600, '#6a7a3a'); const RR = RNG('grass', 1); for (let i = 0; i < 260; i++) { const x = RR.r(-1600, 1600), y = RR.r(-2, 120), h = RR.r(8, 18); c.fillStyle = RR.f() < 0.5 ? '#4a5e2a' : '#8a9a48'; c.beginPath(); c.moveTo(x - 2, y); c.lineTo(x + RR.r(-3, 3), y - h); c.lineTo(x + 2, y); c.fill(); } });
  return { willow, ground: 0 };
};
// campfire clearing at dusk: dark trees around, a fire with a warm pool. o: { look, fireX }
SETS.camp = (S, o = {}) => {
  S.look(o.look || 'dusk');
  const fx = o.fireX ?? 0, R = RNG('camp', 1);
  sky(S, ['#1e2448', '#5a3e6a', '#c8685a', '#f0a060']);
  const trees = Array.from({ length: 28 }, () => ({ dx: R.r(-30, 30), size: 460 + R.r(0, 140) }));   // once, like the roofs of the street
  S.layer(0.5, (c) => { trees.forEach(({ dx, size }, i) => { c.save(); c.translate((i - 14) * 120 + dx, 0); PROPS.tree(c, { size, color: '#2a2e3a', bark: '#1e1e26', seed: i + 66 }); c.restore(); }); c.fillStyle = '#2a2a30'; c.fillRect(-BIG, -10, BIG * 2, 600); });
  S.layer(0.99, (c) => { flat(c, -BIG, -4, BIG * 2, 600, '#4a4232'); });
  const fire = S.prop('campfire', { x: fx, y: 30, size: 64, depth: 1.003 });
  S.prop('crate', { x: fx - 120, y: 26, w: 60, h: 34, depth: 0.995, color: '#5a4030' });
  glow(S, fx, 0, 280, '#ff9a40', 0.55, 1.003);
  return { fire };
};
// newspaper office: windows, pinned sheets, a drawing desk with a lamp and paper. o: { look, deskX }
SETS.office = (S, o = {}) => {
  S.look(o.look || 'lamp');
  const dx = o.deskX ?? 40;
  S.layer(0.7, (c) => {
    flat(c, -BIG, -600, BIG * 2, 620, '#4a5a58');
    flat(c, -BIG, -100, BIG * 2, 120, '#3a3030');
    for (let i = 0; i < 2; i++) { const wx = dx - 260 + i * 330; cel(c, rrP(wx, -300, 120, 170, 2), '#2a3038', { s: 20 }); c.fillStyle = '#e8b070'; c.fillRect(wx + 8, -292, 104, 154); inkLine(c, [[wx + 60, -292], [wx + 60, -138]], { k: 0.7 }); inkLine(c, [[wx + 8, -215], [wx + 112, -215]], { k: 0.7 }); }
    const RR = RNG('pins', 1); for (let i = 0; i < 6; i++) { c.save(); c.translate(dx - 120 + i * 40 + RR.r(-6, 6), -150 - RR.r(0, 40)); c.rotate(RR.r(-0.08, 0.08)); PROPS.paper(c, { w: 26, h: 32, n: 6 }); c.restore(); }
  });
  S.layer(0.98, (c) => { flat(c, -BIG, 0, BIG * 2, 600, '#3a2e2a'); });
  const desk = S.prop('desk', { x: dx, y: 0, w: 120, h: 92, depth: 1.002 });
  S.prop('paperstack', { x: dx + 40, y: -96, w: 26, n: 5, depth: 1.003 });
  const lx = o.lampX ?? dx - 46, lamp = S.prop('lamp', { x: lx, y: -96, depth: 1.003 });
  glow(S, lx, -116, 170, '#ffb860', 0.55, 1.003);
  return { desk: { x: dx, top: -100, slope: -0.18 } };
};
// a kid's bedroom at night: wall, window with the moon, the bed. o: { bedX }
SETS.bedroom = (S, o = {}) => {
  S.look(o.look || 'night');
  const bx = o.bedX ?? 0;
  S.layer(0.7, (c) => {
    flat(c, -BIG, -600, BIG * 2, 620, '#2a3a6a');
    c.fillStyle = 'rgba(255,255,255,0.05)'; for (let i = -40; i < 40; i++) { c.beginPath(); c.arc(i * 50, -300 + (i % 2) * 40, 3, 0, 7); c.fill(); }
    const wx = bx + (o.windowDX ?? 30), wy = -300; cel(c, rrP(wx - 8, wy - 8, 156, 176, 3), '#e8e0d0', { s: 20, inkK: 0.8 });
    c.fillStyle = '#0e1838'; c.fillRect(wx, wy, 140, 160); c.save(); c.beginPath(); c.rect(wx, wy, 140, 160); c.clip(); c.translate(wx + 96, wy + 52); PROPS.moon(c, { r: 22 }); c.restore();
    c.fillStyle = '#f4f0dc'; for (const [x, y] of [[20, 30], [50, 110], [120, 130], [30, 80], [80, 20]]) { c.beginPath(); c.arc(wx + x, wy + y, 1.6, 0, 7); c.fill(); }
    inkLine(c, [[wx + 70, wy], [wx + 70, wy + 160]], { k: 0.8, color: '#e8e0d0' }); inkLine(c, [[wx, wy + 80], [wx + 140, wy + 80]], { k: 0.8, color: '#e8e0d0' });
    cel(c, spline([[wx - 30, wy - 20], [wx + 10, wy - 20], [wx - 4, wy + 120], [wx - 24, wy + 200]], true, 0.5), '#6a4a8a', { s: 30 });
    cel(c, spline([[wx + 130, wy - 20], [wx + 170, wy - 20], [wx + 166, wy + 200], [wx + 148, wy + 120]], true, 0.5), '#6a4a8a', { s: 30 });
  });
  S.layer(0.75, (c) => { c.save(); c.globalCompositeOperation = 'screen'; const wx = bx + (o.windowDX ?? 30); const g = c.createLinearGradient(wx, -300, wx - 150, 40); g.addColorStop(0, 'rgba(160,190,255,0.32)'); g.addColorStop(1, 'rgba(160,190,255,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(wx, -300); c.lineTo(wx + 140, -300); c.lineTo(wx - 40, 40); c.lineTo(wx - 260, 40); c.fill(); c.restore(); }, { post: true });
  S.layer(0.98, (c) => { flat(c, -BIG, 0, BIG * 2, 600, '#3a3048'); });
  const bed = S.prop('bed', { x: bx, y: 10, w: 190, h: 52, depth: 0.995 });
  return { bed: { x: bx, top: 10 - 52 - 8, pillowX: bx - 95 + 26 } };
};
// a stately office: panelled walls, tall curtained window, a big desk. o: { look, deskX }
SETS.stately = (S, o = {}) => {
  S.look(o.look || 'lamp');
  const dx = o.deskX ?? 0;
  S.layer(0.7, (c) => {
    flat(c, -BIG, -700, BIG * 2, 720, '#5a3a2e');
    for (let i = -10; i < 10; i++) cel(c, rrP(dx + i * 90 + 10, -120, 70, 100, 3), '#4a2e24', { s: 40, inkK: 0.5, rim: false });
    const wx = dx - 70; cel(c, rrP(wx, -420, 140, 280, 4), '#3a4a6a', { s: 40 }); c.fillStyle = '#d8b880'; c.fillRect(wx + 8, -412, 124, 264);
    cel(c, spline([[wx - 50, -440], [wx + 30, -440], [wx + 14, -260], [wx + 24, -100], [wx - 50, -100]], true, 0.5), '#7a1e2a', { s: 50 });
    cel(c, spline([[wx + 110, -440], [wx + 190, -440], [wx + 190, -100], [wx + 116, -100], [wx + 126, -260]], true, 0.5), '#7a1e2a', { s: 50 });
  });
  S.layer(0.98, (c) => { flat(c, -BIG, 0, BIG * 2, 600, '#3a2420'); });
  S.prop('table', { x: dx, y: 0, w: 170, h: 80, depth: 1.002, color: '#4a2a1c' });
  return { desk: { x: dx, top: -86 } };
};
