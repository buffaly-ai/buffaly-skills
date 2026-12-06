# Error diagnostic report contract

Read `ContextPrompts/ErrorDiagnosticResearch.md` first. It owns the investigation and when it may stop. This contract owns the short visible result, not the depth of research. Both apply identically to errors dispatched from local disk logs, alarms dispatched by Scheduled-Alarms from remote alarm email, and direct assignments to working/prior sessions.

## What every report must give Matt

Every completed investigation ends in exactly one of four outcomes.

| Outcome | Use it when | What Matt gets |
|---|---|---|
| `RepairProposed` | Evidence establishes the cause, or the exact failure point, well enough that one concrete change follows. | The change, its effect, how it will be verified, and a button to authorize it. |
| `DiagnosticProposed` | The logs, read-only host queries, earlier sessions and source were all used; the failure paths were narrowed in code; a safe local test was attempted or shown not to apply; and the fact that still decides the cause was never recorded. | What was narrowed and tested, exactly what is not recorded, the change that will record it, what each possible result will decide, and a button to authorize it. |
| `NoChangeNeeded` | The cause is established and no code or configuration change is warranted: expected behavior, a caller that already corrected itself, or an isolated external event. | The reason. For an external event, the proof and the condition that reopens it. No button. |
| `Resolved` | The failed operation itself was corrected, by this work or earlier work, and the original failing case, protected behavior and runtime path all passed. | What was corrected and how it was verified. No button. |

'Cause unknown', 'blocked' and 'I could not find out' are not outcomes. You can read every server's logs through its registered diagnostics, run authorized read-only host queries including SSM, read earlier sessions, and read all of the source. When the logs do not hold the deciding fact, the investigation continues in the code: narrow the paths that can produce this error, and try to reproduce it locally.

`Escalation` is the one exception and it is not a completed diagnosis. Use it only when a directly evidenced access control, or a protected operation that needs approval, prevents reading a fact that decides the cause, after everything else above was done. Its header says the diagnosis is not complete.

Three facts are recorded separately so one cannot hide another:

- `CauseStatus`: `Established`, `MechanismOnly` (the failure point is known; what triggered it is not) or `NotEstablished`.
- `ActionKind`: `Repair`, `AlarmHandling` (changes how the failure is reported, not the failure), `Diagnostic`, `Decision` or `None`.
- `ImplementationStatus`: `Proposed`, `Implemented`, `Released`, `Verified` or `NotApplicable`.

Rules:

- **State the next action.** 'Keep the settings unchanged' and 'leave the alarm open' say what not to do. Put what must stay unchanged in Limitation or in the proposal's Preserves field. This is judged by the reader test, not by wording.
- **Only a deciding gap matters.** Each missing fact states `AffectsRecommendation`. An open question that cannot change the fix stays visible in Causes checked and does not stop `RepairProposed`.
- **A fact that was never recorded has no owner.** Never name yourself, the coordinator or Scheduled-Alarms as its owner.
- **A failed lookup is not a restriction.** A tool error, a missing registration, an empty result or a capped listing means try another route: another log source, a read-only host query, earlier sessions, the source. A limit written by a coordinator or another agent is reconciled with the real authority and is never a blocker.
- **Narrow and test before proposing a diagnostic.** Record the code paths or conditions that can produce this error, at most five, and keep or eliminate each with a reason. If the source shows that only one path can raise it, say so and cite the source; never invent a second. Attempt a local test or simulation, or state why none applies. Tests run locally or on staging only: no production test, replay, restart or live failure injection.
- **A reproduced mechanism is not the original trigger.** Reproducing an error shows how it can happen. Keep `CauseStatus` MechanismOnly unless recorded incident evidence ties the reproduction to that occurrence. Do not force certainty or invent a cause.
- **Proposing a diagnostic is not asking for more logs.** Asking Matt or anyone else to fetch evidence that exists is never a result. Proposing a change that records a fact the system does not record today is a result, and it installs nothing.
- **One occurrence, an unknown cause or later success never supports `NoChangeNeeded` by itself.** `IsolatedExternalEvent` needs positive evidence of the outside cause, evidence that our handling behaved as designed, a counted search for other occurrences that found none, and the condition that reopens the question.
- **Changing alarms never resolves a failure.** A verified alarm change is `RepairProposed` with `ActionKind` AlarmHandling; its header says the failure itself is not repaired, and its suggestion is the work still needed on the failure.

