# BuffalyCapabilityInspection index.pts Change History

## 2026-12-03 - Worker-safe installed skill and tool inventory

- Changed `ToListInstalledCapabilitySkills` and `ToListInstalledCapabilityTools` to call the shared typed SkillManagement projection directly instead of sending a worker token to agent-web HTTP.
- Preserved action identities, filters, limits and secret-safe JSON output. Web/API callers continue through their authenticated service facade.

## 2026-08-02 - Restore general OpsAgent lazy ownership

- Restored the generated lazy ownership sidecar after the Dispatch profile was redesigned around independent CoreLite contracts.
- General OpsAgent may now discover and explicitly activate Capability Inspection without compiling it at startup; specialized profiles must own any eager contracts they require.

## 2026-08-01 - Keep profile-root contracts eager

- Removed the lazy sidecar because eager DispatchTree profile roots inherit from `BuffalyCapabilityInspectionSkillAction` and `BuffalyCapabilityInspectionSkill` during startup compilation.
- Capability Inspection must remain eager until those profile-root overlays are redesigned so package materialization cannot emit an invalid lazy include.

## 2026-06-10 - Direct prompt-action inspection

- Changed `ToListInstalledCapabilityPromptActions` to call `ProtoScriptCapabilityInspection.ListInstalledCapabilityPromptActions(...)` directly.
- Added `ToInventorySkillIncludeModes` as a read-only semantic action backed by the in-process capability-inspection service.
- Removed the worker-to-agent-web JsonWs dependency for prompt-action capability inspection.
- This prevents wrong web base URL failures such as IIS `localhost:80` 404s during prompt-skill update workflows.

## 2026-12-03 — Worker-safe inventory validation receipt (review correction)
- Records actual validation for the changed installed-skill/tool adapters; review correction changes only this companion, not the ProtoScript actions.
- Original source-session runs: SkillManagement/agent-web builds succeeded; 19 caller/directory, 32 external-auth/workspace, and 26 fake-sender tests passed. A separate source-linked probe against Matt's project returned 90 skills, 11 SkillDirectory tools and `SecretsIncluded=false`. Those are source/probe results, not independent review execution or a live installed repair.
- Fresh correction validation: serial Debug test build and combined focused suite passed 79/79 with zero failures/skips, including caller parity, source-adapter checks and two independent prior-envelope tests. SkillDirectory compiled in the lightweight project; BuffalyCapabilityInspection was not independently lazy-compiled. Existing dependency/analyzer warnings remain.
- No installed acceptance: prior staging Build 1710 activation was blocked by its validation-operation evidence record, while Matt's running old wrappers continued to return 401. No deployment/install/enablement, live AWS/SSM execution or Matt restart occurred during this correction.
