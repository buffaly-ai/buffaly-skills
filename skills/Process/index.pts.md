# index.pts Change History

## Fix Working-Directory Action Description Indentation (2026-08-15)
- Replaced two literal `\\t` prefixes with real indentation on the `Description` assignments for the working-directory fast PowerShell actions.
- Validation: the staging ProtoScript Workbench had interpreted the literal prefixes as part of the field name and skipped the Process skill during project compilation.

## Add Fast PowerShell Process Actions (2026-04-21)
- Added `ToExecuteFastPowerShellOperation` and `ToExecuteFastPowerShellOperationWithTimeout` so callers can opt into the in-process PowerShell host for lower startup overhead.
- Added `ToExecuteFastPowerShellOperationInWorkingDirectory` and `ToExecuteFastPowerShellOperationInWorkingDirectoryWithTimeout` to expose the fast path with explicit working-directory control.
- Preserved the existing disallowed Buffaly session HTTP guard on every new action.
- Design Decision: keep the existing external PowerShell actions as the conservative default while exposing the faster path through explicit opt-in action names.

## Update Fast PowerShell Descriptions For Managed Worker Compatibility (2026-06-13)
- Restored the fast PowerShell action descriptions to describe the managed PowerShell compatibility path rather than the retired in-process host implementation.
- Design Decision: preserve existing ProtoScript action names and signatures while making the user-facing contract clear that timeout/kill behavior is now owned by the managed process worker layer.

## Add Runtime UI Event Test Action (2026-06-12)
- Added `ToEmitRuntimeUiEvent` as a thin ProtoScript wrapper over `_opsAgent.EmitRuntimeUiEvent(...)` for Phase 2 bridge validation.
- Design Decision: keep the action under the existing Process skill for immediate validation without adding a new skill registration path; the C# runtime host owns event shaping and websocket routing.

## Streaming Console Output Action (2026-06-13)
- Added `ToExecuteStreamingPowerShellOperationWithTimeout` to run real PowerShell through `SystemOperations.RunPowerShellStreamingToRuntimeUi(...)` and emit live stdout/stderr as `console-output` runtime UI events.
- Design Decision: keep streaming output opt-in for validation and Phase 3 groundwork instead of changing existing process tool behavior unexpectedly.

## Realtime Existing PowerShell Tool Output (2026-06-13)
- Routed the existing command-line, PowerShell, and fast PowerShell action implementations through runtime-UI streaming paths so the normal tool cards can show stdout/stderr in realtime through browser `console-output` events while preserving final captured output.
- Added a small stream-label helper so working-directory scoped tools label the visible console stream with the PowerShell context and working directory.
- Design Decision: make realtime output the default for existing process tools now that Phase 2/3 websocket rendering is available, rather than requiring agents to choose a separate streaming-only action.

## Add Phase 4 Live Tool Input Round Trip Action (2026-06-13)
- Imported shared runtime abstraction contracts for typed live tool input collection and typed runtime UI output.
- Added `ToRunLiveToolInputRoundTripTest`, a real ProtoScript action that emits live output, calls `_opsAgent.CollectLiveToolInput(new LiveToolInputCollectionRequestContract { ... })`, waits for the browser-submitted value, emits follow-up output, and returns the value.

## Use Non-Overloaded Typed Runtime Output Method (2026-06-13)
- Updated `ToRunLiveToolInputRoundTripTest` to call `_opsAgent.EmitRuntimeUiOutput(new RuntimeUiEventOutputContract { ... })` because the existing `_opsAgent.EmitRuntimeUiEvent(string, string)` binding rejected the typed overload.

## Expose Phase 4 Proof Action As Core Tool (2026-06-13)
- Added `CoreAction` to `ToRunLiveToolInputRoundTripTest` so normal Buffaly sessions can discover, load, and call the Phase 4 live input proof action from the visible tool surface. This default-tool exposure was later removed when the core tool surface was narrowed.
- Design Decision: keep the action in the existing Process skill while avoiding default `CoreAction` exposure unless a tool is truly bootstrap capability.

