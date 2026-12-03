# SkillDirectory/index.pts

## 2026-12-03 Worker-safe official directory operations

- Replaced same-runtime JsonWs calls for search, detail, preview and install with the typed `ProtoScriptCapabilityInspection` adapters.
- The public action identities and parameters are unchanged. Validation, official-source selection, hashes, replacement rules, enablement and receipts remain owned by `SkillDirectoryService`.
- Package-directory operations still use their existing boundary; this change does not weaken external installation API authentication or workspace isolation.

## 2026-08-07 Lazy sidecar generation and skill publication

- Added `ToGenerateLazySkillIndex` as the independently callable validation/generation operation. `writeSidecar=false` performs a non-mutating compile check; `writeSidecar=true` writes `index.pts.lazy.json` only after successful validation.
- Added `ToPreviewPublishSkillToBuffalySkillRepository` and `ToPublishSkillToBuffalySkillRepository` as separate repository-publication operations with explicit replace, commit, and push choices.
- These actions call the typed SkillManagement facade in-process. They do not guess JsonWs routes or duplicate compiler/publisher behavior in ProtoScript.
- Generation, publication, package installation, and runtime reset remain separate lifecycle steps. Publishing does not install a package, and resetting a runtime does not generate a sidecar.
- Added module-local assembly-name references/imports for SkillManagement and JsonWsHelper so strict lazy compilation does not depend on the normal OpsAgent `Imports.pts` closure.

## 2026-07-22 Installed extension update actions

- Added package-directory actions that belong to the existing Skill Management/Skill Directory surface rather than Extension Publishing: `ToPreviewInstalledBuffalyExtensionUpdates`, `ToUpdateInstalledBuffalyExtensions`, `ToPreviewBuffalyExtensionProfileUpdate`, and `ToUpdateBuffalyExtensionProfile`.
- These actions call `Buffaly.Agent.SkillManagement.PackageDirectoryService` through internal JsonWs and reuse existing package receipts, source selection, profile, and pre-start lifecycle rules.
- `ToUpdateInstalledBuffalyExtensions` is the executable agent route for natural-language requests like "update all installed Buffaly extensions"; callers should use `dryRun=true` first and set `allowPreStartInstall=true` only during a controlled stopped-instance update.

## Purpose
Defines the OpsAgent SkillDirectory skill and thin ProtoScript actions for official remote skill directory operations.

## Design
- Reuses the existing `Buffaly.Agent.SkillManagement.SkillDirectoryService` JsonWs service as the source of truth.
- Keeps ProtoScript as pass-through glue only: search/list, get/detail, preview install, and explicit install.
- Does not duplicate package validation, DLL support, replacement rules, or enablement behavior; those remain in the SkillManagement C# service.

## Validation
- 2026-06-01: `ToCompileProtoScriptProject` succeeded after adding this skill.
- 2026-06-01: Semantic discovery found `ToSearchBuffalySkillDirectory`, `ToGetBuffalySkillDirectoryEntry`, `ToPreviewBuffalySkillDirectoryInstall`, and `ToInstallBuffalySkillFromDirectory`.
- 2026-06-01: Staging SkillManagement JsonWs service listed official skills, previewed `TailscaleExposure`, and installed it into the staging OpsAgent Skills folder without enabling/executing it.

## 2026-12-03 — Worker-safe batch validation receipt (review correction)
- This entry fills the validation omission for the search/get/preview/install adapter change; no further ProtoScript behavior was changed during review correction.
- Original source-session validation: SkillManagement and agent-web builds passed; 19 caller/directory, 32 external-auth/workspace and 26 fake-sender tests passed. A separate source-linked preview against Matt's project found Remote Aws 0.1.0 installable with zero writes (Aws directory absent before and after). These were implementation results, not independent review reruns or live canonical action acceptance.
- Fresh correction validation: serial Debug test build and combined focused suite passed 79/79, zero failures/skips, including SkillDirectory lightweight module compilation and two baseline envelope compatibility tests. Existing dependency/analyzer warnings remain.
- Boundaries not validated as installed: staging Build 1710 apply was blocked by its empty operation-level validation-evidence path; Matt's live wrappers remained unchanged and returned 401. No install/enable receipt, deployment, real AWS command or Matt restart was performed in this correction. June staging results above do not validate the December change.
