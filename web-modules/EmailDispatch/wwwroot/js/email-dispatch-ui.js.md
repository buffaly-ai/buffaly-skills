# email-dispatch-ui.js - shared controls

## 2026-11-29 - Shared human vocabulary for Evidence (review P1 on 9112576)
The code review found that Evidence still printed server tokens (sync phase, decision outcome, replay action, delivery status, decided-by and learning state), account keys and exception text. UI-STD-01 Principle 4 requires human data only, Principle 13 requires one status vocabulary and Rule 1 makes this module the shared formatter owner, so the wording lives here rather than in the page.

- `stateNames` gained Sending, WakeAlreadyRunning, WakeFailed, Done and Started, so delivery and learning-step states use the same status pills as the rest of the client.
- New `syncState(account)` / `syncStatus(account)` derive connection wording from the presence of `Error` / `ProjectionError` only; the error text itself is never rendered.
- New `vocabularies` map (syncPhase, decisionOutcome, routingChange, learningStep, decidedBy, learningState) and `describe(vocabulary, value)`, which returns null for empty values and "Needs inspection" for an unmapped token instead of echoing it.
- `details()` now accepts DOM Node values so callers can place shared status pills in Inputs rows.
- Exports add `syncState`, `syncStatus` and `describe`.

No transport, command, guard or authorization change. Validation: ungated `EvidenceHumanFactsTests` plus Star removal, native mail workspace, selected mailbox route and workspace contract filters passed 22/22 in Release (TRX `evidence-human-facts.trx` in the session artifacts). Read-only managed-browser check of 127.0.0.1:58432 loaded `email-dispatch-ui.js?v=0.5.3`; the account and synchronization evidence showed no keys, braces or exception text. The acceptance mailbox has no processed email, so per-email blocks are covered by the controlled regression only.

## 2026-11-28 - Plain shared feedback for expected local validation refusals
Added UserError as the module's typed expected client-validation failure, handled by run through existing notify/UserMessages rather than generic development stack display and error-report HTTP. Review's selected-mailbox response check uses it; unexpected exceptions retain Page.HandleUnexpectedError unchanged, and busy/focus/finally behavior is unchanged. This prevents the reviewed cross-mailbox route from exposing technical stack/source paths in its normal refusal (UI-STD-01 Principles2/4, Rule8); no new feedback layout or page-local error renderer.

Validation: final Release focused57/57 including real page/generated-client desktop1440/phone390 mismatch, empty content/commands and successful sibling inbox/evidence/conversation routes, no unexpected assets/error-report writes. Earlier post-fix browser trial exposed generic stack formatting and failed exact human-message checks; that failure is preserved in after-fix.trx, not called a pass. Shared selected-account archive regression1/1 and four JS syntax checks pass. Browser HTTP responses are synthetic; no live dispatch/mail mutation.

## 2026-11-23 — shared bounded record navigation
PagedGrid accepts opt-in extra parameters and records only the accepted request's exact loadedArgs so the reader uses the submitted server query, not a draft input. RecordNavigation owns native Previous/Next links, fixed-page adjacent reads, a maximum three-page cache, honest start/end, failure retry and version-guarded rendering. History/route context remains the consuming page's responsibility. No mailbox download, client search/sort, generated transport or business writes. A moved anchor in an adjacent server page is not offered as its own neighbor. Source navigation4/4 and final combined UI24/24 pass including three touch widths, bounded reads, no command requests, retry/stale-response guards and sibling CursorGrid/conversation/selection/filter/send regressions. Initial combined22/24 findings and final production fix are in the Review companion. Installed validation follows normal publication.

## 2026-11-23 — touch selection and shared multi-action commands
GridSelection now renders native checkboxes inside padded ed-select-target labels, so taps around the checkbox select exactly once without row navigation. addAction lets Review reuse one selected map/count/lifecycle for Analyze and Archive; one primary action, all selection commands lock together while running, and existing page/search/reset/partial-failure retention remain. Conversations still uses its original primary Archive command. Source touch tests pass3/3 at1024x768,768x1024,390x844, including padding taps, indeterminate select-all, no navigation, bounded requests, duplicate guard and partial retry. Combined source regressions18/18 include sibling archive, Review filter/polling and send/archive; explicit single-email persisted-analysis check passes separately. Routine configured70/70. Installed acceptance follows normal package activation.

