---
name: "twist-toon"
description: "Make a narrated true-story Short in a bold graphic cartoon look: punchy present-tense storytelling with a twist ending that ties the story to something famous today. Strong-silhouette cartoon people (square or long jaws, big noses, heavy brows, moustaches, hats, cel shading with a warm rim light and thick ink lines), flat painted sets (city street and shop front, shop interior, night workroom, forest with a willow, campfire, newspaper office, kid's bedroom, stately office), a new picture every 2-3 s, dramatic warm/cool grades with a halftone in the shadows, 2-3 word yellow captions with a black outline, a 'PLACE, YEAR' card, a synthesized tension score with drum hits, a riser and a reveal hit. Free and local: Canvas 2D in headless Chromium, Phonon or Kokoro voice, whisper.cpp word timing, ffmpeg. 9:16 and 16:9 from the same piece. Use when the user asks for a twist-ending history Short, an 'it's 1902, you sell candy...' second-person true story, an illustrated or cartoon history Short, or this bold cartoon style. Pairs with the story-copy skill for writing and fact-checking the script."
argument-hint: "[story or topic] [9:16 | 16:9]"
---

# twist-toon

You make 40-60 s true-story Shorts told in the present tense ("It's 1902. You sell candy in Brooklyn.") that end on a
twist: the last line ties the story to something everyone knows today. Every frame is a bold flat cartoon drawn in code:
characters with strong graphic silhouettes, two-tone cel shading with a hard edge and a cooler shadow, a warm rim light,
thick dark ink outlines, a dramatic light grade per scene, a fine printed grain and a subtle halftone in the shadows.
The voice is the clock: each spoken line is a shot, and you cut again inside a line on a word so a new picture lands
every 2-3 s. Mostly close-ups and medium shots of people, hands and objects; a few wide establishing shots.

Everything runs through `bin/twist-toon.mjs` in this skill folder: `TT="node <this skill dir>/bin/twist-toon.mjs"`.
Pieces live in the user's project, e.g. `<project>/pieces/<name>/`. `examples/teddy-bear` is a full 23-shot piece: read
its `story.js` before writing a new one.

## 0. Setup check
`$TT doctor` checks Node, ffmpeg, Playwright + Chromium, whisper-cli + model and the narrator, and prints the fix for
anything missing. No Phonon yet? `$TT voice --setup` installs it once (free, Python 3.9 or newer). The older Kokoro voices are
optional: set `KOKORO_PY` to a Python that has `kokoro-onnx` and `soundfile` if `python` on PATH doesn't (PowerShell:
`$env:KOKORO_PY = 'C:/path/to/python.exe'`). Kokoro model files are looked up in `~/.cache/kokoro` (a second local cache
folder is also checked); `KOKORO_DIR` overrides.

## 1. Script (facts first)
Write and fact-check the script with the story-copy skill when it is installed. The shape that works:
- 12-15 short lines for a 40-55 s Short (about 2.8-3 words a second), one idea per line, present tense.
- Line 1: the year and the person, in the second person ("It's 1902. You sell candy in Brooklyn.").
- The middle: the event, told only with actions the record supports. When sources disagree, use the safer claim or cut
  it. Never invent quotes or feelings.
- The last two lines are the pair: "To X, it was ... / To the world, it's the teddy bear." The reveal is the last word.
- Keep the sources next to the piece (`sources.md`) and in the video description.
- Digits in `text` (captions), the spoken form in `say` when the narrator would misread them:
  `{ "id": "hook", "text": "It's 1902. ...", "say": "It's nineteen oh two. ..." }`.
- `voice/script.json`: `{ "lead": 0.3, "tail": 1.1, "lines": [{ "id": "hook", "text": "...", "after": 0.3 }] }`. A line id
  can't be `voice`.

