// A starter twist-toon piece: three shots, one per voice line. Replace the script, run voice, then build your scenes.
// Each scenes.<line id> builds a fresh set for that line; split(line, word, n, key) cuts inside a line. S.at('word') gives
// the local time of a spoken word. Units are cm, y points down, the floor line is y = 0 (a standing person's feet).
// See SKILL.md for the full API and examples/teddy-bear/story.js for a full 23-shot story.
const { scenes, split, core } = TWIST;

const OWNER = { seed: 'owner', head: 'square', nose: 'long', hair: 'parted', hairColor: 'black', beard: 'handlebar', outfit: 'apron' };

scenes.place = (S) => { // establishing shot: the street at dusk, the place card at the top
  S.set('street', { look: 'dusk', shopX: 0, sign: 'BAKERY' });
  S.title('SOMEWHERE, 1900');
  S.cam.move({ from: { x: 0, y: -200, h: S.wide ? 470 : 560 }, to: { x: 0, y: -190, h: S.wide ? 430 : 500 } });
};

scenes.idea = (S) => { // a person who acts: behind the counter, the expression changes on a word
  const A = S.set('shop', { counterX: 0 });
  const m = S.char({ ...OWNER, x: 0, y: 0, pose: 'table', poseOpts: { top: A.counter.top + 4 }, armsDepth: 1.004, expr: 'neutral' });
  m.expr('surprised', 'idea').pose('point', 'idea', 0.3);
  S.sfx('whoosh', 'idea', { gain: 0.4 });
  S.cam.frame(m, { shot: 'ms', move: 'in', amt: 0.1 });
};

scenes.today = (S) => { // the twist: the same thing today, with a punch-in on the reveal word
  S.set('bedroom', { bedX: 0 });
  S.prop('teddy', { x: -40, y: -50, size: 34, depth: 1.003 });
  S.subject([-60, -90, -20, -50], { name: 'teddy' });
  S.title('TODAY');
  S.sfx('reveal', 0.02);
  S.cam.push({ x: -40, y: -60, from: S.wide ? 160 : 220, to: S.wide ? 120 : 160 }).punch('every', 0.08);
};