## 2026-11-03 — opt-in live server search
PagedGrid.liveSearch debounces input by 250ms, invalidates old requests immediately, shows Searching, resets paging through the existing grid and supports clearing/composition. cancelSearch cancels pending timers and obsolete responses; MakeDataRequest now drops results unless they are the newest requested version, not merely newer than the last rendered version. Stale success/error paths balance the outstanding-call counter. Existing inbox/rules stay submit-driven; destination pickers opt in. Validation: live-search and compact decision browser fixtures passed 2/2; archive, inbox interaction, polling and exact-command regression checks passed 4/4 in a broader six-test run. Its other failures were an installed-inbox test hard-coded to old asset v0.2.2 and the previously documented empty Rules prerequisite. No generated grid/core code was edited.

## 2026-11-03 — shared row link target
Added delegated data-row-href navigation for ordinary primary clicks outside inner interactive controls. Keeps subject anchor native behavior, modifier clicks and text selection; dynamically refreshed grids need no rebinding. No business command runs on row opening. Focused fixture browser suite passed 2/2 for row navigation and existing polling; added inner-button assertion is verified in the final batch. Installed acceptance is separate.

## 2026-11-02
Created one module-wide visual/control adapter used by every focused view: safe text/links/facts/status/DateUtil/UserMessages, busy guards, keyboard input modality and JsonWsGrid3 HasMore adapter. Existing Buffaly source foundation/grid own mechanics; no copied portal UI or hand-owned HTTP. Grid server requests retain bounded Search/SkipRows/NumRows, display honest range, hide needless pager and recover from loading/error/empty. Promise adapter calls generated FooObject with supported per-callback error handler via ObjectUtil.Promisify; needed because generated FooObjectAsync error handler sits on different method than generated invoke reads. No protected core/generated patch. Actual failed-save browser test now retains edits, clears busy and succeeds on next valid save. Meaning-reviewed status vocabulary; unknowns show Needs inspection, not automatic enum splitting. CSS owns look, not this source. All routine48/48 and real configured-model synthetic UI1/1 pass; final package/parent visual acceptance recorded separately.

## 2026-11-02 — explicit projection and Spam states
Added reviewed human vocabulary ProjectionFailed=Email could not be read and Spam=Spam · not dispatched. State comes from the owning server projection, never raw enum splitting or client classification. Same shared badge sizes/contrast used across inbox/detail. Clean1440/390/200% actual-message/error/Evidence assertions and package-backed56/56 pass0fail/skip44sec; technical parser reasons remain outside task content.

## 2026-11-02 — shared feedback reset
Added clearNotice, the single task-navigation feedback reset: clears UserMessages count and hides/empties status. Route ownership invokes it; no page-local notification variant or command change. Source59/59 passes; installed healthcare browser fixture verifies stale acceptance feedback cannot survive message navigation without executing Send. Final browser/package proof is recorded separately.

## 2026-11-02 - Labels for Disabled and Superseded
- Added state labels: Disabled "Not decided yet" (warning) and Superseded "Replaced by a newer decision" (neutral).
- Validation: web build 0 errors; no browser run.

