# Quality check an explainer video

Run every check before delivering. Report each with its measured result, not just "passed". Commands assume the starter layout; use absolute paths when running through Buffaly's PowerShell tool.

## 1. File format

```powershell
ffprobe -v error -show_entries stream=codec_type,codec_name,width,height,r_frame_rate,nb_frames,duration -of compact out\narrated.mp4
```

Pass: H.264 video at the intended size (for example 1920x1080), `30/1` fps, frame count = duration x 30, and one AAC audio stream of the same duration.

## 2. Layout of every still

`npm run stills` exits 0 with every page reported `ok`. Exit code 2 means text is off-frame or clipped by its box.

## 3. Each beat ends on its approved still

Render the frame just before each beat's exit and compare it with the still screenshot:

```powershell
node tools/capture.mjs film/film.html --stills-dir out/check --at 5.95,13.95,19.95
ffmpeg -hide_banner -i out/check/t005.95.png -i out/stills/1-hook.png -lavfi psnr -f null -
```

Pass: average PSNR of 40 dB or more. Only the drifting background should differ. Measured: the starter scores 53-62 dB and a longer dark-stage film with glows scored 42-53 dB. Below about 35 dB, some element has not finished arriving or is in the wrong place.

## 4. Changes of beat

For each overlap, render a sheet every 0.1 seconds (finer, 0.0667, for fast cuts):

```powershell
node tools/capture.mjs film/film.html --stills-dir out/tr12 --every 0.1 --from 5.9 --to 6.8 --sheet out/transition-1-2.png --cols 5
```

Look at every sheet (`ToAskModelViaBuffalyRuntime`, provider `openai`, image part with the PNG's local path). Pass when:

- the incoming stage is full frame in every cell;
- no readable outgoing text overlaps incoming content;
- at most one cell shows an empty stage (two or more in a row reads as a gap);
- nothing jumps between neighbouring cells.

## 5. Long holds

On the 0.5-second review sheet (`npm run sheet`), find stretches where nothing changes. Measure them by comparing frames 3-4 seconds apart:

```powershell
ffmpeg -hide_banner -i out/review/t011.00.png -i out/review/t013.50.png -lavfi psnr -f null -
```

Above about 55 dB means only the background drift changed. That is acceptable for up to about 4 seconds; longer needs a reveal, a count or an `emphasize` timed to the narration. For reference, an accent glow at its peak measured 34 dB against the settled frame.

An element that stays put while others move is not a hold. The rule is about the whole frame.

## 6. Narration timing

The `mix-narration.ps1` timing table shows every line `ok`. Then confirm the speech sits where the plan says:

```powershell
ffmpeg -hide_banner -i out\narrated.mp4 -af silencedetect=n=-35dB:d=0.3 -f null -
```

The `silence_end` after each long gap should be within about 0.1 seconds of the next line's start, and the last speech should end before the film does. Expect extra short silences (under about 0.5 seconds) inside a line at commas and sentence breaks; those are normal. Measured on the starter: lines planned at 0.5, 6.8 and 14.8 seconds started at 0.56, 6.86 and 14.86, and speech ended at 19.29 of 20 seconds.

## 7. Loudness

```powershell
ffmpeg -hide_banner -i out\narrated.mp4 -af ebur128=peak=true -f null -
```

Pass: integrated loudness between -15 and -17.5 LUFS, true peak at or below -1 dBTP. Measured on the starter: -17.4 LUFS, true peak -4.5 dBFS.

## 8. Watch and listen

Watch the whole narrated video once at full size with sound. Check pronunciation of names and URLs, that each line matches what is on screen, and that the ending holds long enough to read the URL. If the user is available, they should do this pass too.

## 9. Full decode and seek consistency

- Decode the whole file with errors fatal: `ffmpeg -v error -xerror -i out\narrated.mp4 -f null -`. Pass: no output and exit 0.
- Seek a sample of frames forward, then again in reverse order, and compare the page state. Pass: identical. A difference means some frame depends on seek history, and the capture can differ from the review.

## Report

List the checks with their numbers (resolution, fps, frames, PSNR per beat, empty cells per transition, longest hold, LUFS, true peak) and anything fixed during checking. Deliver only when every check passes, or state exactly which one did not and why.