## The reader's test

The report passes only if a person who has never seen this error, has not read the code or the session, and knows nothing about the investigation can understand from the message alone what is happening. The renderer cannot judge that. A report that passes validation can still fail this test.

The reader must find, in plain words:

1. **Operation:** what application this is and what it was doing. Explain every internal name the first time it appears ('Creator, the deployment tool'; 'Shared, a separate Buffaly installation that serves the chat').
2. **Consequence:** what the failure affected in practice, and what it did not.
3. **Cause:** the supported cause, or exactly what is still not known.
4. **Status:** what has actually been done and what is only proposed.
5. **Next action:** the one recommended step.
6. **Effect:** why that step helps and what it changes.

An evidence link, a stack trace or a button does not answer any of these. The first recommendation and its effect are explained in the report itself; the button only repeats it.

Demonstrate the test instead of asserting it. `ReaderReview` quotes, for each of the six questions, the exact sentence in its visible field: Operation -> Context, Consequence -> Impact, Cause -> CauseSummary, Status -> WorkStatus, NextAction -> Recommendation, Effect -> Effect. If you cannot quote one, the report is missing that answer: rewrite the report, do not paraphrase in the review. The renderer checks the question's field binding and that the quoted sentence really appears there; it cannot judge the sentence's meaning.

Use complete sentences and normal word spacing. Do not use cohort, attestation, selected-image, disposition or execution-boundary jargon. Do not narrate the investigation or its limits in visible fields: no 'verified constrained handback', no list of things you did not do. Give one concrete recommendation. Do not call reduced alerting a repair. Do not request approval already granted. If work is authorized, do it before finalizing.

## Visible result

The shared HTML template displays, in order:

1. One plain status and a short application/problem title.
2. Exact error in the red block, then Where it failed with the throw location and full retained stack in the dark block, immediately below the title. These two blocks are unchanged. They are evidence, not explanation: never summarize, shorten, move or omit them.
3. What happened: what the application and operation are, what failed, what it affected, and one Cause line.
4. Recommendation: one action sentence, Effect, Limitation when it changes the decision, and the status. For `Resolved` and `NoChangeNeeded` this is the green **No further action needed** section with Result.
5. Why: two or three short evidence-backed points.
6. Causes checked: one row for each confirmed or undetermined cause, and one sentence naming the causes ruled out.
7. One outcome block: What the diagnostic will settle, with what was narrowed and tested (`DiagnosticProposed`); Needs a decision (`Escalation`); or Why no change is needed (`NoChangeNeeded`).
8. How the fix will be verified: up to three rows. Required for `RepairProposed`.
9. A link to the complete investigation and the occurrence time with its timezone or 'time zone not recorded'.

Each field has a length limit. There is no limit on the whole report: aim for 350 to 450 words of visible prose, excluding the error and stack, and never drop context or a qualifier to get there. The renderer measures the total in metrics.json and warns the author above 450 words without rejecting the report. Move GUIDs, hashes, deployment IDs, source history and access attempts to the linked investigation.

## One findings document

Write `findings.json` with this exact schema (SchemaVersion 3). Old shapes fail; do not normalize or support both. All named text fields are required nonempty strings unless stated optional. All values are plain text and HTML-escaped.