## 2026-11-03 - run() unwraps the foundation's element wrapper
- Bug, older than b284867 and found by the review walkthrough: $(id) returns the foundation's SafeElement Proxy. run() compared it with document.activeElement and tested instanceof HTMLButtonElement; both are always false for the Proxy. Commands wired through submit() and click() were disabled (the Proxy forwards property sets) but never showed their spinner, and a refused dialog command, for example a Send rejected with "The decision changed. Reload before acting.", left keyboard focus on <body>.
- Fix: run() takes the real element (control.element for the Proxy) and uses it for the spinner test, ToggleSpinnerOn/Off and the disabled fallback. In finally it returns focus to the command only if focus is lost and the command is still on screen, so a dialog that closed on success keeps its own return to its trigger. The action still receives the original control.
- Validation (2026-11-03, before commit): EmailDispatch.Tests Debug build 0 errors. ReviewWalkthroughTests 1/1 (8 s) at 1440x900, 390x844 and 720x450 CSS px at device scale 2, serving the 0.2.1 assets. EmailDispatchFlowTests and EmailRuleSeedTests 20/20. Routine EmailDispatch.Tests filter 40/40. Read-only SQL check: 0 fixture observations left, 0 Requeue-evidence rows, 0 Superseded rows. Screenshots reviewed by the agent. Nothing deployed. Pending Send {Disabled:true, Spinner:true}; refused Send {Disabled:false, Spinner:false} with focus on button#confirm-send; Escape from both dialogs still returns focus to Add a note and Confirm.


## 2026-11-03 — approved compact decision layout
Shared vocabulary now names missing destination as Not sent — choose a destination, Suggested as Ready to send, Error as The dispatch agent could not decide, Archived as Archived. state/status accept optional destination for Ready to send to/Accepted by, not speculative candidate data. Unknown delivery unchanged. No persisted state remapping. Source layout/combinedUI tests pass8/8 and exact command+layout2/2; routine43/43.

## 2026-11-03 — stable Buffaly-only destination picker
PagedGrid.liveSearch preserves rendered rows while a new search is pending instead of replacing the table each keystroke. Shared busy(true/false) makes results/pager inert to prevent selecting obsolete rows and clears on success/error; debounce, immediate selection invalidation, stale rejection and cancel remain. New geometry+endpoint2/2, existingUI5/5 and routine43/43 pass. No generated grid edit.


## 2026-11-04 — shared read-only Inputs table
Added details(values) renderer using standard Inputs table table-condensed markup, td.InputLabel labels and shared Bootstrap table-light alternate rows. Uses existing safe textContent owner for values, no page-specific CSS or innerHTML. Decision summary is its first caller; existing facts owner/callers untouched to avoid unrelated layout migration. Main task: read identified session and reason before deciding about email; existing commands stay in their owner. Source UI7/7 verifies rationale priority, no selection/absent reason, safe markup text, Superseded exclusion, desktop/phone placement and unchanged requests; routine39/39 passed. No server/generated/SQL changes.

## 2026-11-04 — additive Conversations shared controls
Added exact Replied/AwaitingReply/Draft display vocabulary, CursorGrid extending existing PagedGrid for Gmail opaque tokens, and bindEmailFrame as the single source/origin/token/bounded-height owner shared with Review. No new stylesheet/transport/framework; base grid search/busy/error/range owners preserved. Cursor reset clears server tokens, search stays server-side. New conversation browser1440/390 and foreign-mailbox/projection4/4 pass including Review navigation; prior renderer regression/live proof recorded before commit.

### Final verification
2026-11-04: No reply yet display replaces initial Awaiting your reply so notifications do not imply response obligation. Cursor reset version prevents stale search responses repopulating tokens. Focused12/12 includes existing Review resize/sandbox/inbox; routine44/44 and actual-Gmail walkthrough+Gavin decode2/2 pass. Shared sizing behavior retained; installed proof separate.

## 2026-11-04 — describe historical evidence without claiming completion
Changed shared PreviouslyHandled label from Already handled · held to Prior email found · held. Existing state represents matching source text, not a successful module receipt or completed work; current Sales by Style walkthrough exposed misleading wording. No state/capability/transport change. Updated source UI assertion; held-success/error desktop/phone plus Conversations shared-owner regression7/7 passed. Both shells use shared asset0.2.9. Other state vocabulary unchanged.

## 2026-11-04 — Trash vocabulary for excluded direct conversations
Shared status owner now maps exact Trash token to In Trash, reusing existing neutral status presentation. Existing Spam token/wording unchanged. Server owns label classification; no client inference or dispatch capability changes. Excluded-only thread/read-only message fixture passes SPAM/TRASH at1440/390 (2/2 new checks overall); routine48/48 pass. Shell cache key advanced0.2.10; installed proof follows.

