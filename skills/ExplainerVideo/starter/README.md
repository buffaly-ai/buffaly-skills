# Explainer video starter

A small project that turns HTML pages into a narrated MP4. Each beat of the video is designed as one HTML page showing its final, settled frame. A timeline script animates those pages, headless Chrome captures every frame, and ffmpeg joins the frames and mixes the narration.

The example content is a 20-second, three-beat film for a fictional weekly-report product. Replace the content and the look; keep the tools.

## Requirements

- Node.js 18 or later (`node --version`)
- Google Chrome or Microsoft Edge. Found automatically in the usual install folders, or set `CHROME_PATH`.
- ffmpeg and ffprobe. Found in `C:\ffmpeg\bin`, on `PATH`, or set `FFMPEG_PATH` to `ffmpeg.exe`.
- PowerShell, for the narration mix.

## Folder layout

| Path | What it is |
|---|---|
| `look/LOOK.md` | The look guide. Fill it in first. |
| `stills/theme.css` | Colours, type and layouts as CSS. |
| `stills/1-hook.html`, `2-point.html`, `3-close.html` | One page per beat, each showing that beat's final frame. Files starting with `_` are ignored. |
| `film/film.html`, `film/film.js` | The timeline. Loads each still page full frame and animates it. |
| `narration/plan.json` | The script: one line per beat with its start time. |
| `narration/voice/` | One audio file per line (`b1.mp3`, ...). |
| `tools/` | `shoot.mjs` (still screenshots and layout checks), `capture.mjs` (frames, contact sheets, MP4), `mix-narration.ps1` (timing check and audio mix), `env.mjs` (finds Chrome and ffmpeg). |
| `out/` | Everything generated. Safe to delete. |

## Quick start

Copy this folder to a new location first. Do not edit the starter in place.

```powershell
cd <your-project>
npm install

# 1. Screenshot every still and check for clipped or off-frame text (exit code 2 means fix the warnings)
npm run stills

# 2. Contact sheet of the whole film, one frame every 0.5s
npm run sheet

# 3. Close-up of each change of beat, one frame every 0.1s (adjust times to your beats)
node tools/capture.mjs film/film.html --stills-dir out/tr12 --every 0.1 --from 5.9 --to 6.8 --sheet out/transition-1-2.png --cols 5

# 4. Silent render
npm run render

# 5. Narration: put b1.mp3, b2.mp3, ... in narration/voice, then
powershell -ExecutionPolicy Bypass -File tools/mix-narration.ps1 -Silent out/silent.mp4 -Plan narration/plan.json -Out out/narrated.mp4
```

The 20-second example renders in about 75 seconds.

If you run these commands through a tool that does not set the working directory reliably, use absolute paths for every script and file argument.

## Previewing

- `film/film.html?t=7.5` shows the single frame at 7.5 seconds.
- `film/film.html?play` plays in real time.

The film page loads the still pages in iframes from disk, so a normal browser blocks it. Either preview through the contact sheets, or start Chrome with `--allow-file-access-from-files`.

## Rules the timeline follows

1. Each beat makes one claim and lasts 5-9 seconds.
2. The incoming stage is always full frame.
3. Text from the outgoing beat never overlaps content of the incoming beat.
4. Each beat finishes exactly on its approved still before it exits.
5. Nothing holds completely still for more than about 4 seconds.

## Scene contract

`capture.mjs` can render any page that provides these three things, so you can replace `film.js` entirely:

- `window.__ready`: true when fonts and layout are ready
- `window.__duration`: length in seconds
- `window.__seek(t)`: puts every element in its state at time `t`, as a pure function of `t`
