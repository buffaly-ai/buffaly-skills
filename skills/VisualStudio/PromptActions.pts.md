# PromptActions.pts Change Notes

## 2026-04-11
- Moved solution-specific and environment-specific prompt workflows out of `Skills/VisualStudio` into personal solution slices and development-environment nodes.
- Left only the reusable `ToPublishDllsToDeployOnBuildSkill` prompt in the Visual Studio skill.

## 2026-04-06
- Added prompt action ToLaunchTailscaleBuffalySessionsWebDevelopmentSiteSkill with prompt asset LaunchTailscaleBuffalySessionsWebDevelopmentSite.prompt.md.
- Both actions are scoped to Visual Studio source-run development websites and explicitly return the working Tailscale HTTPS URLs rather than IIS aliases or intermediate HTTP redirect ports.
## 2026-04-07
- Removed the misleading infinitive phrase `to deploy buffaly to buffaly web server` from `ToDeployBuffalyAgentToBuffalyWebServerSkill`.
- Added prompt action `ToDeployBuffalyWebsiteToProductionBuffalyServerSkill` with prompt asset `DeployBuffalyWebsiteToProductionBuffalyServer.prompt.md`.
- The new prompt action is specific to Buffaly.Web deployment to `buffa.ly` and excludes Creator deployment sequencing.


## 2026-11-25 — Preserve optional skill companion during relocation
- Moved the currently empty PromptActions.pts and complete history from buffaly-development at 20cc97cb503cd3d78068cc2cd84f3b1301ca134e; historical entries above are not a claim of currently declared prompt actions. No prompt, source-body or runtime behavior edit.
- Validation: SHA-256 parity, owning project Release build and skill package staging passed. Existing import/path regression suite passes; no installed skill activation or full prompt workflow run.
