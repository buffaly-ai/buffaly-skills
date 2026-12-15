# index.pts Change History

## Rename Inter-Session Send And Cap Queue Admission (2026-09-11)
- Renamed the append-only public action from `ToSendToSession` to `ToQueueMessageToSession`; removed send/deliver semantic phrases so its future-turn behavior is unambiguous.
- Inter-session queue actions now request a strict maximum of two pending messages. The authoritative target rejects a third new row without mutation and directs callers to replace a pending latest-value message or use active steering.
- Queue receipts expose `Accepted` and `Message`; latest-value replacement remains admissible at the cap.

## Make Queued Delivery Explicit And Observable (2026-09-07)
- Replaced the misleading `ToUpdateSessionStatus` name with `ToQueueLatestSessionMessage`, which explicitly documents that it queues a next-turn input while replacing a still-pending row for the same stable source queue key.
- `ToQueueMessageToSession` and queue-latest receipts now report canonical `QueuedCount` alongside QueueItemId and MessageKey.
- Added read-only queue inspection, targeted removal, and explicit destructive clear-all actions over the canonical queue APIs. Clear-all guidance requires inspection and explicit authorization.

## Separate Queued Send From Active Steering (2026-09-06)
- Clarified `ToQueueMessageToSession` as queue acceptance only: it persists one later input, does not wait for execution/completion, cannot interrupt an active model turn, and must not be repeated as pseudo-steering.
- Added `ToSteerActiveSession` with an `ActiveSessionSteerResult` receipt. It is active-turn-only and never creates, starts, resumes, or queues an idle/unloaded target.
- Import `ActiveSessionSteerResult` explicitly so clean worker compilation can resolve the public action return type.
- Kept both actions as thin ProtoScript wrappers over the shared typed session service contract.

## Define Canonical Turn Paging Semantics (2026-08-22)
- Clarified that recent turns are the newest canonical turns returned chronologically for display.
- Defined `skipTurns` as a newest-edge turn offset and documented exhaustive continuation by increasing it by the returned turn count.
- Defined `HasMore` as older canonical turns remaining, not message rows or cursor state.

## Preserve Cross-Session Sender Identity (2026-07-22)
- Updated `ToQueueMessageToSession` to pass `_opsAgent` into the typed session facade so queued instructions carry authoritative source-session and agent identity.
- Kept the ProtoScript action as thin glue; persistence and validation remain in the C# contracts and services.

## Add Persisted Recent Session Inventory (2026-07-20)
- Added `ToListRecentSessions(maxCount, skip)` as the general Session Management action for persisted recent-session discovery.
- Returns canonical `SessionInfo` rows with `ParentSessionKey` and activity metadata so callers can classify top-level and child sessions without per-session probing.
- Kept `ToListActiveSessions` unchanged for runtime-only inventory.

## Rename Session Message Lookup Inputs To MessageKey (2026-04-12)
- Updated `ToGetSessionAssistantMessageMarkdown` and `ToExportSessionAssistantMessageMarkdownToDisk` to use `messageKey` terminology in descriptions, infinitive phrases, and parameter names.
- Design Decision: session-message lookup skills now match the canonical Buffaly message identity contract instead of teaching obsolete `messageId` naming.

## Route Child Session Creation Through SessionTools Service Facade (2026-04-15)
- Updated `ToCreateBuffalyChildSession` to call `SessionTools.CreateBuffalyChildSessionTool(...)` directly without requiring `_opsAgent`.
- Design Decision: child-session creation now routes through the authoritative C# service path instead of keeping a ProtoScript-only runtime-host dependency for this flow.

## Move Supervisory Callback Action To Dedicated Level2Watcher Skill (2026-04-15)
- Removed `ToDispatchSupervisoryEvent` from the session-management skill.
- Design Decision: supervisory callback digestion is watcher-specific behavior and should not live under generic session-management actions.

## Remove Remaining Watcher-Only Actions From SessionManagement (2026-04-15)
- Removed observed-session helpers and Level1 supervisory artifact actions from the session-management skill.
- Design Decision: watcher-only actions now live under the dedicated `Level2Watcher` skill, leaving session-management focused on generic session operations.

## Collapse User-State Reads To One Session-Key-Based Action (2026-04-15)
- Replaced the old per-key and current-session user-state actions with a single `ToGetUserState(sessionKey)` action.
- Design Decision: the session-management surface now exposes one full user-state read path keyed only by session key instead of redundant wrapper actions around key-by-key lookup.

## Align Create Session Action To Worker-Aware Agent Status Contract (2026-04-15)
- Changed `ToCreateBuffalySession` to return `AgentStatusContract` instead of `BuffalyAgent`.
- Design Decision: create-session now follows the worker-aware host service contract exposed by `SessionTools.CreateBuffalySessionTool(...)` instead of returning an in-process runtime object that cannot represent remote worker ownership.