## Make Phase 4 Proof Success Check Value-Based (2026-06-13)
- Changed `ToRunLiveToolInputRoundTripTest` to use the returned `Value` as the success indicator instead of relying on ProtoScript string inequality against `Status`, which incorrectly sent the accepted `submitted` result down the failure branch during staging proof.
- Design Decision: the proof action's acceptance criterion is that ProtoScript resumes with the submitted value, so the branch should key off that value directly.

## Add Multi-Step Live Tool Input Coordination Test (2026-06-14)
- Added `ToRunMultiStepLiveToolInputCoordinationTest`, a real ProtoScript action that performs three sequential `CollectLiveToolInput(...)` calls in one tool invocation.
- The action emits typed runtime UI output after each submitted value and returns a final summary, proving repeated browser input collection/resume/output coordination.

## Add GitHub Auth Visible Output Tool (2026-06-14)
- Added `ToRunGitHubAuthLoginWithVisibleOutput`, a Process skill action that launches `gh auth login` through the streaming PowerShell path and passes one `ProcessToolDisplayOptions` object with `ForceOpenToolWindow = true`.
- Design Decision: use explicit launch-time display intent for auth-code workflows instead of stdout/stderr string detection, and keep display metadata grouped in one object rather than adding more scalar process parameters.

## SSM protection v1 implementation batch
- C5 — shared discoverable action without per-command cwd.
- Implements the approved Server Tools SSM protection design v1; validation and final commit evidence must be recorded at implementation.

## SSM directory v2 implementation
- Literal C:\Temp default/fallback, configurable directory and protected fixed initializer; preserve exact-request approve-once. Implemented approved amendment; validated with focused tests.

## 2026-10-08 — require typed-tool/API discovery before SSM
- Updated Description on ToExecuteProtectedAwsSsmCommand and ToEnsureRemoteSsmTempDirectory through the native ProtoScriptAuthoring upsert service against the canonical Process package source, not an installed package copy. Preserved infinitive phrases, parameters, sender calls and directory/approval semantics.
- Requires ToSearchCandidateActions, signature/contract inspection, appropriate loading, suitable alternative preference and concise evidenced fallback in request/approval context; forbids denial/API-only bypass and grants no execution approval.
- Validation: file parsed (17 prototypes); 9/9 fresh module/schema cases and 34/34 existing SSM safeguard tests passed without real AWS commands. Runtime-schema test uses actual descriptions/signatures with a nonexecuted remote-body fixture; protected sender adapter regression separately passes. Core package/Host delivery and tool re-registration still required; no installed package edits or production restart.

## 2026-10-08 — shorten SSM descriptions after user correction
- Protected command and fixed initializer now carry one concise tool-level preflight paragraph, identical to schema help to prevent duplicate insertion. Native typed upsert preserved phrases, signatures and sender bodies. Detailed workflow stays in SSM-specific skill instructions; core master addition removed.
- Validation: complete canonical file parsed (17 prototypes), 44/44 guidance and safeguard cases passed, bounded changed Host build passed. No installed package edit, remote command, deployment or restart.

## 2026-10-08 — preserve original descriptions first
- Reordered only ToExecuteProtectedAwsSsmCommand and ToEnsureRemoteSsmTempDirectory descriptions through native typed upsert: complete original purpose/parameter/result/approval text first, blank line, concise preflight after. No sender/signature change.
- Validation: 45/45 schema and SSM safeguard tests passed, including exact original text and ordering checks; canonical file parses 17 prototypes. No deployment/restart or remote command.

## 2026-10-08 — brief appended note
- Shortened only appended SSM preflight through typed native upsert; full original descriptions, signatures and sender bodies preserved. 17 prototypes parsed, 45/45 guidance/safeguard tests passed and bounded Host build passed. No remote execution or installed delivery.

## 2026-10-18 — lazy Node test utility declaration
- Imported NodeTestTools and declared include lazy NodeTests/index.pts, preserving existing eager Process actions and their signatures. Node action source and discovery sidecar are in the nested module; no CoreAction/CodingContext startup exposure added.
- Validation: parser accepted the changed index; Utility.Tests26/26 including sidecar-only preactivation discovery and explicit Node wrapper execution. Source-only, no installed-output edits/restarts.


