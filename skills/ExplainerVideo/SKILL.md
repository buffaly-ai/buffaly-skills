# ExplainerVideoSkill

ExplainerVideoSkill teaches Buffaly to produce short, narrated motion-graphics explainer videos: one claim per beat, a focal visual, smooth motion, a voice-over and a call to action. It ships a runnable starter project and four prompt actions covering the whole process.

The look is chosen for each video. The starter uses a light, warm theme; the look guide also describes dark, editorial, playful and other families. All are examples, not a house style.

## How a video is made

1. Each beat is designed as an HTML page showing its final, settled frame (its still). Stills are reviewed and approved as pages.
2. `film/film.js` loads each still full frame and animates its elements into that state. The film always lands on what was approved.
3. Headless Chrome (puppeteer-core) captures every frame; ffmpeg joins them into H.264 MP4.
4. Text-to-speech lines are placed on their beats and mixed with a timing check and loudness normalisation.

Everything is a pure function of time, so any single frame, contact sheet or transition close-up can be rendered cheaply.

## Actions

| Action | Use it to |
|---|---|
| `ToCreateExplainerVideoSkill` | Run the whole workflow: brief, beats, look, stills, motion, render, narration, checks, delivery. Start here. |
| `ToDefineExplainerVideoLookSkill` | Choose colour, type, layouts, motion and voice for this video; write `look/LOOK.md` and `theme.css`; approve one style frame. |
| `ToNarrateExplainerVideoSkill` | Write the script, pick and generate the voice, time the lines and mix them. |
| `ToQualityCheckExplainerVideoSkill` | Release checks with measured thresholds: format, layout, beat-to-still PSNR, transitions, holds, narration timing, loudness. |
| `ToCreateProductUiExplainerVideoSkill` | Make product-interface videos, or a consistent series, from a reusable library of fictional screens; covers continuity, captions, extra checks, versioned delivery, committed source with rebuild proof and a shareable `METHODOLOGY.md`. |

The workflow also uses `ToGetFFmpegVersion`, `ToGenerateTextToSpeechAudio`, `ToListTextToSpeechVoices`, `ToGenerateTextToSpeechVoiceSamples` and `ToAskModelViaBuffalyRuntime` (provider `openai`, image parts) to look at rendered frames.

## Starter project

`starter/` is a complete 20-second, three-beat example. Copy it to a new folder for each video; never edit it in place. See `starter/README.md` for commands and `starter/look/LOOK.md` for the look-guide template.

| Path | Purpose |
|---|---|
| `stills/` | `theme.css` and one HTML page per beat |
| `film/` | `film.html` and `film.js`, the timeline (scene contract: `window.__ready`, `__duration`, `__seek(t)`) |
| `narration/` | `plan.json` and the three sample voice lines (OpenAI `tts-1-hd`, `nova`) |
| `tools/shoot.mjs` | Screenshots stills and flags clipped or off-frame text |
| `tools/capture.mjs` | Renders MP4, still frames and labelled contact sheets |
| `tools/mix-narration.ps1` | Checks line timing, mixes, normalises to -16 LUFS |
| `tools/env.mjs` | Finds Chrome/Edge and ffmpeg (`CHROME_PATH`, `FFMPEG_PATH` override) |

Requirements: Node.js 18+, Chrome or Edge, ffmpeg/ffprobe, PowerShell.

## Validated

On 2026-11-29 the starter was copied to a clean folder and run end to end: `npm install`, stills (3 pages, no layout warnings), contact sheets, silent render (1920x1080, 30 fps, 600 frames, about 75 seconds to render), three generated voice lines, and the mix (all lines on time, -17.4 LUFS, true peak -4.5 dBFS). Each beat matched its still at 53-62 dB PSNR. Visual review at 0.1-second steps found and fixed a 0.2-second empty-stage gap at each change of beat.
