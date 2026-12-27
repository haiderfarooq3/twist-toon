# twist-toon

Narrated true-story Shorts in a bold graphic cartoon look, drawn entirely in code. Each video is a punchy present-tense
story ("It's 1902. You sell candy in Brooklyn.") with a twist ending that ties it to something famous today. Strong
cartoon characters with cel shading and thick ink lines, flat painted sets, dramatic warm and cool light, a halftone in
the shadows, a new picture every 2-3 seconds, bold yellow word-timed captions, an original tension score with drum hits,
a riser and a reveal hit. One piece renders to 9:16 (Shorts, Reels, TikTok) and 16:9.

It is a Claude Code skill: you describe a story, Claude writes the script (it pairs with the story-copy skill for
fact-checked scripts), voices it, stages it shot by shot in `story.js`, checks every frame and exports the MP4.
Everything is free and runs locally. No AI image tools: every character, set and prop is an original design drawn with
the Canvas 2D API.

Demo: https://youtube.com/shorts/QSmf-yjxYe8 (how the teddy bear got its name, public Dec 12, 2026)

![frames from the demo](docs/demo-frames.jpg)

## What you get

- People with strong silhouettes: square, long, round or narrow heads, button, long or hooked noses, small eyes with a
  highlight, heavy brows that carry eight expressions, chunky hair, handlebar, walrus and full beards, round spectacles,
  bowler, top, wide-brim hunting and flat caps, bonnets, suits, aprons with rolled sleeves, hunting jackets, dresses,
  pyjamas and hoodies with fold lines, chunky four-finger hands that hold props. Kids too.
- Poses: stand, walk, point, stop gesture, hands up, wave, hold with one or both hands, read a newspaper, hug, carry,
  think, sew or write seated at a table, sleep lying down, plus head shakes, nods and turns.
- Sets: a city street with brownstones and a shop front (lit window, hand-lettered sign), a shop interior with shelves of
  candy jars, a night workroom, a forest with a willow, a campfire clearing, a newspaper office, a kid's bedroom at
  night, a stately office.
- Props: teddy bears, an old black bear on a rope, rope, a lowered rifle, newspapers, a drawn cartoon page, letters and
  envelopes, sign boards, candy jars, boxes of bears, lamps, a campfire, hounds, a horse, furniture.
- Light grades per scene (dusk, night, lamp, day, forest, gloom), printed grain, halftone shadows, vignette.
- Captions timed to every word, a place card on a dark strip, a Shorts safe-zone and framing check, a determinism
  check, and an export at about -14 LUFS with an SRT file.

## Install

```bash
git clone <this repo> ~/.claude/skills/twist-toon
cd ~/.claude/skills/twist-toon
npm install
npx playwright install chromium
node bin/twist-toon.mjs voice --setup
```

You also need:

- Python 3.9 or newer for the narrator: the last line above installs Phonon once (free, about 100 MB with its model).
- Optional, for the older Kokoro voices and lines that aren't in English: `pip install kokoro-onnx soundfile`, plus the model files
  `kokoro-v1.0.onnx` and `voices-v1.0.bin` (from the kokoro-onnx releases) in `~/.cache/kokoro/models` and
  `~/.cache/kokoro/voices`. Set `KOKORO_PY` if your default `python` doesn't have them.
- whisper.cpp: `whisper-cli` on PATH (or in `~/.cache/whisper/`) and the `ggml-base.en.bin` model in `~/.cache/whisper/`.
- ffmpeg on PATH.

Run `node bin/twist-toon.mjs doctor` to check everything.

## Usage

Ask Claude Code for one ("make a twist-toon Short about how the teddy bear got its name"), or run the steps yourself:

```bash
TT="node ~/.claude/skills/twist-toon/bin/twist-toon.mjs"
$TT new pieces/my-story                      # or --from teddy-bear for the full example
# edit pieces/my-story/voice/script.json
$TT voice pieces/my-story                    # Phonon voice + whisper word timing
# write pieces/my-story/story.js (see SKILL.md and examples/teddy-bear/story.js)
$TT still pieces/my-story shots sheet.png --scale 0.2 --cols 8
$TT check pieces/my-story                    # and --format 16:9
$TT export pieces/my-story out-9x16.mp4
$TT export pieces/my-story out-16x9.mp4 --format 16:9
```

`SKILL.md` has the full scene API: looks, sets, people, poses, props, camera, captions, sound effects and presets.

Tested on Windows 11; macOS and Linux untested.

## The voice

The narrator is [Phonon](https://huggingface.co/gradium/phonon-31m-en), a small open voice model that runs on your own CPU. It reads English only. The model and its voices are Apache 2.0, so you can use them in paid work too.

- `Miles` (the default here): drops low and comes back up. For stories, twists, how things work
- `Preston`: low, steady, clear. For facts, numbers, news, documentary
- `Juniper`: a warm woman's voice. For gentle and personal stories
- `Sterling`: a showman. For old newsreels, ads
- `Micah`: bright and quick. For light, funny videos

Pick one with `--voice Preston`, or put `"voice": "Preston"` at the top of `voice/script.json`. The older Kokoro voices still work: name one (`--voice am_michael`) or add `--engine kokoro`. A script that already names a Kokoro voice keeps it. A line that isn't in English goes to Kokoro too, which reads it with English sounds.

## License

MIT, see `LICENSE`. Third-party notices (Playwright, Phonon, Kokoro, whisper.cpp, ffmpeg and the bundled OFL font) are in
`NOTICE.md`.

Want one made for your product or channel instead? [Pick a style and say what it's for](https://haiderfarooq.dev/content?style=twist-toon#start). Or ask for [a style of your own](https://haiderfarooq.dev/content?style=own#start), as finished videos or as a skill like this one.