## 2026-11-04 — Canonical owned QA actions replace the learned detached launcher
- Authored `ToLaunchLocalDotNetWebAppForQa`, `ToAcquireLocalDotNetWebAppForQa`, `ToReleaseLocalDotNetWebAppForQa` and `ToRetainLocalDotNetWebAppPreview` through `ProtoScriptPrototypeUpsertTools.InsertOrUpdatePrototypeDefinitionInProject` and typed file-level import helpers against this owning core source. Thin pass-through uses the one C# request/lease contract; no raw .pts editing or installed-copy patch.
- The existing three-string launch signature now selects a built direct-DLL snapshot, Development environment, loopback/rootGET200 readiness and a900-second maximum validation lease. Explicit request supplies profile/environment/isolation/readiness/deadlines. Runtime-finally/Stop/expiry enforce validation cleanup; retention is explicit1..86400seconds and still ends on worker death. Exact cross-worker reuse, unique logs and no unmanaged adoption/termination replace Start-Process/dotnet-run/shared-temp bookkeeping.
- Validation: actual canonical module compiled and invoked launch twice with identical PID/LeaseId, retain across completion and final release through real ProtoScript in `QaLauncherRouteTests`; main selected suite47passed/1Unix-onlyskip. Process owner executable fixtures cover release/reuse/failure/cancellation/death. SKILL.md documents caller migration and lifetime limits. Existing saved session-local definitions are not bulk rewritten; delivery/re-registration is separate, not performed here.

## 2026-11-14 — Approved QA diagnostics and typed lease boundary
- Retain the started process handle through readiness; reused instances open once and verify recorded creation identity plus exact listener ownership. Early exit reports actual exit code/PID and unique stdout/stderr paths. Timeout reports expected URL/status and last HTTP status separately from caller cancellation; original cause survives independent cleanup failures.
- Existing owned-process containment, session authorization, cross-worker reuse, no adoption/restart/build/port changes, validation expiry and retained preview remain intact. Native lease chaining stays Prototype; discoverable ToDescribeLocalDotNetQaLease uses direct existing QaWebAppLease fields and explicitly presents a snapshot, not live status. Launch/acquire help directs token -> formatter -> LeaseId release.
- Prepatch deterministic fixture reproduced vanished-PID diagnostic and TaskCanceled timeout regressions. Postpatch full Process tests27/27; actual registered + canonical route tests7/7 including token-only continuation, independent native-field equality, exit41/logs, wrong type, cross-session release rejection/unrelated lease, exact prior-global restoration and cleanup-fault isolation. Parent review feedback incorporated. TRX in delegated session artifacts/qa-tests. No installed worker/package publication proof or whole-turn savings claim.

## 2026-11-25 — Relocate two optional SSM adapters to Aws skill
- Moved ToExecuteProtectedAwsSsmCommand and ToEnsureRemoteSsmTempDirectory intact to Buffaly.ToolExtensions/Skills/Aws/index.pts, preserving phrases, parameters, descriptions and sender calls; their action root now belongs to AwsSkillAction, derived from ProcessSkillAction. All generic Process execution/approval behavior remains core.
- This is a cross-repository source-only removal/addition; the installed active-root upsert tool cannot express the move. No installed package or lazy cache was edited. The Aws source owns the DLL import so Process no longer requires it at compile/startup.
- Validation: 145 passed/two skipped focused regressions including both real ProtoScript adapters against local CLI, exact-request approval, guidance, denial/cancel/no-send; 34/34 closure checks. No real AWS commands or deployment.

## 2026-12-13 - RI-1.0 on-demand remote interaction

- ToRunGitHubAuthLoginWithVisibleOutput now starts a real console instead of a focused output-only tool. ToOpenOperatorConsole selects a fixed profile. Process module compiled in a CoreLite fixture with the actual CoreAction declaration.
- 36 process tests passed, then both terminal cases passed after adding rebind coverage. Staging acceptance pending.
