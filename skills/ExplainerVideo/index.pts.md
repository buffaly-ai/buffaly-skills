# Skills/ExplainerVideo/index.pts - history

## 2026-11-29 - Created

**What changed.** New skill package `ExplainerVideo`. `index.pts` declares:

- `ExplainerVideoSkillAction : OpsAction`, the skill's action root.
- `ExplainerVideoSkill : SkillEntity` with `ActionRoot = ExplainerVideoSkillAction`. The first draft also inherited `CoreEntity`; lazy sidecar validation failed with "Type Of is not found: CoreEntity" because `CoreEntity` is not visible in a lazily loaded module, so it was removed, matching most other lazy skills.
- Four prompt actions (`PromptAction, ExplainerVideoSkillAction`, `SkillKind = "prompt"`, version 1.0.0), each bound to a prompt under `Prompts/`:
  - `ToCreateExplainerVideoSkill` -> `CreateExplainerVideo.prompt.md` (end-to-end workflow)
  - `ToDefineExplainerVideoLookSkill` -> `DefineExplainerVideoLook.prompt.md` (look guide)
  - `ToNarrateExplainerVideoSkill` -> `NarrateExplainerVideo.prompt.md` (script, TTS, timing, mix)
  - `ToQualityCheckExplainerVideoSkill` -> `QualityCheckExplainerVideo.prompt.md` (release checks)

The package also contains `SKILL.md` and the runnable `starter/` project (HTML stills, `film.js` timeline, puppeteer-core capture, narration mix script, sample voice lines).

**Why.** A teammate wanted to make short narrated explainer videos like an earlier internal product film without being locked into that film's style. The workflow generalises that production method (approved HTML stills, a time-pure timeline, frame-accurate QA, TTS narration) and makes the look a per-video decision.

**How it was authored.** Prototypes were written with `ToInsertOrUpdatePrototypeDefinition` (action root, skill entity) and `ToUpsertPromptActionArtifacts` (prompt actions with their prompt files). It was first authored as a local skill and registered through a personal lazy include.

**Validation.**

- Starter run end to end in a clean copy: `npm install` (exit 0), `shoot.mjs` (3 stills, no warnings), contact sheets, silent render (1920x1080, 30/1 fps, 600 frames, 20.000 s), three OpenAI `tts-1-hd`/`nova` lines, `mix-narration.ps1` (all lines `ok`, -17.4 LUFS, true peak -4.5 dBFS).
- Beat-to-still PSNR 53.3 / 62.2 / 54.4 dB.
- Visual review via `ToAskModelViaBuffalyRuntime` (provider `openai`) found a ~0.2 s empty-stage gap at both changes of beat and a 3.6 s hook hold. `film.js` was fixed (exit and stage fade in the first half of the overlap, entrances from 0.35 s, new `emphasize` helper); re-review showed at most one empty cell per transition.
- Lazy sidecar `index.pts.lazy.json` generated with all six prototypes and no diagnostics. After a runtime reload, semantic search for "to create an explainer video" returned the four actions as the top four results.

**Limitations.** Not yet tested on a second machine, or with a vertical (1080x1920) format. `ToTranscribeAudioArtifact` returned HTTP 404 during authoring, so the narration prompt gives a silencedetect-plus-listening fallback.

## 2026-11-29 - Moved to buffaly-skills as a shared package

**What changed.** The source of truth moved to `buffaly-skills/skills/ExplainerVideo`, published through the extension catalog entry `ExplainerVideo` (Type Skill, auto-patch, not a default-publish package). Removed the infinitive phrase that named the internal example film, and replaced references to that film in `SKILL.md`, `CreateExplainerVideo.prompt.md`, `DefineExplainerVideoLook.prompt.md`, `QualityCheckExplainerVideo.prompt.md` and `starter/look/LOOK.md` with neutral descriptions. Prototype names, signatures and prompt paths are unchanged.

**Why.** So other Buffaly installations can install the skill from the skill directory. The internal film is not available to outside readers, so naming it gave no useful guidance.

**Validation.** `ToGenerateLazySkillIndex` regenerated the sidecar: six prototypes, no diagnostics. Copy hashes matched the previous source exactly before this history update. Canonical one-package Local dry run `20261129132842-515111a2` succeeded: WouldReconcile PackageChanged, proposed version 0.1.0, no warnings.
## 2026-11-29 - Layout check measures drawn text against clipping ancestors
- Code review of 91667f7 (P2) found that `starter/tools/shoot.mjs` skipped elements without direct text and compared only each element's own border box with the frame. Text clipped by a containing card (for example a text-only span inside a fixed-height `overflow:hidden` box) and unbroken strings overflowing a visible-overflow block were reported as ok, so `npm run stills` passed exactly the copy it is meant to reject.
- The check now walks every visible text node, measures each word with Range client rects, and tests those rects against the frame and every clipping ancestor, including the text's own element. The ancestor walk follows the containing-block chain, so absolutely positioned text skips non-positioned ancestors and fixed text skips ancestors without transform, filter or contain. Exit code 2 on any warning is unchanged.
- Validation: in a copied starter after `npm install`, fixtures for a clipped span, an off-frame unbroken string, an absolute child inside a positioned clipping box and a self-clipping paragraph each produce a warning and exit 2; an ordinary card, an absolute child escaping a non-positioned box and tight wrapped text pass. The previous checker reported all of those fixtures ok. The three starter stills still pass (exit 0).
## 2026-11-29 - Layout check compares text and clipping boxes in one coordinate space