## 2. Voice + timing
`$TT new <project>/pieces/<name>` copies the starter (`--from teddy-bear` copies the example). Edit the script, then
`$TT voice <piece> [--voice Miles] [--speed 1.15] [--only id1,id2]`: one take per line, joined, then every word
timed with whisper.cpp. Read the `align: N/M words heard` line (aim for 90%+); re-voice or reword misheard lines.
- **The narrator** is Phonon, a small voice model that runs on the CPU and reads English only. The default here is `Miles` at speed 1.15: he drops low and comes back up, which suits a twist. Others: `Preston` (low, steady, clear: facts, numbers, news, documentary), `Juniper` (a warm woman's voice: gentle and personal stories), `Sterling` (a showman: old newsreels, ads), `Micah` (bright and quick: light, funny videos). Pick one with `--voice`, or put `"voice": "Juniper"` at the top of script.json; a line can have its own `"voice"` and `"speed"`. Phonon reads a year the way people say it (1849 is "eighteen forty-nine"); for a count, write 1,849 with the comma.
- **One line again:** `--only id1` keeps the voice of the lines around it, and `--seed 2` gives another reading. Put `"seed": 2` on that line in script.json to keep that reading when the whole script is read again.
- **Kokoro** still reads when a script or `--voice` names a Kokoro voice (`am_michael`, `af_heart`, `bm_george` ...), with `--engine kokoro`, when a line isn't in English (Kokoro then reads it with English sounds), and when Phonon isn't installed.

## 3. Scenes (`story.js`)
```js
const { scenes, split, core } = TWIST;               // TALE is an alias
split('hook', 'At', 1, 'nightwork');                 // cut inside line 'hook' on its 1st "At" -> new shot 'nightwork'
scenes.hook = (S) => {                               // one function per line id / split key
  S.set('street', { look: 'dusk', shopX: 0, sign: 'CANDY' });
  S.title('BROOKLYN, 1902');
  S.cam.move({ from: { x: 0, y: -200, h: S.wide ? 470 : 560 }, to: { x: 0, y: -190, h: S.wide ? 430 : 500 } });
};
scenes.nightwork = (S) => {
  const A = S.set('workroom', { tableX: 60, top: 74 });
  const m = S.char({ seed: 'morris', head: 'square', nose: 'long', beard: 'handlebar', outfit: 'apron', x: -12,
    stance: 'sit', pose: 'work', poseOpts: { top: A.table.top, dx: 46 }, expr: 'determined', armsDepth: 1.004 });
  m.hold('stuffing', { hand: 'R', anchor: [0, -3] });
  S.sfx('sew', 0.2, { dur: 1.5 });
  S.cam.frame(m, { shot: 'ms', move: 'in', amt: 0.08 });
};
```
World units are cm, y points down, the floor line is y = 0 (a standing person's feet), an adult is about 175 tall. Times
(`at`, `t0`, `t1`) are seconds from the start of the shot or a spoken word (`'night'`); `S.dur` is the shot length.

Every shot needs: a look (`S.look` or a set's `look`), a set, something that acts (a person whose pose, expression or
head changes, or a prop that changes), a moving camera, and on prop close-ups `S.subject(box)`. Plan about 20-24 shots
for 45 s: an establishing wide with a title card per new place, then close and medium shots, a quick punch-in on the
reveal.

### Looks (light grades)
`S.look(name, over)`: `dusk` (orange-pink sky, cool blue-violet shadows), `night` (deep blue, warm lamp pools), `lamp`
(amber interior), `day` (bright), `forest` (green-gold, low sun shafts), `gloom` (desaturated cool, for the dark beat).
Each look sets the key light direction and colour (the cel shadow falls away from it), the shadow tint, the warm rim, the
ink colour, the grade wash, the halftone strength in the shadows and the vignette. Practical lights: `S.glow(x, y, r,
color, amt, depth)` draws a light pool after the grade (lamps, fires, windows keep their colour).

### Sets (`S.set(name, o)`, `engine/kit/toonsets.js`)
- `street`: dusk sky, far skyline, a row of brownstones with lit windows and stoops, a small shop front at `shopX` with a
  striped awning, a painted sign (`sign: 'CANDY'`), a lit display window (`jars`, `teddy: true`, `windowSign: "TEDDY'S
  BEAR"` = a hand-lettered card in the window), a door, gas lamps (`lamps: [x, ...]`), a sidewalk at y 0-40.
  Returns `{ shop: { x, window: { x, y } } }`.
- `shop`: interior wall, four shelves of candy jars (`bears: 0..1` fills the shelves with teddy bears instead), a hanging
  lamp (`lampX`), a counter (`counterX`, `counterW`, `counterY`, `counter: false`). Returns `{ counter: { top, y } }`.
- `workroom`: night wall, a window with the moon (`windowX`, `window: false`), a shelf, a table (`tableX`, `tableW`,
  `top` = height, `legs: 'right' | 'left' | 'both' | 'none'`) with an oil lamp (`lampX`, `lamp: false`). Returns
  `{ table: { x, top }, lamp }`.
- `forest`: sky, two tree lines, low sun shafts (`shafts: false`), grass; a weeping willow with `willowX`
  (`willowSize`). Returns `{ willow }`.
- `camp`: a clearing at dusk, dark trees, a campfire at `fireX` with a warm light pool.
- `office`: a newspaper office: windows, pinned sheets, a drawing desk with a slanted top (`deskX`), a lamp (`lampX`),
  paper. Returns `{ desk: { x, top } }`.
- `bedroom`: a kid's room at night: wall, a window with the moon and stars (`windowDX`), curtains, a moonlight shaft, a
  bed (`bedX`). Returns `{ bed: { x, top, pillowX } }`.
- `stately`: panelled walls, a tall window with heavy curtains, a big desk (`deskX`). No flags. Returns `{ desk }`.
Or paint your own background: `S.layer(depth, (ctx, t) => {...})` (depth < 1 = further away, moves less) or
`S.draw(fn, { depth })`. Big flat walls and floors: plain `fillRect`, never a huge clipped path.

### People (`S.char(o)`, `engine/kit/toon.js`)
- Placement: `x, y, scale, depth, blur, seed` (reuse a seed to keep a person the same), `name`, `kind: 'crowd'` (an
  extra the layout check ignores: passers-by, customers, blurred background people), `crop: true`.
- Build: `kid: true` (smaller body, bigger head), `fem: true`, `build: 'slim' | 'average' | 'heavy' | 'broad'`, `height`,
  `headScale`, `headW`.
- Face: `head: 'square' | 'long' | 'round' | 'narrow'`, `nose: 'button' | 'long' | 'hooked'`, `skin` (`pale, light, fair,
  tan, brown, deep` or a colour), `blush` (0..1). Small eyes with a white highlight dot; heavy brows carry the
  expression.
- Hair: `hair: 'short' | 'parted' | 'swept' | 'bun' | 'messy' | 'bald' | 'none'`, `hairColor` (`black, dark, brown,
  auburn, ginger, blond, gray, white` or a colour). Facial hair: `beard: 'handlebar' | 'walrus' | 'full' | 'stubble'`,
  `beardColor`. `glasses: 'round'`. Hats: `hat: 'bowler' | 'top' | 'hunting' (wide brim) | 'cap' (flat cap) |
  'bonnet'`, `hatColor`.
- Clothes: `outfit: 'suit'` (jacket, waistcoat, tie), `'apron'` (waistcoat, bow tie, bib apron, rolled sleeves),
  `'vest'` (shirt, waistcoat, tie, rolled sleeves), `'hunting'` (field jacket, pockets, belt, neckerchief, boots),
  `'guide'` (work jacket), `'dress'` (long dress, high collar, buttons; a lap drape when sitting), `'pyjamas'`,
  `'hoodie'`, `'shirt'`. `colors: { coat, vest, shirt, pants, tie, apron, dress, belt, shoes }`. Fold lines at elbows,
  knees and the waist are drawn for you.
- Start state: `expr`, `pose`, `poseOpts`, `stance: 'stand' | 'sit' | 'lie'` (`seat` height, `lieAngle`), `face: 1 | -1`
  (facing right | left), `turn` (0 front .. 1 profile, 0.3-0.55 reads best), `tilt`.
- Expressions: `neutral, worried, angry, surprised, smile, sad, determined, sleeping` (+ automatic seeded blinks).
- Poses: `stand, hips, point, stop` (hand raised, palm out), `handsup, wave, hold { dx, y }` (one hand, front),
  `holdup { dx, y }`, `holdBoth { x, y }` (both hands on a held prop's anchors), `read { x, y }` (a newspaper), `hug`,
  `reach, carry, think` (hand at the chin), `shrug`, and the seated table poses `work { top, dx, dxB }` (sew, stuff),
  `write { top, dx }`, `table { top }` (hands on a table or counter). Walking legs swing automatically while a person
  moves.
- Methods (`at` = seconds or a word, chainable): `expr(name, at)`, `pose(name, at, blend = 0.3, opts)`, `stance(v, at)`,
  `turn(signedTurn, at, dur)` (e.g. `-0.45` turns to face left: "turns away"), `shake(at, until, amt)` (head shake),
  `nod(at, until)`, `move({ to: [x, y], t0, t1, ease })`, `walk(x, t0, t1)`, `gripAt(t, 'F' | 'B')`.
- Props in hands: `p.hold(propName | draw(ctx, t), { hand: 'R' | 'L' | 'both', at, until, anchor: [x, y], anchors:
  [[xL, yL], [xR, yR]], angle, follow, scale, grip, name, ...prop options })`. `R` = the near hand (drawn over the
  body), `L` = the far hand. `anchor` is the point of the prop that sits in the fist (an edge or a handle, not the middle);
  two-hand props give `anchors` and the hands go to them.
- Framing: `S.cam.frame(person or [people, boxes], { shot: 'xcu' (face) | 'cu' (head and shoulders) | 'mcu' | 'ms' |
  'fs' | 'ws', move: 'in' | 'out' | 'left' | 'right', amt, fill, at, dx, dy })` keeps heads, raised hands and held props
  inside the Shorts safe area in both formats.
- Behind a counter or seated at a table: the counter/table prop is at depth 1.002; give the person `armsDepth: 1.004` so
  the hands and held props draw on top. Table poses take floor-based `top` values (the set returns them).

### Props (`S.prop(name, o)` -> handle; `PROPS.name(ctx, o, t, S)` inside your own drawings)
Real size in cm, origin at the bottom centre; `x, y, scale, rot, flip, depth, blur, hidden`. Animate a handle in
`S.every((t, k) => { h.ink = ...; h.hidden = ...; })`.
`teddy` (button eyes, stitched snout, plain brown; `size`, `color`, `bow`), `blackbear` (old, standing on four legs, a
rope collar; `ropeTo: [dx, dy]` ties the rope to a point such as a tree; `droop`; nothing graphic), `rope` (`pts`),
`ropecoil` (a loose rope on the ground), `rifle` (always lowered or slung, never aimed at anyone; `l`, `strap`),
`newspaper` (`w`, `h`, columns of grey lines, a picture box), `cartoonpage` (our own drawing: a man turning away from a
small bear; `ink` 0..1 draws it in), `paper`, `letter` (`written` 0..1), `envelope`, `sign` (a hand-lettered board:
`text`, `w`, `h`), `jar`, `jars` (`n`, `gap`), `bearbox`, `lamp` (oil lamp; `kind: 'hang'`), `campfire`, `hound`,
`horse`, `table` (`w`, `h`, `legs`, `cloth`), `counter`, `chair`, `desk` (drawing desk), `bed`, `blanket`, `crate`,
`willow`, `tree`, `bush`, `cloth`, `stuffing`, `needle`, `pen`, `inkwell`, `paperstack`, `moon`.
Drawing helpers for your own shapes (`TWIST.ink`): `cel(ctx, path, color, { s })` (two-tone cel + rim + ink),
`ink(ctx, path)`, `inkLine(ctx, pts)`, `limb(pts, radii)`, `spline(pts)`, `ellP`, `rrP`, `polyP`.

### Camera, titles, captions, sound
- `S.cam.frame(...)` for people; `S.cam.push({ x, y, from, to, rot, rotTo })` (h = world height in view) or
  `S.cam.move({ from: { x, y, h }, to })` for props and wides; `S.cam.punch(at, amt = 0.12)` adds a quick punch-in on a
  reveal word. The same h shows ~0.56 h of width in 9:16 and ~1.78 h in 16:9: pick per format with `S.wide`.
- `S.title('BROOKLYN, 1902')`: the place card on a dark strip at the top, establishing shots only (`'TODAY'` on the
  reveal works too).
- Captions are automatic: 2-3 words at a time, uppercase, yellow `#ffd23a` with a thick black outline and a soft
  shadow, centred at 0.72 of the height (9:16) or 0.80 (16:9); the spoken word pops to 1.06 as it lands.
- `S.sfx(kind, at, { dur, gain })`: `hit` (a drum hit), `riser` (put it under the line before the reveal), `reveal` (a
  low boom and a shimmer on the twist), `whoosh`, `paper`, `sew`, `pen`, `crowd`, `fire`, `thump`. A soft drum hit lands
  on every line cut and a light whoosh on every word split by themselves (`"cutSfx": false` in piece.json turns them
  off). Keep effects under the voice (gain 0.3-0.8).

## Presets (piece.json)
`{ "formats": ["9:16", "16:9"], "fps": 30, "preset": "twist", "music": { "mood": "twist", "seed": "...", "key": 45,
"bpm": 92, "dropAt": 43.1 }, "musicDb": -15, "sfxDb": -4 }`.
- `music.mood: "twist"` (default): a low pulse, plucked bass, soft strings and a felt kick that build bar by bar; at
  `dropAt` (seconds, the reveal) the pulse stops and it opens into a warm major chord. Seeded and deterministic. The
  voice ducks it. Older moods: `storybook`, `shadow`, `story`, `tense`, `hopeful`; `"music": false` = voice only.
- `"captions": { "size", "y", "maxWords", "pop" }`, `"title": { "size", "y", "color" }`, `"post": { "contrast",
  "saturate" }`, `"halftone": 0..2`, `"grainAmount"`, `"grain": false`, `"vignette": false`, `"bloom": false`.

## 4. Check, then export
- `$TT still <piece> shots sheet.png --scale 0.2 --cols 8` renders every shot (60% in); add `--format 16:9`. Look at the
  PNGs yourself, then a few frames bigger (`$TT still <piece> 4.2,16.9 detail.png --scale 0.3`). Fix anything that reads
  cheap: blob faces, floating props, hands off their props, empty frames, text in unsafe areas.
- `$TT check <piece>` and `$TT check <piece> --format 16:9` must print `text: PASS`, `layout: PASS`,
  `deterministic: true`.
- `$TT export <piece> out.mp4 [--format 16:9] [--workers 3]`: 1080x1920 (or 1920x1080), 30 fps, H.264 + AAC at about
  -14 LUFS, `out.srt` beside it, frame cache deleted. About 100 ms a frame with 3 workers on a laptop CPU (a 46 s Short:
  under 3 minutes).
- You can't hear the mix: run whisper on the final MP4 (every line heard?) and ffmpeg `volumedetect` on short windows
  (no silent gaps), and ask the user to listen once.

## Gotchas
- Renders on the CPU (software raster) by default: some GPU canvas backends (seen on Intel Iris Xe with D3D11) silently
  drop clipped cel-shaded paths, which leaves people and props missing. `--gpu` opts in; compare a still first.
- Deterministic only: `core.RNG(...keys)`, `core.noise1` and the shot time `t`; never `Math.random()` or the clock.
- Seated table poses use floor-based `top` values; standing poses are relative to the body.
- Hands holding things: give `anchor` at the prop's edge or handle; for two-hand props give `anchors`. The check fails a
  prop that floats off the hand.
- Readable text only on the shop sign, window cards (`sign`) and the title cards; newspapers and letters carry grey
  lines.
- Nothing graphic: animals are never shown hurt; rifles are lowered or slung.
- Extras walking in or out of frame: `kind: 'crowd'` so the layout check skips them.
- The look is generic and drawn from scratch: never copy another channel's characters, art, logos or frames, and never
  use AI image tools or downloaded art.
