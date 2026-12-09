// The teddy bear: 1902, a Brooklyn candy shop, a President who won't shoot a tied bear, and the toy that took his name.
// 23 shots, a new picture every 2-3 s. 'you' = Morris Michtom, the shop owner.
const { scenes, split, core } = TWIST;

// cuts inside lines (line id, word, nth occurrence, new shot key)
split('hook', 'You', 1, 'shop');
split('hook', 'At', 1, 'nightwork');
split('hunt', 'bear', 1, 'huntcu');
split('tied', 'black', 1, 'bearcu');
split('refuse', 'He', 2, 'sporting');
split('leaves', 'The', 2, 'gone');
split('see', 'Your', 1, 'sews');
split('window', 'sign:', 1, 'sign');
split('sell', 'you', 1, 'crowd');

// the cast (same seed = same person in every shot)
const MORRIS = { seed: 'morris', name: 'Morris', head: 'square', nose: 'long', skin: 'light', hair: 'parted', hairColor: 'black', beard: 'handlebar', outfit: 'apron', height: 174 };
const ROSE = { seed: 'rose', name: 'Rose', fem: true, head: 'round', nose: 'button', skin: 'light', hair: 'bun', hairColor: 'auburn', outfit: 'dress', colors: { dress: '#2e5d6b' } };
const PRES = { seed: 'pres', name: 'President', head: 'square', nose: 'button', skin: 'fair', hair: 'short', hairColor: 'brown', beard: 'walrus', glasses: 'round', hat: 'hunting', outfit: 'hunting', build: 'broad', height: 178 };
const GUIDE1 = { seed: 'guide1', name: 'guide', head: 'long', nose: 'hooked', skin: 'deep', hair: 'short', hairColor: 'black', beard: 'full', beardColor: 'gray', hat: 'hunting', hatColor: '#5a4a3a', outfit: 'guide', build: 'average', height: 182 };
const GUIDE2 = { seed: 'guide2', name: 'guide 2', head: 'narrow', nose: 'long', skin: 'tan', hair: 'short', hairColor: 'dark', beard: 'stubble', hat: 'cap', outfit: 'guide', colors: { coat: '#7a5a3a' }, height: 176 };
const ARTIST = { seed: 'artist', name: 'cartoonist', head: 'narrow', nose: 'hooked', skin: 'light', hair: 'swept', hairColor: 'gray', beard: 'handlebar', beardColor: 'gray', outfit: 'vest', colors: { vest: '#4a4a5a' }, height: 176 };
const KID = { seed: 'kid', name: 'kid', kid: true, head: 'round', nose: 'button', skin: 'light', hair: 'messy', hairColor: 'dark', outfit: 'pyjamas' };