## Mirror Full SessionTools Surface In SessionManagement Wrappers (2026-04-15)
- Added the missing host-contract imports required by the SessionManagement wrappers for queued inputs, evaluate responses, and active-session info rows.
- Design Decision: the SessionManagement ProtoScript surface now fully mirrors the current public `SessionTools.cs` API with thin pass-through wrappers and no ProtoScript-side normalization or validation.

## Correct Host Type Import Alias In SessionManagement (2026-04-15)
- Changed SessionManagement host-type imports from the stale `Buffaly.Agent.Tools` alias to `Buffaly.Agent.Host`.
- Design Decision: host contracts now resolve through the authoritative host assembly alias instead of an obsolete tools alias.

## Delegate Session Event Handler Wrappers Through BuffalyAgentService (2026-04-15)
- Changed session event-handler wrappers to call `BuffalyAgentService` directly and removed ProtoScript-side event-type default injection.
- Design Decision: SessionManagement now defers event-handler contract behavior to the authoritative host service instead of adding local wrapper defaults.

## Remove ProtoScript Session Event Handler Wrappers (2026-04-15)
- Removed the old session event-handler registration and enable/disable wrappers from SessionManagement.
- Design Decision: OpsAgent no longer keeps ProtoScript-side session event wrapper patterns in this skill surface.

## Add Child Session Reuse Guidance And Lookup Tool (2026-04-16)
- Updated `ToCreateBuffalySession` and `ToCreateBuffalyChildSession` descriptions to explicitly prefer reusing an existing session instead of creating duplicate sibling sessions.
- Added `ToGetChildSessions` as a thin wrapper over `SessionTools.GetChildSessionsTool(...)` so agents can inspect existing child sessions before creating another one.
- Design Decision: session creation guidance should steer agents toward reuse-first behavior, while child-session discovery should use the exact same canonical session-status contract already used by create and status actions.

## Remove MaxCount From Child Session Wrapper (2026-04-16)
- Removed the `maxCount` parameter from `ToGetChildSessions` and its description.
- Design Decision: the ProtoScript wrapper should match the simplified child-session tool contract and not expose a fake count knob.

## Remove Provider-Sensitive ProtoScript Markdown/File Export And Activity Scan Wrappers (2026-04-16)
- Removed ToWriteMarkdownStringRefToDisk, ToExportSessionAssistantMessageMarkdownToDisk, and ToGetSessionKeysActiveSinceUtc from OpsAgent SessionManagement.
- Design Decision: these wrappers either had no meaningful in-project callers or embedded file-store assumptions / local disk behavior that do not hold for SQL-backed session providers. Provider-sensitive session operations should live in canonical C# tools instead of ProtoScript wrappers.

## Align SessionManagement Wrapper Return Types To SessionTools Contracts (2026-04-16)
- Changed the create, queue-send, send-and-wait, status, and active-session wrappers to return `SessionStatusResult`, `QueuedInputResult`, and `List<SessionStatusResult>` to match `SessionTools`.
- Design Decision: SessionManagement must declare the same authoritative ProtoScript return types as the C# tool surface or the watcher callback tool load will skip the file during prototype compilation.

## Add Bounded Session Turn Inspection Wrappers (2026-06-01)
- Added `ToGetMostRecentSessionTurn`, `ToGetRecentSessionTurns`, `ToGetSessionTurnPage`, and `ToGetSessionTurnDetail` as thin wrappers over the new `SessionTools` turn-summary/detail methods.
- Updated the turn actions to call the `SessionTools` facade instead of directly importing/calling `BuffalyAgentTurnService`, keeping ProtoScript as thin glue and preserving C# as the authoritative validation/bounding layer.
- Added progress/result-focused semantic phrases so child-session inspection should prefer the most-recent/recent turn summaries over raw history paging or slow summarization.
- Design Decision: the primary starting point for inspecting a session belongs in SessionManagement because it is used alongside child-session creation, send, wait, and status operations.

## Add Safe Parent Session Setter Wrapper (2026-06-01)
- Imported `SessionParentResult` and added `ToSetBuffalySessionParent(sessionKey, parentSessionKey)` as a thin wrapper over `SessionTools.SetSessionParentTool(...)`.
- Described both parameters as exact existing session keys, not display names, and documented that the tool never creates sessions, rejects self-parenting and parent cycles, and returns both `SessionName` and `ParentSessionName` for clear verification.
- Design Decision: re-parenting an existing session should be a dedicated no-create action instead of overloading the child-session creation tool.