## 2026-11-05 — reusable current-page list selection
Added opt-in GridSelection beside shared PagedGrid/CursorGrid, injecting checkbox cells into existing rendered Grid rather than creating another table. Owns select-all current page, mixed checkbox, count, command visibility, page/search reset, busy double-submit and form/pager locks; action/key/label/icon are caller-supplied for later commands. Existing nonselectable grid callers unchanged. Partial archive refresh retains only failures still on displayed page; no cross-page/all-mailbox enumeration. Task: select finished conversations and archive from list; single primary Archive selected appears only with selection. Shared styles, icon/buttons and transport preserved. Source17/17 conversation/archive/inbox tests pass including desktop1440/phone390 and exact per-thread requests; broad55=54pass/1 known missing Rules first-row timeout. Early test failure was reuse of same URL after fixture reset; new document resolves it. No core/backend/SQL changes; installed proof follows.

## 2026-11-05 — reuse loaded pages and shared archive action
PagedGrid retains only displayed page with view/search/filter/page identity and bounded10s activation age; callers can invalidate, Conversations30s. Busy/cancelled reads cannot become reusable complete pages. CursorGrid labels actual conversation count rather than fabricated offset ranges. Shared archiveSelection deduplicates selected ThreadIds, calls existing authenticated Gmail owner once, applies optional existing local disposition callback, retains failures, invalidates affected lists. GridSelection clear resets rendered checks and repeat render removes old cells. Existing shared styles/buttons/transport unchanged. Tests6/6 desktop/phone selection/polling/warm navigation/partial retry and old Conversations action pass; broad55/56 includes known Rules timeout. No real archive/send; installed verification follows.


## 2026-11-05 — dispatch evidence vocabulary
Shared state/status owner adds explicit Dispatched/Not dispatched/Ready to dispatch/Dispatch uncertain/Dispatch rejected/Needs dispatch review/prior evidence/local review/no action tokens. Destination-aware wording comes only from server evidence, not reply inference. Existing Review vocabulary untouched; source list/header browser tests1440/390 and routine56/56 pass. No styles, transport or command changes.


## 2026-11-12 — explicit analysis statuses
Shared Pending label now Review pending; Unclassified/AgentEvaluationRequired/Disabled show Analysis available rather than implying an automatic model job. Existing state codes/classes remain; rule Disabled behavior label is Off and Agent is Offer agent analysis in editor. UI cache keys bumped to0.2.14/0.2.29 through index.html. Source focused and installed generated-client/action tests pass, 390/1440 screenshots/overflow; no new CSS/layout/API.


## 2026-11-13 — honest guided-dispatch progress
Added GuidedDispatchReady shared label Dispatch requested — sending. This is pending admission, not Sent or Accepted. Source browser21/21 and routine64/64 pass; existing decision-owner reason and uncertainty presentation retained. Installed validation follows separately.

## 2026-11-20 — render-ready email fallback
Shared bindEmailFrame now owns reset/show/mount, token/source/opaque-origin bounded sizing, and captured/formatted view choice for both readers. Captured text stays visible while the sandbox has not reported a positive body size (>16px wrapper-only measurement). Pending iframe consumes no visible space but stays laid out so ResizeObserver can report. The secondary Font Awesome text-view button lives in each existing command group and survives decision rerenders. No transport, sanitizer, CSP or dispatch behavior change. Real reply stalled-script reproduction fails on installed baseline; source reader/navigation/security/viewport coverage passes.

## 2026-11-21 — preserve local view-toggle label
Installed0.1.73 test exposed shared ControlUtil spinner restoring old innerHTML after synchronous representation toggle. Shared button factory adds opt-in busy=false solely for this local synchronous toggle; all existing async commands retain spinner/finally/error handling. Source freshly rebuilt17/17 pass (display-corrected.trx), including real reply eight switches, fallback/origin rejection, sanitizer, inline images and late responses. Two historical ExactGavin opt-in tests not selected (explicit env prerequisites absent); broad initial19 run17pass/2guard failures, not product failures. Intermediate no-build tests used stale copied webroot, corrected by actual rebuild. This second batch changes no server/business/core source.