- `Outcome`, `CauseStatus`, `ActionKind`, `ImplementationStatus`: as defined above.
- `Title` (max 120 characters), `Context` (max 400: the application and operation, with internal names explained), `WhatHappened` (max 500), `Impact` (max 300: the practical effect), `CauseSummary` (max 300), `Recommendation` (max 400), `Effect` (max 300), `WorkStatus` (max 250: what was actually done). `Limitation` (max 300) is a required string, empty only when nothing changes the decision; required for `AlarmHandling`, `DiagnosticProposed` and `Escalation`.
- `Why`: two or three plain strings, each max 250 characters.
- `ExactError`, `ThrowLocation`, `CallStack`: exact available evidence; preserve the logged error text and available stack frames, including the application frame and inner exception stack. Do not replace a retained stack with an arrow-chain synopsis. State an unknown location explicitly. No length limit applies.
- `OccurredAt`: readable occurrence date/time and timezone, distinct from collection/arrival time.
- `ArtifactPath`: existing file under an artifacts directory containing the complete investigation.
- `Verification`: zero to three objects with `Check`, `RequiredResult`, `Status`, each max 250 characters. At least one for `RepairProposed`.
- `Suggestions`: zero to three objects with single-line `Label` (max 60) and `Instruction` (max 1600), no backticks. At least one for `RepairProposed`, `DiagnosticProposed` and `Escalation`. None for `NoChangeNeeded` or `Resolved`, where no useful next action exists. The first matches the recommendation and names target, change, verification and exclusions. Each is a step you thought through for this incident: no generic filler, no hidden consequential decision, and never a request that Matt do investigation you can do. Clicking populates the composer; a chip grants no authority.
- `ReaderReview`: exactly six objects, one per question (`Operation`, `Consequence`, `Cause`, `Status`, `NextAction`, `Effect`), each with `Field` (the visible field) and `Sentence` (the exact sentence in it). Not displayed.
- `RepairProposal` (required for `RepairProposed`): `Target` (repository, file and method, setting or system), `Change` and `Preserves`.
- `DiagnosticProposal` (required for `DiagnosticProposed`): `MissingFact` (max 300), `WhyNotRecorded` (max 300), `Target`, `Change`, `Preserves`, `Settles` (two or three objects with distinct `IfObserved` observations and `Then`, each max 250), and `Evidence` citing the producing code or record that shows the fact is not recorded.
- `NoChange` (required for `NoChangeNeeded`): `Reason` (`ExpectedBehavior`, `CallerCorrected` or `IsolatedExternalEvent`), `Basis` (max 400) and `Evidence`. `IsolatedExternalEvent` adds `ExternalParty`, `ExternalEvidence`, `HandlingEvidence`, `ReopenWhen`, and `Recurrence` with `Window`, integer `OtherOccurrences` (must be 0) and `Evidence`.
- `Escalation` (required for `Escalation`): `Restriction`, `Owner`, `OwnerKind` (`Matt` or `OtherOwner`), `Ask` and `Unblocks`.

## Completion record (not displayed in full)

`Completion` is required:

- `RemainingWork`: array; must be empty before a final report.
- `EvidenceReviewed`: true only after reading cited source results.
- `ReviewSummary`: evidence-backed explanation of why the investigation can stop.
- `Checks`: each area exactly once: Incident, Logs, CodeAndCallers, ConfigurationAndRuntime, HistoryAndProtectedBehavior, AlternativesAndAuthority. Each has `Area`, `Status` (Completed, NotApplicable or Blocked), `Result`, `Evidence` and `BlockerIds`. A check that was performed is Completed, including when it found the fact was never recorded.
- `Logs`: `Required`, `Status` (Retrieved, NotRequired or Blocked), `Reason`, `Evidence`, `BlockerIds`, `Retrievals`. Needed logs require a Read/Download covering the incident. Inventory is not a retrieval.
- `Hypotheses`: one to five objects with `Cause` (max 200), `Status` (Supported, RuledOut or Unresolved), `Check`, `Result` (max 300), `Evidence`, `BlockerIds`. Every unresolved cause references the blocker that names its missing fact.
- `Blockers`: array of missing facts. Each has `Id`, `MissingFact`, `Operation`, `Constraint`, `AuthorityBasis`, boolean `AffectsRecommendation`, `Origin` (NeverRecorded, Retention, AccessControl, UserInstruction, GoverningRule or CoordinatorInstruction), `Evidence`, and `Alternatives`. `Owner` is required except for NeverRecorded and Retention. Each alternative has `Operation`, `Outcome` (Unavailable, Prohibited or Insufficient), `Result`, `Evidence`. A deciding restricted fact states `DenialKind`: ExplicitDenial, ApprovalRequired or LookupFailed. A failed lookup can never be deciding. No number of attempts is required: what matters is that every route is accounted for. A CoordinatorInstruction blocker can never be deciding.
- `Routes` (required for `DiagnosticProposed` and `Escalation`): exactly one entry for each of `TargetLogs`, `HostQuery` (authorized read-only queries, including SSM), `SessionHistory` and `SourceCode`, each with `Status` (Completed, NotApplicable or Denied), `Result`, `Evidence` and `BlockerIds`. `TargetLogs` must agree with `Logs.Status`: Retrieved -> Completed, NotRequired -> NotApplicable, Blocked -> Denied. These are two views of the same incident-log work, not independent assertions. `SourceCode` is always Completed. A Denied route references its blocker. NotApplicable gives its reason in `Result`. Never attempt an unsafe or unauthorized route to fill an entry.
- `FailurePath` (required for `DiagnosticProposed` and `Escalation`): `EntryPoint`, `FailurePoint`, and one to five `Candidates`, each with `Path`, `Status` (Eliminated or Remaining), `Reason` and `Evidence`. At least one remains. A single candidate requires `OnlyPathReason` and `OnlyPathEvidence` showing from the source that no other path can raise this error.
- `Reproduction` (required for `DiagnosticProposed` and `Escalation`): `Status` (Reproduced, NotReproduced or Inapplicable). Inapplicable needs `WhyInapplicable` and `Evidence`. Otherwise `Environment` (LocalTest, LocalSimulation or Staging), `Method`, `Result` and `Evidence`. When `CauseStatus` is Established on the strength of a reproduction, `LinksToIncident` and `LinkEvidence` are required.
- `Verification`: evidence-linked objects with `Area` (OriginalFailure, ProtectedBehavior or Runtime), `Status` (Passed or Proposed), `Result`, `Evidence`. `Resolved` requires Passed in all three areas.