## Expose Optional Turn Detail maxRows (2026-06-04)
- Updated `ToGetSessionTurnDetail` to accept optional `maxRows`, defaulting to 200, and forward it to the C# session tool facade.

## Add Stored-Procedure Backed Message Search Wrappers (2026-06-04)
- Added `ToSearchSessionMessages(search, maxRows)` as a thin wrapper over `SessionTools.SearchSessionMessagesTool(...)`.
- Added `ToSearchSessionFinalAssistantMessages(search, maxRows)` as a thin wrapper over `SessionTools.SearchSessionFinalAssistantMessagesTool(...)`.
- Documented that both wrappers return compact JSON with `MessageID`, `SessionID`, `MessageKey`, `TurnKey`, `SequenceNumber`, `Role`, and `Text`.
- Design Decision: direct session-message search belongs in the existing SessionManagement skill and should expose fixed domain tools rather than generic SQL parameters or the heavier semantic conversation search path.

## Expose Scoped Message Search Escalation (2026-07-31)
- Extended `ToSearchSessionMessages(...)` and `ToSearchSessionFinalAssistantMessages(...)` with `searchScope` and `maxMessageScanCount`, forwarding both to the C# session tools.
- Kept `maxMessageScanCount` defaulted to `0` so omitted counts use the scope-specific default: shallow recent search first, broader deep/all scans only when explicitly requested.
- Design Decision: the ProtoScript skill surface must expose the same recent/deep/all escalation contract as the C# tools so agents can follow `NextSearchSuggestion` without silently repeating the shallow scan.

## Add Targeted Archive/Unarchive Wrappers (2026-06-11)
- Imported `DeleteSessionResultContract` and added `ToArchiveBuffalySession(sessionKey)` as a thin wrapper over `SessionTools.ArchiveSessionTool(...)`.
- Added `ToUnarchiveBuffalySession(sessionKey)` as a thin wrapper over `SessionTools.UnarchiveSessionTool(...)`.
- Design Decision: archive/unarchive should be explicit SessionManagement tools backed by targeted session metadata APIs, not prompt workflows that move folders.

## Remove Send-And-Wait Registration (2026-06-14)
- Removed the `ToSendToSessionAndWait` ProtoScript prototype so SessionManagement only exposes the supported one-way `ToQueueMessageToSession` cross-session send.
- Design decision: cross-session wait semantics are unsupported, and the skill surface should not advertise a tool that now fails fast by design.

## Add Parent-Key And Sibling Session Actions (2026-06-16)
- Added `ToGetBuffalySessionParentKey` with phrases for retrieving a session parent key.
- Added `ToCreateBuffalySiblingSession` with phrases for creating a sibling under the same parent as a source session.
- Design Decision: expose sibling creation as one typed SessionManagement action instead of forcing callers to manually combine runtime-context, create-session, and set-parent tools.

## Keep Offline Ontology Critic Out Of Core SessionManagement (2026-06-20)
- Removed offline ontology critic launcher/import notes from the normal SessionManagement surface.
- Design Decision: offline ontology critic orchestration is owned by the separate `lib/web-modules/OfflineOntologyCritic` package and should not be part of the normal Buffaly agent/session-management surface.

- 2026-07-11 - Clarified ToCreateBuffalyChildSession guidance: child creation does not set models; create/attach first, inspect the provider catalog, then set the child session model with an exact catalog ModelName.

## 2026-09-15 - Simple send versus queue
- Immediate send is ToSendMessageToSession for running or idle targets; deferred queue remains explicit. Removed overly narrow active-only phrases and misleading progress-reporting alias.

## 2026-10-06 — explicit deep search guidance
- Typed parsed upsert revised ToSearchSessionMessages and ToSearchSessionFinalAssistantMessages descriptions: recent0=2500, deeppositivecount required/start10000, deliberate unboundedall and candidate-window coverage.
- Preserved semantic annotations and pass-through signatures/default0/C# owner validation. Authoring serializer reordered Description after method without changing execution.
- Validation: typed authoring parse/upsert succeeded and focused wrapper guidance regression passed in19/19 expanded Release run. Installed ProtoScript execution validation pending.


## 2026-10-18 — Expose existing session metadata name/key search
- Typed parser/upsert updated ToListRecentSessions with optional trailing search, name/key semantic phrases and metadata-first discovery guidance. Coverage explicitly excludes archived sessions/message content; no-match is not exhaustive. Content search retains deliberate recent/deep/all escalation (deep positive limit, start10000) and points identity discovery to metadata first. General and DispatchAgent curated declarations agree.
- Validation: isolated single-thread Release build with real references and BuffalyCopyOutputToRepoDeploy=false passed;14/14 focused tests passed (defaults/invalid bounds/forwarding source contract, parsed general+curated actions, explicit content fallback and prior deep-search regressions). Initial artifact-outside-repository test run had source-root failures; corrected and rerun. Installed staging execution is tracked separately and is not claimed here.

