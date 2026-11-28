# Skills/VisualStudio/Actions.pts

Purpose
- Contains executable Visual Studio skill actions for build, launch, deploy, and related developer workflow operations.
- Keeps general Visual Studio operational actions in one skill surface.

Key actions
- `ToBuildDotNetProject`
- `ToRunDotNetTests`
- `ToPublishDotNetProject`
- `ToBuildVisualStudioSolutionFromBuildProfile`
- `ToBuildVisualStudioSolution`
- `ToLaunchRunProfile`
- `ToApplyDeployProfile`
- `ToUpdateDllsForSolution`

Notes
- Solution-to-ontology serialization wrappers now live in `VisualStudioOntologyGenerator.pts` so `Actions.pts` stays focused on general Visual Studio operations.
- Dotnet build, test, and publish actions delegate to `DotNetProjects` and return bounded diagnostic output instead of full CLI transcripts.

## 2026-11-25 — Move developer action source intact
- Moved byte-identical from buffaly-development at 20cc97cb503cd3d78068cc2cd84f3b1301ca134e with existing companion. Preserve ToBuildDotNetProject/ToRunDotNetTests/ToPublishDotNetProject and every other action/parameter; DotNetProjects and Development.Common remain the C# owners, core Process the execution owner.
- Validation: source hash equality and destination build; owner import/path/resource-control regressions pass within 145 passed/two skipped; isolated payload staging succeeds. Complete skill bodies and all .NET launch/lifecycle scenarios were not rerun; no deployment.