## 2026-11-21 — label unanalyzed mail as Not analyzed
Matt reported Analysis available with no findings/destination/reason. Unclassified, AgentEvaluationRequired and Disabled now use Not analyzed in the shared status vocabulary (Review and Conversations). This corrects the manual-analysis label introduced in the Nov12/13 workflow; Pending still Review pending and all other states/commands unchanged. UI-STD-01 task: read current analysis state then explicitly Analyze or choose destination. No new control/layout, automatic analysis, API or persistence change. New three-state tests fail3/3 before fix and pass afterward; final focused source21/21, including both readers/widths, saved-owner reasons, no-write navigation and explicit fixture-only analysis semantics. Installed real-record proof follows canonical installation.

## 2026-11-28 — Implement corrected single-email account management
Adds shared SingleGridSelection for Accounts and makes archiveSelection require explicit AccountKey. Both callers pass selected key; deduplication, partial-failure retry and dispatcher-only archive remain.

Actual validation: Release graph compiles using the existing Host SDK binding; 46 focused tests pass, zero failures/skips, including real guarded SQL save/reload and connection-to-stored-body fixture flow. Four source JavaScript syntax checks pass. Live hosted .com login/body is not claimed: users/get-user-by-email returns null for matt@intelligencefactory.com. Full unconfigured suite was not a pass (configuration/opt-in requirements); no remote users/grants/schema/mail writes or production deployment. Local package/deployed-browser verification is recorded separately in the delivery receipt.


## 2026-11-29 — Shared compact command and local-date options
Extended the existing button owner with an opt-in compact flag: icon-only common toolbar commands retain their original accessible name, title, busy guard and action; default callers are unchanged. Extended the existing DateUtil-based date formatter with an opt-in compact local date/time mode; full date/relative-age behavior remains the default for Review/Conversations/readers. Mail list cells retain full timestamps in titles. No page-local formatter/button implementation or changed transport/authorization semantics.
Validation: focused Release8/8 passes across native mail and retained desktop/phone selected-mailbox/contract fixtures. Actual managed-browser Inbox shows compact2:00PM cells and reader toolbar has named Archive/Trash/Spam/Star commands. Date and command defaults for existing sibling screens remain covered by selected-mailbox regressions; wider historical UI suite was not rerun. No real send/production change.

## 2026-11-29 — Awaitable shared confirmations
Added confirmation(id) as an adapter over the existing dialog(id), not a parallel lifecycle or browser-native prompt. It fills shared shell title/subject/effect/accept-label slots and resolves true only on explicit form submission. Cancel/Escape/close resolve false; simultaneous requests are rejected and failed opening releases the pending resolver. Existing dialog owner still owns focus return, focus trap, Cancel, native modal behavior and appearance; sibling dialog callers are unchanged.
Validation: focused Release 9/9 including native cancel/confirm and retained selected-mailbox desktop/phone tests. New checks exercise Cancel initial focus, Shift+Tab/Tab wrapping and Escape; no native confirm auto-accept handler. Two changed controller syntax checks pass. Managed CDP verifies the real shared small Send dialog and mutation-free Cancel. No shared stylesheet, existing dialog contract, API or backend change; wider historical UI suite not rerun.

## 2026-11-29 — Native draft-state vocabulary
Added exact Editable, Submitted and Discarded labels to the existing stateNames/status formatter, using existing info/neutral status elements rather than page-owned badge markup. Native Drafts now discloses the server's state so a closed record is not mistaken for an editable draft. No existing token mapping, default, transport, permission or command changes.
Validation: focused Release21/21,0failed/0skipped in26seconds, including all three rendered status values, editable reopen/save and unchanged submitted/discarded guards, existing shared confirmation and selected-account regressions. No new styles or formatter layer. Actual-account persistence and separate local package activation are documented in the source session report; fixture transport does not establish delivery.