// 1. BROOKLYN, 1902: the candy shop at dusk
scenes.hook = (S) => {
  S.set('street', { look: 'dusk', shopX: 0 });
  S.char({ seed: 'walker1', kind: 'crowd', x: -150, y: 26, scale: 0.92, hat: 'bowler', outfit: 'suit', head: 'long', nose: 'long', beard: 'walrus', turn: 0.5, depth: 1.01 }).walk(-110, 0, S.dur);
  S.char({ seed: 'walker2', kind: 'crowd', fem: true, x: 140, y: 30, scale: 0.9, hat: 'bonnet', outfit: 'dress', colors: { dress: '#7a3a4a' }, face: -1, turn: 0.5, depth: 1.01 }).walk(105, 0, S.dur);
  S.title('BROOKLYN, 1902');
  S.cam.move({ from: { x: 0, y: -200, h: S.wide ? 470 : 560 }, to: { x: 0, y: -190, h: S.wide ? 430 : 500 } });
};
// Morris behind the counter, jars all around
scenes.shop = (S) => {
  const A = S.set('shop', { counterX: 10, counterW: 300 });
  S.prop('jars', { x: 70, y: A.counter.top + 2, n: 3, gap: 18, depth: 1.003, seed: 7 });
  S.prop('jars', { x: -70, y: A.counter.top + 2, n: 2, gap: 18, depth: 1.003, seed: 9 });
  const m = S.char({ ...MORRIS, x: 0, y: 0, expr: 'smile', pose: 'table', poseOpts: { top: A.counter.top + 4 }, armsDepth: 1.004, turn: 0.3 });
  S.cam.frame(m, { shot: 'ms', move: 'in', amt: 0.1 });
};
// at night: stuffing a cloth toy under the lamp
scenes.nightwork = (S) => {
  const A = S.set('workroom', { tableX: 60, top: 74, lampX: 92 });
  S.prop('cloth', { x: 38, y: A.table.top + 1, w: 30, h: 14, depth: 1.003 });
  S.prop('stuffing', { x: 62, y: A.table.top + 1, n: 5, depth: 1.003 });
  const m = S.char({ ...MORRIS, x: -12, y: 0, stance: 'sit', seat: 46, pose: 'work', poseOpts: { top: A.table.top, dx: 46, dxB: 40 }, expr: 'determined', turn: 0.55, armsDepth: 1.004 });
  m.hold('stuffing', { hand: 'R', n: 2, seed: 4, anchor: [0, -3], name: 'stuffing' });
  S.cam.frame(m, { shot: 'ms', move: 'in', amt: 0.08 });
};
// 2. MISSISSIPPI, 1902: the President, his guides and the hounds
scenes.hunt = (S) => {
  S.set('forest', { look: 'forest' });
  const p = S.char({ ...PRES, x: 0, y: 4, expr: 'determined', pose: 'hips', turn: 0.4 });
  S.prop('rifle', { x: 14, y: -128, rot: -28, depth: 0.999, strap: false });
  const g1 = S.char({ ...GUIDE1, x: -78, y: 0, pose: 'stand', turn: 0.45 });
  const g2 = S.char({ ...GUIDE2, x: 80, y: 2, pose: 'stand', face: -1, turn: 0.4 });
  S.prop('hound', { x: -36, y: 30, size: 56, depth: 1.01 }); S.prop('hound', { x: 52, y: 34, size: 52, depth: 1.012, flip: true, color: '#d8b890' });
  S.title('MISSISSIPPI, 1902');
  S.cam.frame([p, g1, g2], { shot: 'fs', fill: 0.5, move: 'in', amt: 0.08 });
};
scenes.huntcu = (S) => {
  S.set('forest', { look: 'forest' });
  const p = S.char({ ...PRES, x: 0, y: 0, expr: 'determined', pose: 'stand', turn: 0.55 });
  S.prop('rifle', { x: 16, y: -124, rot: -28, depth: 0.999, strap: false });
  p.pose('point', 0.5, 0.4).expr('neutral', 0.9);
  S.cam.frame(p, { shot: 'mcu', move: 'in', amt: 0.1 });
};
// days of nothing: waiting by the campfire
scenes.days = (S) => {
  S.set('camp', { fireX: 70 });
  S.prop('crate', { x: -30, y: 26, w: 56, h: 46, depth: 0.999, color: '#5a4030' });
  const p = S.char({ ...PRES, x: -30, y: 26, stance: 'sit', seat: 46, pose: 'think', expr: 'worried', turn: 0.45 });
  S.sfx('fire', 0, { dur: S.dur, gain: 0.6 });
  S.cam.frame([p, [40, -60, 100, 30]], { shot: 'ms', move: 'in', amt: 0.08 });
};
// his guides tie an old black bear to a willow
scenes.tied = (S) => {
  const A = S.set('forest', { look: 'forest', willowX: 95, willowSize: 400 });
  const bear = S.prop('blackbear', { x: -40, y: 6, size: 92, ropeTo: [125, -80], depth: 1.0 });
  const g1 = S.char({ ...GUIDE1, x: -150, y: 10, pose: 'point', face: 1, turn: 0.5, expr: 'neutral' });
  const g2 = S.char({ ...GUIDE2, x: 160, y: 14, pose: 'hips', face: -1, turn: 0.45 });
  S.cam.frame([g1, g2, bear], { shot: 'fs', fill: 0.56, move: 'in', amt: 0.06 });
};
scenes.bearcu = (S) => {
  S.set('forest', { look: 'forest', willowX: 95, willowSize: 400, shafts: true });
  const bear = S.prop('blackbear', { x: -40, y: 6, size: 92, ropeTo: [125, -80], droop: 10 });
  S.subject([-5, -90, 50, -30], { name: 'bear head' });
  S.cam.push({ x: 18, y: -66, from: S.wide ? 120 : 150, to: S.wide ? 100 : 125 });
};
// he refuses: a raised hand, a shake of the head
scenes.refuse = (S) => {
  S.set('forest', { look: 'forest' });
  const p = S.char({ ...PRES, x: 0, y: 0, expr: 'determined', pose: 'stop', turn: 0.3 });
  p.shake(0.15, 1.35, 1);
  S.cam.frame(p, { shot: 'cu', move: 'in', amt: 0.08, fill: 0.24 });
};
scenes.sporting = (S) => {
  S.set('forest', { look: 'forest', willowX: -260 });
  const p = S.char({ ...PRES, x: 0, y: 0, expr: 'angry', pose: 'hold', poseOpts: { dx: 34, y: -88 }, turn: 0.45 });
  p.hold('rifle', { hand: 'R', angle: 158, strap: false, l: 104, name: 'rifle (lowered)', crop: true });
  p.expr('determined', 0.6);
  S.char({ ...GUIDE2, kind: 'crowd', x: 120, y: -4, scale: 0.98, face: -1, pose: 'stand', expr: 'surprised', blur: 3, depth: 0.985 });
  S.cam.frame(p, { shot: 'ms', move: 'in', amt: 0.08 });
};
// the cartoonist inks the moment
scenes.cartoon = (S) => {
  const A = S.set('office', { deskX: 40, lampX: 100 });
  const pg = S.prop('cartoonpage', { x: 44, y: -104, w: 40, h: 30, rot: -10, depth: 1.003, ink: 0 });
  S.every((t) => { pg.ink = core.span(t, 0.3, S.dur * 0.95, 'inOut'); });
  const a = S.char({ ...ARTIST, x: -20, y: 0, stance: 'sit', seat: 50, pose: 'write', poseOpts: { top: -104, dx: 56 }, expr: 'determined', turn: 0.55, armsDepth: 1.004 });
  a.hold('pen', { hand: 'R', anchor: [0, 0], angle: 25, name: 'pen' });
  S.title('WASHINGTON, 1902');
  S.sfx('pen', 0.5, { dur: S.dur - 0.8, gain: 0.7 });
  S.cam.frame(a, { shot: 'ms', move: 'in', amt: 0.1 });
};
// the drawing: a man turning away from a small bear
scenes.leaves = (S) => {
  S.set('office', { deskX: 40 });
  const pg = S.prop('cartoonpage', { x: 44, y: -104, w: 40, h: 30, rot: -10, depth: 1.003, ink: 1 });
  S.prop('pen', { x: 70, y: -112, rot: 30, depth: 1.004 });
  S.subject([22, -136, 68, -100], { name: 'cartoon page' });
  S.sfx('paper', 0.1, { gain: 0.4 });
  S.cam.push({ x: 45, y: -104, from: S.wide ? 58 : 96, to: S.wide ? 50 : 84, rot: -2, rotTo: 0 });
};
// what the drawing left out: the empty willow, a loose rope
scenes.gone = (S) => {
  S.set('forest', { look: 'gloom', willowX: 20, willowSize: 400, shafts: false });
  S.prop('ropecoil', { x: -10, y: 8, tail: 38, depth: 1.002 });
  S.subject([-40, -60, 60, 10], { name: 'willow and rope', crop: true });
  S.cam.push({ x: 10, y: -110, from: S.wide ? 300 : 360, to: S.wide ? 260 : 310 });
};
// 3. back in Brooklyn: the cartoon in the paper
scenes.see = (S) => {
  const A = S.set('shop', { counterX: 10, counterW: 300 });
  const m = S.char({ ...MORRIS, x: 0, y: 0, expr: 'surprised', pose: 'read', poseOpts: { y: -128 }, turn: 0.25 });
  m.hold('newspaper', { hand: 'both', w: 54, h: 36, anchors: [[-27, 2], [27, 2]], anchor: [0, -18], name: 'newspaper' });
  S.sfx('paper', 0.05, { gain: 0.6 });
  S.cam.frame(m, { shot: 'ms', move: 'in', amt: 0.1 });
};
// Rose sews a little bear with button eyes
scenes.sews = (S) => {
  const A = S.set('workroom', { tableX: 60, top: 68, lampX: 100, window: false });
  S.prop('teddy', { x: 34, y: A.table.top + 1, size: 26, depth: 1.003 });
  const r = S.char({ ...ROSE, x: -12, y: 0, stance: 'sit', seat: 46, pose: 'work', poseOpts: { top: A.table.top - 8, dx: 36, dxB: 30 }, expr: 'smile', turn: 0.5, armsDepth: 1.004 });
  r.hold('needle', { hand: 'R', l: 7, tx: -7, ty: -3, anchor: [0, -2], name: 'needle' });
  S.sfx('sew', 0.2, { dur: S.dur - 0.4, gain: 0.8 });
  S.cam.frame(r, { shot: 'mcu', move: 'in', amt: 0.08 });
};
// into the window it goes
scenes.window = (S) => {
  S.set('shop', { counterX: 10, counterW: 300 });
  const m = S.char({ ...MORRIS, x: 0, y: 0, expr: 'smile', pose: 'holdBoth', poseOpts: { y: -112, x: 34 }, turn: 0.35 });
  m.hold('teddy', { hand: 'both', size: 34, anchors: [[-12, 2], [12, 2]], anchor: [0, -15], name: 'teddy' });
  S.cam.frame(m, { shot: 'mcu', move: 'in', amt: 0.1 });
};
scenes.sign = (S) => {
  S.set('street', { look: 'dusk', shopX: 0, teddy: true, windowSign: "TEDDY'S BEAR", lamps: [-200, 210] });
  S.char({ seed: 'look1', kind: 'crowd', x: -92, y: 30, hat: 'bowler', outfit: 'suit', head: 'long', nose: 'hooked', beard: 'handlebar', turn: 0.75, expr: 'surprised', pose: 'point', depth: 1.01 });
  S.char({ seed: 'look2', kind: 'crowd', kid: true, x: 30, y: 36, hair: 'messy', outfit: 'shirt', colors: { shirt: '#c85a3a', pants: '#3a3a5a' }, face: -1, turn: 0.6, expr: 'smile', pose: 'point', depth: 1.012 });
  S.subject([-62, -210, 42, -80], { name: 'shop window' });
  S.cam.push({ x: -12, y: -150, from: S.wide ? 260 : 330, to: S.wide ? 220 : 280 });
};
// a letter to the President
scenes.letter = (S) => {
  const A = S.set('workroom', { tableX: 60, top: 74, lampX: 108 });
  S.prop('envelope', { x: 80, y: A.table.top + 1, depth: 1.003 });
  S.prop('letter', { x: 44, y: A.table.top + 1, rot: -78, w: 18, h: 24, depth: 1.003, written: 0.7 });
  const m = S.char({ ...MORRIS, x: -14, y: 0, stance: 'sit', seat: 46, pose: 'write', poseOpts: { top: A.table.top, dx: 52 }, expr: 'determined', turn: 0.55, armsDepth: 1.004 });
  m.hold('pen', { hand: 'R', anchor: [0, 0], angle: 25, name: 'pen' });
  S.sfx('pen', 0.3, { dur: 2, gain: 0.7 });
  S.cam.frame(m, { shot: 'ms', move: 'in', amt: 0.08 });
};
// the answer: yes
scenes.yes = (S) => {
  S.set('shop', { counterX: 10, counterW: 300, counter: false });
  const m = S.char({ ...MORRIS, x: -26, y: 0, expr: 'smile', pose: 'holdup', poseOpts: { dx: 40, y: -126 }, turn: 0.4 });
  m.hold('letter', { hand: 'R', w: 18, h: 24, anchor: [-8, -4], name: 'letter' });
  const r = S.char({ ...ROSE, x: 40, y: 0, expr: 'smile', pose: 'hips', face: -1, turn: 0.45 });
  S.sfx('paper', 0.1, { gain: 0.5 });
  S.cam.frame([m, r], { shot: 'ms', move: 'in', amt: 0.08 });
};
// 4. the bears sell out
scenes.sell = (S) => {
  const A = S.set('shop', { counterX: 0, counterW: 320, bears: 0.85, counterY: 40 });
  for (const [x, n] of [[-110, 0], [-60, 1], [-10, 2], [44, 3], [98, 4]]) S.prop('bearbox', { x, y: A.counter.top + 2, depth: 1.003, w: 40, h: 20, bearSize: 30, color: ['#9a6a3c', '#a8763e', '#8a5a34', '#b8864a', '#9a6a3c'][n] });
  S.subject([-130, -200, 120, -90], { name: 'bear boxes' });
  S.cam.move({ from: { x: -30, y: -150, h: S.wide ? 230 : 320 }, to: { x: 20, y: -140, h: S.wide ? 210 : 290 } });
};
scenes.crowd = (S) => {
  const A = S.set('shop', { counterX: 10, counterW: 300 });
  const m = S.char({ ...MORRIS, x: 10, y: 0, expr: 'smile', pose: 'holdBoth', poseOpts: { y: -116, x: 26 }, turn: 0.3, depth: 1 });
  m.hold('teddy', { hand: 'both', size: 30, anchors: [[-11, 2], [11, 2]], anchor: [0, -13], name: 'teddy' });
  S.char({ seed: 'cust1', kind: 'crowd', fem: true, x: -78, y: 60, scale: 1.02, hat: 'bonnet', outfit: 'dress', colors: { dress: '#6a3a5a' }, turn: 0.85, pose: 'reach', depth: 1.01 });
  S.char({ seed: 'cust2', kind: 'crowd', x: 104, y: 66, hat: 'bowler', outfit: 'suit', head: 'round', nose: 'button', beard: 'full', face: -1, turn: 0.8, pose: 'wave', depth: 1.012 });
  S.sfx('crowd', 0, { dur: S.dur, gain: 0.7 });
  S.cam.frame(m, { shot: 'ms', move: 'in', amt: 0.08 });
};
// 5. the pair: to him, a bear he wouldn't shoot (callback)
scenes.pair = (S) => {
  S.set('forest', { look: 'dusk', willowX: 120, willowSize: 400 });
  const bear = S.prop('blackbear', { x: 40, y: 8, size: 84, ropeTo: [80, -70], depth: 0.995, blur: 1.5 });
  const p = S.char({ ...PRES, x: -60, y: 16, expr: 'determined', pose: 'stop', turn: 0.45 });
  p.turn(-0.45, 0.9, 0.5).pose('stand', 1.0, 0.5).expr('sad', 1.2);
  S.sfx('riser', 0.5, { dur: S.dur - 0.45, gain: 0.8 });
  S.cam.frame([p], { shot: 'ms', move: 'in', amt: 0.06, dx: 0.06 });
};
// 6. the twist: to the world, it's the teddy bear
scenes.today = (S) => {
  const A = S.set('bedroom', { bedX: 0, windowDX: -40 });
  const k = S.char({ ...KID, x: 4, y: -44, stance: 'lie', lieAngle: 80, expr: 'sleeping', pose: 'hug', armsDepth: 1.003, turn: 0 });
  k.hold('teddy', { hand: 'R', size: 30, anchor: [0, -14], angle: 80, name: 'teddy' });
  S.prop('blanket', { x: 28, y: -38, w: 150, h: 30, depth: 1.001 });
  S.title('TODAY');
  S.sfx('reveal', 0.02, { gain: 0.9 });
  S.subject([-100, -100, 60, -20], { name: 'kid and teddy' });
  S.cam.move({ from: { x: S.wide ? 0 : -40, y: S.wide ? -118 : -150, h: S.wide ? 330 : 420 }, to: { x: S.wide ? -30 : -52, y: S.wide ? -84 : -96, h: S.wide ? 200 : 250 }, ease: 'inOut' });
  S.cam.punch('teddy', 0.08);
};
