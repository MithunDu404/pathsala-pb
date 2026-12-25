# Pathshala 8 launch film

66 seconds, 60 fps, in two cuts: English 1920×1080 and Bengali 1080×1920 (for phones). No screen recording: every frame is drawn from the app's own code (the landing page's
paper engine and characters, a lesson figure, the fonts) by a headless Chrome whose clock is moved by hand, one frame at a time.

Nothing here is part of the app, and nothing in the app is changed: `make.mjs` copies what it needs into `build/`.

## Make it

Needs Node 24, Chrome, ffmpeg and Python 3.12 with numpy, scipy and soundfile. From this folder:

```
node tools/film.mjs "path/to/Taking Flight - Blue Deer Studio.mp3"
```

Writes `pathshala-8-launch-en.mp4` (about 16 minutes). Add `--tall` for the Bengali cut, `pathshala-8-launch-bn-vertical.mp4`. Every frame is the average of four pictures, like a camera's
open shutter; `--blur 1` turns that off and is about three times faster. Add `--scale 2` for 4K.

To look at one part, give the frames (60 per second):

```
node tools/make.mjs
node tools/render.mjs 3240 3300 --step 6 --dir look --tall
```

The pictures land in `out/look/`. After a change to the lesson figure run `node tools/make.mjs --figures`.

## Where things are

| File | What |
| --- | --- |
| `film/1-page.js` … `film/4-pass.js` | the shots, timed in bars of the music (`bar(n, beat)` in `kit.js`) |
| `film/kit.js` | curves, headlines, characters, running order, and `cue()`: each shot says when it makes which sound. Nothing shakes or bounces: `ease` and `pop` never pass their goal, `flow` rounds the camera's path |
| `cut(wide, tall)` in `kit.js` | where the two cuts differ, in words or in layout: the first value is English wide, the second Bengali tall. Timing and sound are the same |
| `tools/patch-scene.mjs` | the film's additions to a copy of `public/welcome/scene.js`; stops if that file no longer matches |
| `tools/sound.py` | the music (one cut) and all effects, made in code from the cues the last render part writes to `build/cues-en.json` or `build/cues-bn-vertical.json` |

## Before posting

Music: "Taking Flight", Blue Deer Studio, from the YouTube Audio Library. Check its licence before using the film
outside YouTube. The mp3 and the mp4 are not in git.

## One trap

The app's Tailwind reads every file in the repo, this folder too. A lone word here that is also a Tailwind class name
adds a rule to the app's CSS, so after a change build the app and see that its CSS file kept its name.
