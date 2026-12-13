# Create an explainer video

Use this workflow to produce a short (about 15-90 seconds), narrated motion-graphics video: big clear statements, one focal visual per beat, smooth motion, a voice-over, and a call to action at the end. There is no house style; choose the look for each video with `ToDefineExplainerVideoLookSkill`.

## How it works

Every beat of the video is designed as one HTML page that shows the beat's **final, settled frame** (its still). Stills are easy to review and approve because they are just pages. A timeline script (`film/film.js`) then loads each still page full frame and animates its elements *into* that state, so the moving film always lands exactly on what was approved. Headless Chrome captures every frame, ffmpeg joins them, and a PowerShell script mixes the narration.

Everything is a pure function of time: any frame can be rendered on its own, which makes contact sheets and frame checks cheap.

## Related actions

| Step | Action |
|---|---|
| Choose the look | `ToDefineExplainerVideoLookSkill` |
| Script, voice and mix | `ToNarrateExplainerVideoSkill` |
| Final checks | `ToQualityCheckExplainerVideoSkill` |
| Check tools are installed | `ToGetFFmpegVersion` |
| Look at a rendered image | `ToAskModelViaBuffalyRuntime` with `inputPartsJson` image parts (see step 6) |
| Voice-over | `ToGenerateTextToSpeechAudio`, `ToListTextToSpeechVoices`, `ToGenerateTextToSpeechVoiceSamples` |
| Send the result | `ToUploadGoogleWorkspaceDriveFileFromDisk`, then `ToShareGoogleWorkspaceDriveFile` (only when asked) |
| Product-interface videos or a series built from a screen library | `ToCreateProductUiExplainerVideoSkill` |

## Step 0 - Set up the project

1. Copy `Skills/ExplainerVideo/starter` (under the active Buffaly project root) to a new folder: the current session's `artifacts/<video-name>/` for one-off work, or the owning repository when the video belongs to a product. Never edit the starter in place. Do not copy `node_modules` or `out`.
2. Check prerequisites: `node --version` (18 or later), `ToGetFFmpegVersion` (or `ffmpeg -version`), and Chrome or Edge. `tools/env.mjs` finds them; otherwise set `CHROME_PATH` / `FFMPEG_PATH`.
3. Run `npm install` in the new folder.
4. Run the starter unchanged once (`npm run stills`, `npm run render`) to prove the machine works before changing anything.

When running commands through Buffaly's PowerShell tool, use absolute paths for every script and file argument. A relative `-File tools\mix-narration.ps1` was resolved against the Buffaly project root instead of the working directory.

## Step 1 - Write the brief

Write `brief.md` in the project with:

- **Audience:** who watches, and what they already know.
- **The one thing they should remember.** One sentence.
- **The ask:** the single action at the end (book a demo, visit a URL, reply to an email).
- **Format:** 16:9 at 1920x1080 (default), 9:16 at 1080x1920 for phones and stories, or 1:1 at 1080x1080. 30 fps.
- **Length:** sum of the beats (step 2).
- **Facts and claims** the user supplied, copied exactly. Do not invent statistics, customers or results.

Ask the user only for facts you cannot find (product name, the ask, the URL). Fill everything else with a sensible first draft they can correct.

## Step 2 - Break it into beats

A beat is one claim with one visual. Rules:

- 5-9 seconds per beat. Typical shape: hook, problem, two to four points, close with the ask.
- One sentence of narration per beat. Budget about 2.3 spoken words per second of beat, minus 1.2 seconds for the entrance and the change of beat. A 7-second beat holds about 13 words.
- The on-screen headline says the claim in eight words or fewer per line, two lines at most. It does not repeat the narration word for word.
- Neighbouring beats overlap by 0.6 seconds. That overlap is the change of beat.

Add a beats table to `brief.md`: number, start, end, headline, focal visual, narration line.

Apply the public-facing writing rules (load `PublicFacingWritingContextPrompt`) to every headline, card label, button and narration line: state the actual point, ordinary words, no slogans.

## Step 3 - Choose the look

Run `ToDefineExplainerVideoLookSkill`. It produces `look/LOOK.md` and an updated `stills/theme.css`. Do this before building stills, and get the user's agreement on the hook still (the style frame) before building the rest when the user is involved.

## Step 4 - Build one still per beat

1. Create one HTML page per beat in `stills/`, named in order: `1-hook.html`, `2-problem.html`, ... Each page links `theme.css` and shows the beat exactly as it should look once everything has arrived.
2. Keep markup simple and addressable: the timeline finds elements by selector (`.kicker`, `h1 .line`, `h1 em`, `.card`, `.row`, `.chip`, ...). Give every element you will animate a class.
3. Put the brand mark in the same position on every page.
4. Run `npm run stills`. It screenshots every page to `out/stills/` and warns about text that is off-frame or clipped by its box. Exit code 2 means there are warnings; fix them.
5. Look at every screenshot (step 6 explains how). Fix wording, sizes and spacing in the pages, not in the timeline.

If the user is reviewing, send the stills for approval now. Changing a still later is cheap, but changing it after the narration is timed costs a re-mix.

## Step 5 - Animate

Edit `film/film.js`:

1. Update `BEATS`: one entry per still with `name`, `src`, `start`, `end`, and:
   - `setup(doc)`: find the elements with `q(doc, selector)` / `qa(doc, selector)` (they throw if an element is missing) and return them.
   - `render(lt, c, t)`: put every element in its state at beat-local time `lt` using the helpers below. At the end of the beat every helper must be at progress 1, which means exactly the still.
   - `exit(c)`: the elements that leave, in order, at the next change of beat.
2. Helpers (all take progress 0..1 from `prog(t, start, dur, ease)`): `appear` (fade and rise), `pop` (fade and grow), `wrap` + `settle` (a tilted card settles without losing its own CSS transform), `drawPath` (SVG stroke), `countUp`, `typeIn`, `emphasize` (a glow that returns to the still), `drift` (ambient background motion on film time).
3. Start the incoming beat's entrances at about 0.35 seconds local time. The default change of beat (`riseOutFadeIn`) clears the outgoing content in the first half of the 0.6-second overlap. Replace it per pair with your own function (a push into an element, a wipe, a match cut) when the look calls for it, keeping the rules below.
4. Rules for every frame:
   - The incoming stage is always full frame; never show a shrunken stage or its edge.
   - Readable outgoing text never overlaps incoming content.
   - Each beat is fully arrived (matches its still) before its exit begins.
   - Nothing holds completely still for more than about 4 seconds. Background drift alone is a weak answer for long holds: add a reveal, a count, or an `emphasize` timed to the narration.
5. Write motion for the look you chose. A paper look might snap and rotate; a kinetic-type look might reveal word by word. The helpers are building blocks, not a style.

You can replace `film.js` entirely (for example with GSAP or your own code) as long as the page keeps the scene contract: `window.__ready`, `window.__duration`, `window.__seek(t)` as a pure function of `t`.

## Step 6 - Review the motion with contact sheets

1. `npm run sheet` writes `out/review-sheet.png`, one frame every 0.5 seconds.
2. For each change of beat, render a close-up every 0.1 seconds across the overlap:
   `node tools/capture.mjs film/film.html --stills-dir out/tr12 --every 0.1 --from <start-0.1> --to <start+0.8> --sheet out/transition-1-2.png --cols 5`
3. Look at the sheets. Buffaly has no direct image viewer; call `ToAskModelViaBuffalyRuntime` with `provider` `openai` and `inputPartsJson` such as `[{"Type":"image_url","ImageUrl":"C:\\full\\path\\out\\review-sheet.png","MimeType":"image/png"}]` (a local file path works). Ask for concrete defects: clipped text, outgoing text overlapping incoming content, runs of empty frames, long holds, abrupt jumps. The default Claude Code transport rejected this call with a continuation error; use `openai`.
4. Judge the findings. "A headline stays put while the card builds" is intended; "two consecutive empty frames between beats" is a defect. Fix and re-render the sheets until clean.

The starter's first draft had exactly that gap: the outgoing content left 0.3 seconds before the incoming entrances began, leaving about 0.2 seconds of empty stage. Sheets at 0.1-second steps caught it; 0.5-second sheets did not.

## Step 7 - Render the silent film

`npm run render` writes `out/silent.mp4` (H.264, yuv420p, 30 fps). Options: `--crf` (lower is higher quality, default 16), `--width`/`--height` for other formats. The 20-second starter takes about 75 seconds.

Confirm with ffprobe: size, 30/1 fps, frame count = duration x 30.

## Step 8 - Narrate

Run `ToNarrateExplainerVideoSkill`: final script, voice choice, generation, timing check and mix into `out/narrated.mp4`.

## Step 9 - Check

Run `ToQualityCheckExplainerVideoSkill` on the narrated file. Do not deliver a video that has not passed it.

## Step 10 - Deliver

1. Copy the final MP4 into the current session's `artifacts/` and return it as `[[file:<absolute-path>|<name>.mp4]]` so it previews inline.
2. Upload and share (Google Drive or elsewhere) only when the user asks, and only with the people they name.
3. Commit the project source (pages, `film.js`, `plan.json`, `LOOK.md`, voice files) when it lives in a repository. Never commit `node_modules/` or `out/`. Rebuild once from a clean checkout to prove the committed source reproduces the delivered file.
4. Write each revision to a new versioned folder (`-v2`, `-v3`) instead of overwriting a delivered file.

## Alternative: Remotion

If the team already writes React, Remotion is a reasonable alternative to the HTML timeline: compositions in React, rendered with its own CLI. The planning, look, narration and QA steps here apply unchanged. Stay with the starter otherwise; it has fewer moving parts.

## Common problems

| Problem | Fix |
|---|---|
| `No access to ../stills/...` in a browser | The film page reads iframes from disk. Preview through contact sheets, or start Chrome with `--allow-file-access-from-files`. |
| Text renders in a fallback font | The font was not ready or not installed. Use system fonts, or ship `.woff2` files in the project with `@font-face`. |
| `Missing element ...` thrown from `setup` | A selector in `film.js` does not exist on that still. Fix the selector or the page. |
| The film jumps at the end of a beat | Some helper is not at progress 1 when the beat ends. Check every `prog` start + duration fits inside the beat. |
| Narration timing check fails | See `ToNarrateExplainerVideoSkill`: shorten the line or move its start; nothing is written until it passes. |