## 2026-10-18 - Preserve exact-arity session discovery callers
- Installed validation found ProtoScript prototype calls require an exact argument count even when defaults are declared. Restored ToListRecentSessions.Execute(maxCount,skip) and the two-argument C# binary signature; retained one validated three-argument metadata owner path for filtered calls.
- Added a separate ToSearchSessionsByNameOrKey(search,maxCount,skip) action to general and DispatchAgent curated surfaces using typed parser/upsert. Content guidance points to it while retaining explicit historical/archive fallback. No compiler, SQL, storage or auth change.
- Added compiler regressions for existing two-argument and new filtered prototype-to-prototype calls; validation results are recorded in the task receipt after execution.
## 2026-10-18 - Final staging acceptance and lazy discovery index
- Exact-source Build1277 (2026.10.18.045606) includes core2050a051f. Isolated Release build passed;16/16 focused regressions passed, including real compiler checks for existing two-argument and new filtered calls. Installed staging execution passed25checks using package-matching binaries and both general/Dispatch action definitions; name/key, paging, miss, bounds, archived exclusion and unchanged deep guards verified with no provider requests or database writes.
- Staging HTTP build identity returned1277; canonical page200/root302. Update wrapper was terminated by the caller's240-second timeout after launch; later same PID45508 was healthy, and read-only doctor passed0failures/3warnings. Do not call that interrupted wrapper a successful completed run.
- Strict generated SessionManagement lazy sidecar was stale and omitted the new action. Regenerated32prototypes through LazySkillIndexGenerator using copied owning skill/CoreLite and original CoreOntology roots with installed1277 references. Generated index.pts.lazy.json now maps ToSearchSessionsByNameOrKey and both semantic phrases; no hand editing generated output. Source-side generated index is the only new behavioral payload in this batch; packaged Skill delivery/installed parity tracked in the session report.
- Controlled staging samples: metadata tool54.8–379.9ms versus bounded10k-candidate content910.7–948.0ms. Three direct stored-procedure samples recorded4523vs69364–69373logical reads and31–44vs875–906msCPU. Different search semantics and small staging cohort; no claim all historical118seconds disappear.

## 2026-11-18 — Explicit support-request summaries and source discovery signature
ToSendMessageToSession forwards optional presentationTitle/presentationSummary/requestedAction/owner/scope to canonical native steering; all omitted preserves ordinary sends, partial fields fail, full instruction/evidence stays unchanged and summary grants no authority. Curated dispatcher declaration matches. Scoped source patch used instead of active-root authoring, avoiding installed edits.
Validation: actual general/curated definitions parsed and compiled with explicit seven-argument prototype callers against new native facade in disposable projects (focused Release selection24/24). No former-arity in-repository prototype callers found. Canonical LazySkillIndexGenerator compiled the complete copied SessionManagement module against actual source CoreLite/RootOntologyBindings/SharedOntology and current Release native dependencies, contributed32prototypes with zero diagnostics, and regenerated index.pts.lazy.json. Only generated send ActionSignatures changed; no hand-edited output. No installed activation, sessions or sends.

## 2026-12-06 - Explain coordinated waiting after send admission
- Appended the approved one-sentence ToSendMessageToSession guidance: continue independent work or use an available bounded waiting operation rather than repeat waiting commentary. Signature, admission semantics, permission boundary and ordinary routing remain unchanged.
- Active-root authoring cannot target this owning core checkout, so a scoped source patch was used instead of editing the installed skill. Canonical LazySkillIndexGenerator compiled all32prototypes with zero diagnostics and regenerated index.pts.lazy.json; no generated output was hand-edited. The offline lightweight compiler preserves source phrase declarations in ActionInfinitivePhrases while its generated ActionDescriptions omit prior runtime-populated phrase prefixes; callable signatures and module ownership remain unchanged.
- Validation: final serial Release selected suite276/276 passed, including agreement of source description and regenerated lazy discovery. Generator fixtures used no semantic database writes and were removed from the checkout. Installed verification is tracked separately.

## 2026-12-15 - Show the contribution in the shared timeline
Expose messageSummary on send, queue and latest-only tools. Instruct senders to describe the useful result, not repeat routing boilerplate. Regenerated index.pts.lazy.json signatures and descriptions with LazySkillIndexGenerator.
Validation: 90 targeted Release tests, 192 hybrid tests, timeline-card and focused DOM suites passed. Chrome checked both states locally and a 320px row. Broader dispatch prompt composition failed also with unchanged baseline prompt inputs. No deployed or live provider verification.
