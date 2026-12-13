# Create a product-UI explainer video or video series

Use this when the video shows a software product's interface, and especially when several videos form a series that must stay consistent and be upgraded later. It builds on `ToCreateExplainerVideoSkill`: brief, narration, render, checks and delivery work the same way. The difference is how scenes are made. Instead of one hand-built still per beat, scenes are assembled from a reusable library of fictional product screens.

Choose this route when:

- the video demonstrates product workflows rather than abstract claims;
- several videos share screens, people and records;
- the real interface cannot or should not be shown (real customer or patient data, an unfinished UI, a development environment).

## 1. Build a screen library first

- Design fictional, simplified versions of the product screens in one design system: shell, navigation, cards, rows, status labels, charts and timelines. Aim for simpler and clearer than the real product.
- Give every element you will animate a stable ID. Keep layers separable. Define explicit before and after states (poses) for every change a video needs, for example "review needed" to "review saved".
- Mark every product screen as fictional (for example "Demo data"). Use invented records only, and never capture or copy the real product.
- Export the chosen states as a self-contained pack (a browser script, PNG previews and a manifest of layer IDs) so each video mounts the library instead of copying screens. Regenerate packs to pick up library changes.
- Keep a requirements document that maps each video's scenes to the states they need and the source behind each label.
- Get the user's agreement on the library's look before animating videos. Approved library states then serve as the approved stills for every video in the series.

## 2. Brief each video

Write the brief as in `ToCreateExplainerVideoSkill` step 1, plus:

- **Where it plays.** For example a website section, the homepage hero, or a stand-alone file. Website cuts usually end without a baked-in URL or call to action, because the page provides its own.
- **Approved claims, copied exactly**, with the source of each. Add no other numbers or results.
- **Continuity.** List which people and records appear in other videos of the series, and their states. A new video must agree with the existing ones. Check those videos before changing anyone's program, status or outcome.

## 3. Plan scenes

Use one point per scene, at about 5-12 seconds each. For each scene, name:

- the library state or states it uses;
- the visible change that proves the point;
- the narration line;
- a short on-screen headline that supports the narration without repeating it.

Apply the public-facing writing rules (`PublicFacingWritingContextPrompt`) to every headline and line.

## 4. Animate from the library

The video page mounts the pack once. On every frame, it shows the right state, adjusts layers and moves rows from the absolute frame time, keeping the scene contract (`window.__ready`, `window.__duration`, `window.__seek(t)` as a pure function of time).

Rules:

- Rows or cards that change places stay complete: full width, with all their details. The moving element slides over the others as a raised card. Never clip, shrink or hide the others to make room.
- Use camera push-ins and dimming so small interface text is readable at video size.
- Outgoing text never overlaps incoming content, and nothing holds completely still for more than about 4 seconds.
- Show only state changes the sources support. For example, a met threshold is one requirement met, not overall readiness. Show a held example beside a ready one rather than implying that one condition is sufficient.
- Set the library state on every seek, even while it is hidden, and assign classes outright (`el.className = ...`) rather than toggling them. Otherwise a frame depends on seek history.
- Avoid labels that collide with people's identifiers. For example, "Plan B" next to "Patient B" reads as the same thing.

## 5. Narration and captions

Follow `ToNarrateExplainerVideoSkill`:

- one clip per line, measured before scheduling;
- acronyms and numbers spelled out for the voice;
- clips committed with the project.

For website players, also build a WebVTT caption file from the same cue plan.

## 6. Check

Run `ToQualityCheckExplainerVideoSkill`, plus these checks that matter for library-built videos:

- **Every-frame layout check against the live page.** No text outside the frame or overlapping other text. Treat zero opacity, clipping and paint order as "not visible", so a hidden or clipped element cannot pass.
- **Story checks at key frames.** The intended states appear at the right moments, for example "held" and "ready" shown together, and no frame shows "ready" while a check is unfinished.
- **Reverse-seek consistency.** Sampled frames give the same page in reverse order.
- **Negative controls.** When a check is added because of a past defect, also prove that it fails against the old defect.
- **Motion.** Inspect native-size frames at the start, middle and end of every move.
- **Decode.** A full error-fatal decode of the final file.
- **Watch and listen.** A person watches and listens to the whole video before public use. Automated transcription is a supplement, not a substitute.

## 7. Deliver, save and share

- **Never overwrite a delivered version.** Write each revision to a new folder (`-v2`, `-v3`) and keep the earlier ones.
- **Commit the exact source:** video page and timeline, production and check scripts, narration plan, voice clips and caption source. Include a README with the scene table, sources, the rebuild command and a dated history entry for every revision.
- **Prove the commit is complete** by rebuilding from a clean checkout and matching the delivered file's hash, or its decoded video and audio stream hashes. A video whose source is not committed cannot be upgraded later.
- **Keep a `METHODOLOGY.md`** in the video repository describing the series' method:
  - the library and how to export it;
  - the continuity rules;
  - the approved claims;
  - the checks;
  - the current set of videos with their source folders and hashes.

  Share it with the source packages wherever the team reviews videos, so another person can continue the series.

## 8. Hand work to another session

A good assignment states:

- the goal and where the video plays;
- the brief items above;
- which existing video to match (watch it and read its source first);
- the library states to use;
- the continuity rules;
- new version folder names and the source folder to commit;
- the checks;
- that nothing is published.

Ask for one consolidated report covering file paths and hashes, the commit, the exact narration script, the scenes, frames to inspect and limitations.
