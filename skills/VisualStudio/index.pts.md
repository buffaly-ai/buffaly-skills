# Skills/VisualStudio/index.pts

Purpose
- Registers the reusable Visual Studio skill action root and includes the generic Visual Studio action, solution, generator, and prompt files.

Includes
- `Actions.pts`
- `VisualStudioOntologyGenerator.pts`
- `PromptActions.pts`

## Register DotNet action prototypes in lazy module manifest (2026-08-15)
- Added `ToBuildDotNetProject`, `ToRunDotNetTests`, and `ToPublishDotNetProject` to `index.pts.lazy.json`.
- Live staging acceptance showed that the actions compiled and were installed but could not be discovered or invoked because the lazy loader had no prototype-to-module mapping.

## 2026-11-25 — Move complete optional developer skill to its source owner
- Preserved byte-identical source/lazy manifest and this history from buffaly-development at 20cc97cb503cd3d78068cc2cd84f3b1301ca134e. VisualStudioSkill/action roots, imports and includes are unchanged; CoreIntegrationTests.props explicitly composes the skill into full-runtime fixtures, not production core startup.
- Validation: source parity, destination Release build, real import compilation/path guards within 145 passed/two skipped; isolated VisualStudio skill payload includes facade plus Development.Common. No installed runtime edits/activation, publication or fresh complete skill-body execution claimed.
