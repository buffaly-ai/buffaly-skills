# Narrate an explainer video

Input: a silent render (`out/silent.mp4`) and the beats table from `brief.md`. Output: `out/narrated.mp4` with one voice line per beat, normalised to about -16 LUFS.

## 1. Write the script

Load `PublicFacingWritingContextPrompt` and apply it. Then:

- One sentence per beat, said the way a person would say it out loud. Read it aloud before generating.
- Budget about 2.3 words per second of beat, minus 1.2 seconds. Measured with OpenAI `nova`: 9 words took 3.9 seconds, 15 words took 4.9 seconds.
- The narration and the headline support each other; they do not repeat each other word for word.
- Spell out what a voice would otherwise misread: "example dot com" not `example.com`, "twenty minute" not `20-min`, product names phonetically if needed.
- The last line states the ask plainly ("Book a twenty minute demo at example dot com.").
- Keep supplied facts exactly. Do not add claims to fill time.

## 2. Choose a voice

- `ToListTextToSpeechVoices` lists providers, models and voices.
- `ToGenerateTextToSpeechVoiceSamples(text, provider, model, voicesCsv)` renders one line in several voices so the user can pick. Use the hook line as the sample text.
- Default that is known to work: provider `openai`, model `tts-1-hd`, voice `nova`, empty instructions. Gemini TTS returned WAV only and failed in an earlier attempt; prefer OpenAI unless the user wants another voice.
- Match the voice to the look and audience. Record the choice in `look/LOOK.md` and in the `voice` block of `narration/plan.json`.

## 3. Generate the lines

For each line call `ToGenerateTextToSpeechAudio(text, outputFileName, provider, model, voice, instructions)`. It writes an MP3 into the current session's `artifacts/audio/`. Copy each file into the project's `narration/voice/` with the name used in the plan (`b1.mp3`, `b2.mp3`, ...).

Generate one file per line, not one long file: separate lines can be moved and regenerated independently.

## 4. Place the lines

`narration/plan.json`:

```json
{
  "voice": { "provider": "openai", "model": "tts-1-hd", "voice": "nova", "instructions": "" },
  "lines": [
    { "id": "b1", "start": 0.5, "file": "b1.mp3", "text": "..." },
    { "id": "b2", "start": 6.8, "file": "b2.mp3", "text": "..." }
  ]
}
```

- Start each line about 0.5-0.8 seconds after its beat starts, once the headline has begun to arrive.
- Leave at least 0.15 seconds between one line's end and the next line's start (`-Gap`).
- The last line must end before the film ends. Leave a breath (0.3 seconds or more) if you can.

## 5. Mix

```powershell
powershell -ExecutionPolicy Bypass -File <project>\tools\mix-narration.ps1 -Silent <project>\out\silent.mp4 -Plan <project>\narration\plan.json -Out <project>\out\narrated.mp4
```

Use absolute paths when running through Buffaly's PowerShell tool. Optional: `-VoiceDir` (default `voice` next to the plan), `-Gap` (default 0.15), `-Ffmpeg`, `-Ffprobe`.

The script first prints a timing table (id, start, length, end, must end by, status). If any line overruns, it writes nothing and exits with an error. Fix it by, in order of preference:

1. Shortening the line and regenerating it.
2. Starting it earlier (not before its beat's headline appears).
3. Lengthening the beat in `film.js` and re-rendering. This also moves every later beat and line.

When timing passes, it delays each line to its start, mixes them, normalises loudness (`loudnorm I=-16:TP=-1.5:LRA=11`), encodes AAC 160k, trims to the film length, and reports integrated loudness. A reading of -15 to -17.5 LUFS is fine: pauses between lines pull the integrated figure down (the starter measures -17.4).

## 6. Check what was said

- Listen to the narrated file, or have the user listen. This is the only reliable check of pronunciation.
- `ToTranscribeAudioArtifact` can confirm the words, but it returned HTTP 404 in an earlier attempt. If it fails, use `ffmpeg -i out/narrated.mp4 -af silencedetect=n=-35dB:d=0.3 -f null -` to confirm each line starts and stops where the plan says, and ask the user to listen.
- Commit the voice files with the project so the mix can be rebuilt without regenerating audio.

## 7. Captions

When the video will play on a website or with sound off, build a WebVTT caption file from the same plan: one or two cues per line, timed from each line's start and measured length, with the spoken wording (not the on-screen headline). Deliver and commit it with the video.
