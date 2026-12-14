# Package manifest history

## 2026-11-21 — Select OpenAI when creating an accounting conversation
Replace the unrecognized `DefaultProviderName` field with the host profile's canonical `Provider` field, keeping `openai` and every other field, including both project entries. With the old key, a new conversation without a request override uses an unscoped provider catalog and fails if an unrelated source fails. The corrected profile scopes that lookup; an explicitly selected broken provider still fails, and existing sessions are not rewritten. Five focused tests passed against the retained Build 1564 SDK (no database or installed settings writes); production acceptance is separate.

## 2026-10-19 - Register the accounting skill ActionRoot for this profile only
Set PromptContext=IntelligenceFactoryAccountingSkill. Existing host root composition keeps CRM root and adds this skill's accounting ActionRoot; no core registration change. The prior connected UI lacked all nested accounting tools despite callable runtime methods. Actual runtime enumeration now finds12 accounting actions;55/55 tests pass. Other installation/nonadmin profiles unchanged. Live post-publication proof belongs in the activation receipt.

## 2026-10-19 — Implement IF-local accounting skill and profile
Implemented the approved accounting tool contract in the FeedingFrenzy owning source. Canonical package publication requires index.pts, so index includes OpsAgent.pts (fixed local logical-secret binding); the IF-only embedded entrypoint includes Embedded.pts instead and receives the actual logged-in user's credential. Both use the same Foundation/Read/Review definitions and existing JsonWs transport, not a duplicated accounting implementation. No import commit/void/match tools or tax/filing authority added.

Validation: complete IF administrator ProtoScript graph compiled: 39 files, 0 diagnostics; agent-module suite 52 passed, 0 failed/skipped. Local authenticated context returned ActorUserID2, reports returned income19321.01, expenses20509.78, net-1188.77. Package activation and embedded runtime delivery are recorded separately in the implementation receipt; these compile/tests alone do not prove runtime activation.

## 2026-11-21 — Declare the genuine accounting User entry
Added UserProjectFilePath=User.IFAccountingAdministrator.pts while retaining the exact Root ProjectFilePath, prompt, accounting PromptContext and CRM ActionRoot. New User launches can use the restricted native accounting facade and all twelve accounting actions; persisted Root conversations keep their original entry/ownership. This source change does not explain the separately observed production HTTP400, migrate history, or modify installed configuration.

Actual validation: final full serial Release module suite108/108 passed with retained Build1564 SDK; profile selection, action-signature parity and forbidden-native scans include this profile. Generator -Check passes. Copied Build1564 strict compile334statements/zero diagnostics/no DB calls; isolated runtime creates185symbols but reports two service Initialize-not-declared skip notices (baseline general User graph reports one), yielding fixture exit6 under its no-notice criterion. No authenticated production User open/tool/reload acceptance is claimed. Production activation is separately blocked on the unavailable remote ReleaseOps extension admission route; the existing local runner would rebuild and activate staging and was not used.

## 2026-12-14 - Restricted User companions (history correction for 2f9ef7d6)

`UserCompanionAgents` enables `recall-companion` by default and requires explicit opt-in for `online-session-memory-critic`. Buffaly resolves both restricted children from OpsAgent. The accounting administrator retains `User.IFAccountingAdministrator.pts`, its accounting prompt context and existing permissions. Root configuration is unchanged. Session opt-outs still apply. Recall can advise only the originating active turn; Memory can create structured entities only in that same User's verified parent session.

**Verification:** This role received JSON declaration checks, not an accounting worker run. The original isolated SQL fixture used the standard administrator and an ordinary User to verify new and restored bindings, deduplication, Memory opt-in, forged and replayed request rejection, and separate memory save/reloads. The manager's outgoing requests were captured, not delivered to live providers. Publication used the real compiler with a synthetic schema. Separate original runs passed 153 core, 85 sidebar and 99 Recall tests.

**Correction:** Compared the profile with the parent of `2f9ef7d6`; only `UserCompanionAgents` changed. This documentation update reviewed the recorded results and did not rerun runtime tests or deploy anything.

**2026-12-14 — Runtime dependencies:** The profile alone cannot activate these companions. It requires a compatible Buffaly host with restricted `UserCompanionAgents` support, parent-only returns and `User.MemoryCritic.pts` (core `78383fc01`), plus the matching Recall package with `Skills/Recall/User.Companion.pts` (`c57be439`). These references identify the sources tested together, not an installed release.