- Code review P2 on 2cb9796 and a08ac37 found that `starter/tools/shoot.mjs` built each clipping edge by adding untransformed `clientWidth`, `clientHeight`, `clientLeft` and `clientTop` to the transformed viewport `getBoundingClientRect()` origin. A scaled or rotated card or camera wrapper therefore produced the wrong edges:
  - Scaling up raised false warnings (exit 2) on valid stills.
  - Scaling down let genuinely clipped words pass.
- **How the check works now:**
  - `measureLayout` runs in the page. It temporarily sets every transformed element to the identity matrix and the individual `translate`, `rotate`, `scale` and `offset-path` properties to `none`. Transforms do not affect layout, and the identity matrix keeps each element's containing block and stacking context.
  - In that state it records each word's Range rects relative to its nearest non-inline host box, plus each host's and clipper's border-box size and padding box (taken from computed borders). It then restores the original inline styles and scroll position.
  - `findLayoutIssues` reads each measured element's on-screen border quad through DevTools (`ElementHandle.boxModel()`) and builds a projective map from local box to screen (`boxToQuad`). This is exact for 2D transforms and planar perspective.
  - Each word's corners are mapped to the screen for the frame test, and into each clipper's local space (`invert3`) for the padding-box test. The one-pixel slack is applied in screen pixels.
- **Unchanged:** the containing-block ancestor walk, the message text and exit code 2.
- **Validation** (temporary harness in `data/temp/shoot-review2` with puppeteer-core 25.19, Chrome headless). Both the new checker and the previous HEAD version were run over 18 fixtures:
  - Scale-up clipper: new ok; old falsely warned.
  - Scale-down clipped text: new warns; old passed it.
  - Camera-scaled wrapper with text at the clipper edge: new ok; old falsely warned.
  - Same result from both: rotated ok and rotated clipped, perspective ok and perspective clipped, scaled text off the frame, unscaled in-frame control, and scaled text inside a clipper.
  - Regression cases all unchanged: clip-span, long-string, abs-inside and self-clip warn; ok, abs-escape and wrap-tight pass.
  - The starter stills pass with exit 0.
  - New and old screenshots of all 18 fixtures are byte-identical, so the temporary neutralization does not change the rendered PNGs.
- **Limitations:** clipping by `clip-path`, masks or `contain: paint` without overflow is still not checked. A page scrolled away from its origin is outside the supported still format.

## 2026-12-13 - Product-UI video series method

**What changed.**

- Added the fifth prompt action, `ToCreateProductUiExplainerVideoSkill` (`PromptAction, ExplainerVideoSkillAction`, version 1.0.0). It points to the new `Prompts/CreateProductUiExplainerVideo.prompt.md`. Its five infinitive phrases cover product-UI videos, mockup-screen demos, consistent series, upgrading an existing video, and documenting the method.
- **`CreateExplainerVideo.prompt.md`:**
  - links the new action from Related actions;
  - in Delivery, requires a rebuild from a clean checkout to prove the committed source;
  - writes revisions to versioned folders instead of overwriting.
- **`NarrateExplainerVideo.prompt.md`:** adds step 7, Captions (WebVTT from the narration plan).
- **`QualityCheckExplainerVideo.prompt.md`:** adds check 9, a full error-fatal decode plus forward and reverse seek consistency.
- **`SKILL.md`:** lists the new action.

The existing prototype names, signatures and prompt paths are unchanged.

**Why.** Matt asked for the method behind a series of product videos to be shareable with another user. Those videos were built from a reusable library of fictional product screens rather than per-beat stills. Review of that series against this skill found several things the skill did not describe:

- the screen-library approach;
- continuity across videos;
- website cuts without a baked-in call to action;
- captions;
- every-frame, reverse-seek and negative-control checks;
- versioned delivery;
- the need to commit source and prove a rebuild. Two delivered videos had no committed source.

The new prompt states these in general terms, with no internal product or film names.

**How it was authored.** The files were edited directly in the owning source, `buffaly-skills/skills/ExplainerVideo`, which the extension publishing catalog names as this package's source directory. The typed prompt-action authoring tool writes only to the active project, not to this repository. The lazy sidecar was regenerated with `ToGenerateLazySkillSidecar` in an isolated temporary validation project containing `Imports.pts`, `Annotations.pts`, `Core/` and this skill. The skill was deliberately not included eagerly in that project; when it was, the generator reported that the module contributed no prototypes.

**Validation.**

- The sidecar generation succeeded: seven prototypes (the six existing ones plus `ToCreateProductUiExplainerVideoSkill`) and no diagnostics. The generator's current format prefixes each action description with one of its phrases.
- `scripts/Test-ExtensionPackage.ps1 -PackageName ExplainerVideo` passed.
- The one-package catalog dry run proposed version 0.1.3.
- The first edit attempt was lost: a publish attempt was refused because the package path had uncommitted changes, and afterwards the working tree was found reset. The same changes were re-applied and committed before publishing.