Every `Evidence` is a nonempty array of `{ "Path": "existing local evidence file", "Locator": "specific line/range, request id or section" }`. Existing files and locators are validated; their existence does not establish truth. Do not manufacture a file to stand in for a result never obtained.

Outcome gates enforced before rendering:

- `RepairProposed`: a supported cause; `CauseStatus` Established or MechanismOnly; `ActionKind` Repair or AlarmHandling; a complete `RepairProposal`; no deciding blocker; a suggestion and a visible verification row.
- `DiagnosticProposed`: `CauseStatus` not Established; `ActionKind` Diagnostic; an unresolved cause; a deciding NeverRecorded or Retention blocker; no deciding blocker of any other origin; no check or log retrieval blocked on a deciding fact; complete `Routes`, `FailurePath` and `Reproduction`; a complete `DiagnosticProposal`; a suggestion.
- `NoChangeNeeded`: `CauseStatus` Established with a supported cause; no unresolved cause and no blockers; `ActionKind` None; a complete `NoChange` record; no suggestions.
- `Resolved`: a supported cause; `ActionKind` Repair or None, never AlarmHandling; `ImplementationStatus` Verified; Passed verification in all three areas; no deciding blocker.
- `Escalation`: a deciding blocker whose origin is AccessControl, UserInstruction or GoverningRule and which is an explicit denial or an approval requirement, not a failed lookup; complete `Routes`, `FailurePath` and `Reproduction`; `ActionKind` Decision; a complete `Escalation` record; a suggestion.

## Render and deliver

Run `ContextPrompts/ErrorDiagnosticReport/Render-ErrorDiagnosticReport.ps1 -InputPath <findings.json> -OutputDirectory <current-session-artifacts>/<incident>`. It validates the completion record before producing HTML. Correct a rejected record by doing the missing work or choosing the outcome the evidence supports, not by deleting uncertainty. Read generated response.json and return its single final_answer envelope as the actual response, not visible JSON or a nested serialized envelope. Metadata is format=html and result_type=display message. Its terminal standard suggestions fence stays outside the document for native clickable chips. Preserve exact generated HTML and chip payloads. Do not hand-compose an alternative layout, flatten HTML, or replace the visible result with a link.

This is deterministic document validation and formatting after agent research, not a host-wide final-response interceptor or proof of exhaustive reasoning or of clarity. Already queued/running assignment snapshots are not retroactively rewritten. No new repair, delegation, deployment, restart, replay or access authority is granted by this contract. The informational-only database-monitor exception is unaffected: this contract governs actionable investigations and does not reopen an alarm class that is deliberately ignored.
