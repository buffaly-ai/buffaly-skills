# Email Dispatch standalone milestone

## 2026-12-03 — Consolidated inline composer template
Move the existing native draft form unchanged into one mail-compose-template consumed by both provider adapters; remove the separate Gmail reply dialog entirely. Native full/inline draft host remains, with prefixed identities cloned by the shared Composer. Advance compose0.2.0, Mail0.8.0, GmailReply0.2.0 and dispatcher0.8.3 coherently; no new CSS, generated client, provider/backend or core change. Common controls and explicit send confirmation now serve both provider paths, retaining native IF.Mail rich/recipient/attachment capabilities and Gmail protected plain-reply safety. Final source131/131 passes including common-template desktop/phone and prior native preservation checks. Actual installed screenshots follow normal release separately.

## 2026-12-03 - Gmail source-bound Reply dialog
Real provider MIME newline validation correction advances the reply controller cache to0.1.1; dispatcher remains0.8.2. No additional draft or test send is required: persisted protected draft references recover through readback.
Load email-gmail-reply.js0.1.0 before dispatcher0.8.2. Add a single shared large dialog with From/To/Cc/Subject facts, labelled message input and phase-dependent Save and review / Send reply commands, Close, status lookup and Gmail draft navigation. Existing shared dialog/focus, Inputs, messages, buttons, icons and stylesheet own presentation. No new style, generated client, backend, provider/account mapping or core change. Closing preserves current text; preparation is a Gmail draft write, while sending remains a separate explicit action. Real unsent-draft verification must pass before calling Gmail consolidation complete.

## 2026-12-02 - One Mail entry for Gmail and IF.Mail
Matt's work-main Gmail screenshot exposed the provider-specific Review/Conversations split missed by the IF.Mail proof. Replace the competing navigation entries with Mail, Rules and Accounts. Gmail's existing stored inbox and exact-message dispatch reader now use the shared grouped command/status hosts; conversation context stays reachable from the selected email and returns to Inbox. IF.Mail keeps its existing native workspace and guarded composer. Advance CSS0.11.1, conversations0.4.2 and dispatcher0.8.1 cache keys. No account/owner mapping, provider authorization, core or backend change. Actual Gmail installation and screenshot evidence are recorded separately from source tests.

## 2026-12-02 - Grouped reader toolbar
The explicit dropdown anchoring correction advances sharedUI0.7.1 after real open-menu verification caught the implicit-anchor omission. Final grouped-reader assets use sharedUI0.7.1 and Mail0.7.1.
Live acceptance caught the native guarded-button caption adapter omitting Delete; its correction advances Mail0.7.1, retaining all other cache keys and the shared button implementation.
Remove unused label form/textarea as explicitly requested. Keep the same command/status/reading hosts and normal native draft editor. Advance shared asset cache keys together to CSS0.11.0, sharedUI0.7.0, Mail0.7.0 and dispatcher0.8.0 for the Reply/More/Buffaly dropdown update. Focused source101/101 passes; installed local screenshot acceptance is separate.

## 2026-12-02 - Compact consolidated reader
Matt rejected the top-heavy toolbar and headers. The shared reader now has a named Back icon in the single wrapping command area; subject and the approved compact envelope precede the slim dispatch status. No extra view, overflow menu or hidden dispatch function. Cache keys move together to CSS0.10.2, sharedUI0.6.2, Mail0.6.3 and dispatcher0.7.1. Source controller/layout regression93/93 passes including desktop, tablet, phone and200%CSSzoom; actual installed proof is separate.

## 2026-12-02 — Dispatcher functionality in the native Mail reader
Adds the dispatch-status host above the existing subject and advances email-mail.js to0.6.2 and email-dispatch.js to0.7.0 together. Existing Mail navigation, native reply/draft fields, formatted-body frame and single shared command row remain. No generated client, stylesheet, backend, core or schema changes. The shared Review owner now mounts its existing decisions and guarded dialogs in Mail; Mail retains Reply as primary and owns Archive. Source controller/regression and installed screenshot evidence are recorded in the mail-dispatch-consolidation task, not inferred from markup alone.

## 2026-12-01 — Gmail-style recipient assets
Advances shared CSS0.8.0, helper0.5.9 and Review controller0.6.9 coherently for Matt's Gmail-format correction. Preserves the newly committed account-controller0.5.2 and all existing markup/commands. No generated client or backend change. Full source build and isolated26/26 recipient/inline/account-switcher checks pass; companion sources own layout and behavior.

## 2026-12-01 — original recipients above the Review decision
Adds the visible Original recipients host between sender/date and existing decision commands; controller cache key0.6.8. The controller uses the shared Inputs details table with To/Cc/Bcc labels, no disclosure, custom styles or additional commands. Existing command placement and behavior remain unchanged. New real-page tests pass at1440/390 with safe text and navigation clearing.

## 2026-11-30 — coherent inline Review control asset keys
Advances shared CSS0.7.9, shared controls0.5.8 and Review controller0.6.7 together for state-dependent Analyze/Archive/destination shortcuts at the existing row status. No layout markup, generated client, account/provider or dialog contract changes. Matt's request authorizes these row controls while existing bulk actions remain. Full Release build and JS syntax checks pass; final focused source/browser suite33/33 passes, zero skips. The initial34-case run's obsolete accelerated account-mock timeout remains disclosed separately; not a full-suite-green claim. Actual installed release/screenshots follow the normal package/staging/standalone route and are recorded in session Email Dispatching 11-3 artifacts/inline-review-actions.

## 2026-11-30 — processed-reader learning lookup cache identity
Advance only email-dispatch.js from 0.6.5 to 0.6.6 so existing browsers load the reader's shared learning-vocabulary correction. No markup, layout, command, styling or generated-client change. Full Release bounded source suite 22/22 passes, including Accepted readers with each learning state at 1440/390px and the attachment rotation Analyze path. Normal staging/local installation and final installed screenshot evidence are recorded in this session's release report.

## 2026-11-30 — Matching cache identities for unread/bulk busy locking
Advance only shared email-dispatch-ui.js0.5.6 to0.5.7 and native email-mail.js0.4.3 to0.4.4. Future publication must load the shared addBusyControl owner and native caller together; other scripts, layout, generated clients and account/backend configuration remain unchanged. Final isolated Release42/42,zero failures/skips,55seconds loads this current shell and exact changed source scripts over the pinned canonical static foundation. Both source JS syntax checks and git diff --check pass. Two delayed-write regressions fail before the source fix and pass afterward with failed-only retry retained. No package publication, installation or service activation is part of this review correction.

## 2026-11-30 — Cache keys for the bulk selection review correction
Advances shared email-dispatch-ui.js0.5.5 to0.5.6 and native email-mail.js0.4.1 to0.4.2 together, so future source publication does not pair the failed-key retention caller with stale shared selection code. No markup, generated client, styling, account, backend or installed-package change. The actual source correction and eight new filtered/shifted/shared regression cases are documented in their own companions. Focused Release38/38 passes with zero failures/skips; screenshots demonstrate partial label and genuinely off-page retained failure using controlled transport. Browser activation in the ordinary installed application is not part of this review fix.

## 2026-11-29 — Load the explicit mail-awareness owner and inline surface correction
Loads email-mail-awareness.js 0.1.0 before the native mail controller, advances mail to 0.4.1, compose controls to 0.1.1 and shared CSS to 0.7.7. No descriptors, other generated clients, auth or mail-account changes. Final compiled-reference Release suite passes 30/30, zero failures/skips, 39 seconds. Only client-owned worker-free fixture assets were refreshed; actual managed CDP shows the opt-in notification command under permission default and the corrected inline reply's computed shadow none/radius 0. The first attachment walkthrough exposed a stale pre-commit compose-controls asset in the fixture/browser, not the tested source; direct runtime class/fetch inspection established the mismatch. Refreshed that exact asset and advanced its key; the current source then opens the actual owned binary attachment in its separate download view with no error. Source publication into the normal installed package and server-summary work remain separate; no production change.

## 2026-11-29 — Load shared compose controls and matching everyday-mail assets
Loads the new shared email-compose-controls.js before the native mail controller. Advances stylesheet0.7.6, shared helper0.5.5, native mail0.4.0 and route owner0.6.5 coherently; other clients/account/routing assets unchanged. Runtime controls reuse existing form fields/labels rather than duplicate the workspace shell. Final SDK-bound focused Release27/27,0failed/0skipped and four JS syntax checks pass. Source static files alone were refreshed in the client-owned worker-free58432 fixture; managed-browser real native draft and bulk-state proof is recorded in the six-feature task. No canonical publication/installed5137 or backend deployment is claimed; remaining server-summary/directory work awaits a narrow SQL exception.

## 2026-11-29 — Review P2: restore visible native-mail input labels
Validated package commit1e5092118283e8629ec7c9e528d16eeccbcb5a75 and current authoritative source against the complete canonical UI-STD-01 guide. Rule6.3 requires visible labels; the Gmail-like request did not override it, and the earlier native workspace entry records visible search labeling as intended. Removed visually-hidden from the Search mail label, removed its now-redundant identical placeholder, retained the Message label/association and advanced the shared CSS key0.7.3 to0.7.4. The shared visual owner removes the Message label's clipping. IDs, field types/limits, routes, request contracts and draft/send protections are unchanged.

Validation: the extended real-controller regression failed on the unchanged hidden Search mail label, then final focused Release22/22 passed with0failed/0skipped. It checks both labels with empty/populated fields at1440px and390px, computed dimensions/clipping and no horizontal overflow, retaining Save & close/recipient/body/zero-submission checks. Actual managed-browser verification on the existing isolated worker-free ClientWorkspace58432 shows25Inbox rows with the visible Search mail label and saved draft39 with the visible Message label; no non-get API request occurred. Only fixture static output was refreshed; the restored normal5137 instance remains0.1.91. No backend, SQL, production or provider operation. Canonical Local republishing is a separate package step, not runtime activation.

## 2026-11-29 - Asset keys for human-facts Evidence (review P1 on 9112576)
Cache keys advanced so browsers load the shared-vocabulary and Evidence changes: `email-dispatch-ui.js` 0.5.2 to 0.5.3 and `email-dispatch.js` 0.6.3 to 0.6.4. CSS (0.7.3) and `email-mail.js` (0.3.1) are unchanged. No markup, route, dialog or contract change. Validation: focused Release filter 22/22; the managed browser on 127.0.0.1:58432 loaded both new keys and the served files matched the source hashes.

## 2026-11-29 - Correction: reader hosts, Evidence classes and asset keys
This supports the corrections to the first redesign commit (1fc7cb6).

- Removed the `mail-reply-actions` host and the `mail-label-commands` div. All reader commands now render into the single `mail-message-commands` host (Rule 3.1).
- Removed the `ed-message-meta` class from `#mail-message-facts`, which now holds the shared `details()` Inputs table.
- Removed the `ed-evidence` class from `#sync-evidence`, which now holds a facts table instead of preformatted JSON.
- Cache keys were bumped so browsers load the corrected assets: `email-dispatch.css` 0.7.3, `email-mail.js` 0.3.1, `email-dispatch.js` 0.6.3.

No route, dialog, form, permission or transport contract changed. Validation: the focused Release filter passed 21/21. The genuine managed-browser walkthrough loaded the corrected assets from the ClientWorkspace host, and the served files' hashes matched the source.

## 2026-11-29 - Gmail-like redesign markup and asset keys
This supports Matt's request to restyle every screen to look much more like Gmail. The brand gained a Font Awesome envelope icon. Existing Rules editor buttons (Cancel, Test saved rules) and Accounts dialog buttons (Cancel, Connect account) gained matching icons. The create-session dialog form now uses the shared `ed-dialog-frame` class like the other dialogs. The native mail message view was restructured: Back and the state commands share one `ed-message-tools` row, the subject is followed by an `ed-message-meta` sender header and the body, and Reply, Reply all and Forward render in a new `mail-reply-actions` host below the body. The label editor has its own `mail-label-commands` host, so Save sits inside the editor. Cache keys advanced coherently: css 0.7.2, email-dispatch.js 0.6.2, email-conversations.js 0.4.1, email-mail.js 0.3.0; ui stays 0.5.2. No new control without an existing action, no Google branding, and Starred stays removed. No change to routes, generated clients, authorization or dialogs' mutation behaviour. Correction: an earlier draft of this batch suspected mojibake in the Rules "Off · the dispatch agent decides" option. A byte check showed both the parent and this change contain a correct U+00B7 middle dot; the suspected text was only how the PowerShell console displayed it. No encoding change was made.

Validation: focused Release 21/21 passed with 0 skipped (`MailStarRemovalTests|NativeMailWorkspaceTests|SelectedMailboxRouteTests|MailWorkspaceContractTests`). Real managed CDP screenshots were captured at 1440 and 390 on the ClientWorkspace host. Mail screens used sample read data with a guard that recorded zero mutation calls. Dialog Cancel paths made no server calls. `PackageInstallationTests` was not run (installed-package gated; out of scope).

## 2026-11-29 — Native daily-mail workspace surfaces (in progress)
Added IF.Mail-only navigation and separate server-paged folder, conversation, message and draft task surfaces in the existing shell. Shared visual/grid/form/reader/command owners remain; Review and Accounts are not duplicated. Added native controller script before the existing route owner. Folder navigation uses shared nav-tabs, with styling owned only by the shared stylesheet. Actual Release fixture tests pass 5/5 including delayed/stale autosave, selected-account content isolation at desktop/phone and bridge authorization. Search has a visible label and Save labels appears only in the shared message command row. CSS and generated-client cache keys advance coherently. Real local stateful/API/managed-browser acceptance and the full task walkthrough remain pending. No installed/production release is claimed.

## 2026-11-28 — Refresh the selected-mailbox review guard assets
Advance only the changed shared UI helper and Review script cache keys to0.4.1, keeping the account/conversation/generated-client/style identities and existing layout untouched. Ensures a normal reload loads the matching UserError/initial-message guard rather than retained0.4.0 scripts. Source browser1440/390 and focused57/57 pass with mismatched-route refusal and successful same-account inbox/evidence/conversation opening; four JS syntax checks and selected-account archive1/1 pass. UI task and command placement unchanged. Local installed release verification is recorded separately; no production promotion or authenticated live-mail claim.

## 2026-11-23 — sequential reading navigation
Add the single shared email-navigation nav host beside Inbox in the existing reader tools, with meaningful Emails in this list label. Native Previous/Next links are owned by shared JS and stylesheet, shown only for the matching originating Review list, without moving business commands, body, dialogs or evidence. Advance custom stylesheet/helper/Review cache keys coherently to0.2.13/0.2.20/0.2.39. UI-STD-01 task: read consecutive emails in the selected list; no duplicate heading, explanatory panel, page font/style or invented disabled command. Source navigation4/4 and final UI24/24 pass including tablet/phone geometry, boundaries and conversations. Normal installed proof follows publication.

## 2026-11-23 — tablet selection and bulk-analysis assets
Advance shared CSS0.2.12, selector helper0.2.19 and Review script0.2.38 cache identities so reload loads finger-friendly selection and Analyze selected coherently. Existing heading command slot, search/filter/paging, dialogs and generated clients unchanged; no page-local controls/styles added. UI task is select emails and request analysis from Review, with existing Archive in the same shared command row. Source touch3/3 and combined regression18/18 plus routine70/70 pass; installed readback/screenshots follow normal Local package activation.

## 2026-11-22 — explicit Send and archive confirmation
Added primary Send and archive beside secondary Send and existing Cancel in the shared confirmation footer; note field, dialog identity and shared button/icon/style owners retained. UI-STD-01 Rule10 task: submit the displayed email with Matt's note and continue reviewing. The two send choices express distinct effects; Cancel sends nothing, Send retains existing behavior, Send and archive returns immediately to Review and archives only after accepted delivery. No extra confirmation, styles or duplicate page control. Script cache key0.2.37.
Validation: final source focused16/16 passed, including desktop1440/phone390 button geometry/no overflow and four-control focus trap, delayed-response return/list refresh/other-email draft, safe failure outcomes and existing send-only checks. No business message sent. Installed screenshots and receipt verification follow the canonical Local package installation.

## 2026-11-03 — processed-mail archive discovery and integrated validation
Renamed the existing Reviewed filter to Processed & archived; its server filter and paging/search contract remain unchanged. Final CSS/behavior cache keys are 0.2.4; UI helper remains 0.2.3. Archive reuses existing local disposition and preserves Gmail and receipts. Combined source-host browser validation passed 3/3: archive/restore with real SQL synthetic fixture at 1440/390, inbox row/check-now safeguards, and long-body detail walkthrough including exact-instruction evidence navigation/reload at desktop/mobile/zoom. This supersedes the sibling's earlier unrun walkthrough limitation for the integrated source, not its accurately recorded historical test outcomes. Installed package validation follows separately.

## 2026-11-03 — inbox check-now icon
Placed a compact Font Awesome 5 refresh button beside the owning Gmail synchronization status, labelled Check Gmail now. Reuses existing Accounts synchronization operation and shared button/spinner owner; no send or routing change. Versioned module assets to0.2.3. Focused fixture tests 2/2 pass for row targets/check-now/preserved paging and polling; installed validation follows separately.

2026-11-01: Added module-owned single-column intake/editor/inbox page and generated-client behavior. User explicitly requires collapsed/expanded panels, overriding UI-STD-01's general no-collapse default; explicit editable ProtoScript also requires source display. Uses the shared Bootstrap and Buffaly standalone foundation assets by source-linked packaging, no forked button/font styles. Server handles paging/search; email bodies use textContent, no email HTML execution. Real source Save readback, policy test and local disposition call generated ObjectAsync clients. JsonWsStubGenerator emitted the six descriptor/client files from Buffaly.EmailDispatch using canonical Metabase project5059. No manual transport/stubs.

Validation:24/24 tests passed, including real SQL, both route families and isolated Playwright390/1280. Eight saved rules and25 of547 live observed work-main emails rendered. Screenshots/receipt in delivering session artifacts/standalone-browser. Source/host is an incomplete milestone: no semantic editor, preparation/delivery UI or publication is claimed by this batch. Parent received the stable URL and exact window. Remote password submission untested; installation-token auth tested. Shared asset link update was build-validated.

## 2026-11-01 — isolated canonical tree editor
Added module-owned canonical tree bootstrap/store/host and typed JsonWs tree search, context and WorkSession operations using existing NLMemory and RuntimeDispatchTreeFacade. The live Email Dispatcher source is copied read-only, with explicit reviewed seed-to-node mapping; no parallel classifier. Reconciliation maps155 seed entries and retains4 pre-existing descendants (159 total nodes), appends evidence-only historical examples and never assigns unvalidated candidate destinations. A second reconciliation left the source SHA256 unchanged. Real SQL semantic tags, context revision rejection, attachment replace/clear preserving AnalysisSession/history, fresh-runtime restoration and generated-client UI search/path/Recent/Save at390/1280 passed. Full suite25/25 passed; Release publish succeeded. Existing dependency warnings (Google Docs version resolution/ImageSharp advisories) remain; live processing/delivery is not part of this batch.


## 2026-11-01 — review, proposal and immutable receipt UI
Added Process captured (classification only), outcome summary, explicit suggestion preparation, canonical routing review, current proposal Send approval and real receipt display. Accepted/unknown work never offers Send. Local dismiss/archive/restore remain independent of receipts and Gmail. Rule hierarchy editor/add-disabled-rule controls call generated APIs, not local demo state. Generated clients/descriptors regenerated from compiled project5059 custom methods; no raw write endpoints or diagnostic browser API. Actual accepted diagnostic receipt and unchanged local disposition tested at390/1280; full31/31 suite passes. Remote portal password submission remains untested.

## 2026-11-02 — wrap unbroken message content using shared Bootstrap utility
Added shared Bootstrap text-break to the single main container, so inherited overflow-wrap/word-break protect headings, message body and controls without clipping content or adding page-local CSS. Actual newly arrived Drive filename previously caused390px pagewidth599. No layout structure, commands, fonts, panels or business behavior changed. Existing explicit collapsed-panel requirement remains; this is not a whole-screen redesign/conformance claim. Source45/45suite passes,including original real-mail generated-client regression and isolated220character subject/400character body at390/1440 and1440with200%CSSzoom. Screenshot/geometry evidence preserved in direct-private-access. UI-STD-01 Principles2/5/9 use existing stylesheet utility and preserve behavior.


## 2026-11-02 — focused UI redesign (UI-STD-01)
Replaced stacked panels with focused default Review, Rules, Routing, Accounts, email, editor, source, session, evidence and approval task views. No collapsibles or two-column master/detail. New module-wide visual owner fixes bare-Bootstrap inheritance; versioned shell assets. Human list/state, bounded body, intentional rule source, one primary per region, evidence separated. Earlier panel override is obsolete under current governing request. Shared foundation/grid/generated clients only. Rule10 and actual acceptance in docs/EmailDispatch-Focused-UI.md.
Validation: source routine48/48 and separate actual-model UI1/1 passed; final package-backed receipt and parent visual acceptance recorded separately in focused UI handoff. No ordinary business Send, protected restart or shared-core change.

## 2026-11-02 — command-first Gmail-style reading layout
At Matt's direction, replaced the two-row global header and separate Back/subject/sender/date/body-box/work-sections stack with a compact shared header and message toolbar above the subject. Message status and real commands are grouped by owning work; saved-rule test and Evidence remain available above content. Sender and received time share one metadata row. The body is an unboxed flowing text surface; proposed work follows the message instead of duplicating a large instruction envelope. No fake Gmail controls, rich-email HTML rendering or business command changes. Asset references advance to0.1.11 to avoid stale static shell after a normal reload. Initial49-test run48passed with one test-only response assertion failure; corrected focused reading test1/1 passed. Final screenshots, package and routine results are recorded in docs/EmailDispatch-Gmail-Layout.md.

## 2026-11-02 — recipient-group repair asset refresh
Advanced shell static asset query version to0.1.13 for the repaired nullable-frame and honest Spam/error presentation. No layout/command contract change. Actual clean package-backed1440/390/200% browser and full56/56 routine pass; canonical install64files verified. No login, unsafe HTML or main integration added.

## 2026-11-02 — healthcare projection/feedback shell refresh
Advanced existing versioned asset references to0.1.15 for task-scoped feedback cleanup. No layout, navigation, security or command change. Source59/59 passes with published assets; actual installed healthcare1440/390/200% and prior Spam projection receipts are recorded in the healthcare completion evidence.


## 2026-11-03 - asset refresh for the b284867 review fixes
Advanced email-dispatch.css, email-dispatch-ui.js and email-dispatch.js to ?v=0.2.1 (vendor assets stay at 0.2.0) so browsers holding the 0.2.0 copies load the retired-suggestion, focus, spinner and time-cell fixes. No layout, navigation or command change. The walkthrough loaded email-dispatch-ui.js?v=0.2.1 and passed 1/1; flow and seed 20/20; routine 40/40.
## 2026-11-03 — inbox polling cache key
Advanced only email-dispatch.js to 0.2.2 so a page reload fetches the inbox polling fix. No layout/default-filter changes. Validation: targeted InboxRefreshTests 1/1, routine 42/42 and ReviewWalkthroughTests 1/1 passed against current assets.


## 2026-11-03 - Detail readability (detail hunks only)
- Removed the empty <div id="proposals"></div> after the message article; works() no longer fills it.
- Advanced email-dispatch.css and email-dispatch.js to ?v=0.2.4 so browsers load the changed detail assets. email-dispatch-ui.js stays at 0.2.3 because it did not change. The concurrent archive batch also changes this file (the Reviewed filter label and a cache key); the integrating owner sets the final keys.
- Kept the #sender, #received and #body ids that ProjectionBrowserTests read.
- Validation (2026-11-03, source only; nothing committed or deployed): Buffaly.Dispatch.sln Debug build 0 errors (the 18 warnings are existing NU1902/NU1903, CA2200 and SYSLIB0014 warnings from buffaly-development). The routine EmailDispatch.Tests filter ran on the shared tree, which also held the concurrent archive edits: 34 passed, 58 failed, 3 skipped of 95 without the documented environment variables; 72 passed, 23 failed of 95 with only EMAIL_DISPATCH_CONFIG set. The six failure messages read were setup failures (ExactMessageProjectionTests: explicit capture or repair flag required; HealthcareProcessorTests: ArgumentNullException for path). The other 17 were not inspected, flow and seed were not run together, and EMAIL_DISPATCH_EVIDENCE was not set. ReviewWalkthroughTests (LiveStandalone) was not run after this change, so there are no screenshots of it yet. Integration, final validation and the commit were handed to Email Dispatching 11-3.

## 2026-11-03 — isolated formatted HTML email
Added titled sandbox iframe without allow-same-origin/forms/top-navigation and separate formatted-body loading region; retained captured #body for plain messages and failure. App-owned nonce script alone reports height; email scripts removed/CSPblocked. Advanced CSS/behavior/EmailObservations client cache keys0.2.5. Generated EmailObservations .ashx.js/.json map new typed read. CombinedUI6/6/routine43/43 pass; live screenshot verification follows.

## 2026-11-03 — review P2: resize fix asset revision
Advanced only email-dispatch.js cache key0.2.5→0.2.6 so the bounded iframe-sizing listener replaces the earlier feedback-prone behavior when distributed. No markup, command or sandbox-permission changes. Source browser validation formatted4/4, combinedUI7/7 and routine43/43 pass. Installed package remains unchanged by this review follow-up.


## 2026-11-03 — approved compact decision layout
Moved Archive host to the message toolbar and Check saved rules into existing evidence; renamed reconsideration/picker prompts and submit labels to state their effects. Shared UI/behavior asset keys0.2.4/0.2.7. No routing/API/guard changes. Combined sourceUI8/8 and exact-command+layout2/2 passed; routine43/43. Deployment evidence recorded separately.
# 2026-11-03 — live picker assets
Bumped shared UI and application script query versions to 0.2.5/0.2.8 so the installed app loads live destination search. No layout or command changes in this file. Source live-search and compact decision browser tests passed 2/2.


## 2026-11-03 — stable Buffaly-only destination picker
Applied shared ed-dialog-picker class to the common destination picker and advanced stylesheet/shared control asset versions to0.2.6. No command or generated client change. Source geometry/endpoint2/2, existingUI5/5 and routine43/43 pass; installed verification follows.


## 2026-11-04 — Send to the routed session with an optional note
Added Note to the agent (optional) textarea (maxlength2000) inside existing routed confirmation dialog, reusing form/dialog owners. No extra command or rerouting. Incremented EmailWorks client and app JS cache keys. UI task: open destination Send, type optional note, Send or Cancel; cancellation sends nothing. Focus trap/browser exact argument and error-retains-note regression passed with16/16 flow+browser suite; installed desktop/phone checks follow.


## 2026-11-04 — background instruction submission asset
Advanced only email-dispatch.js cache key 0.2.9 to 0.2.10 so existing browsers receive the non-blocking Send/reconsider/picker modal behavior on reload. No markup or generated endpoint change. Focused browser tests 3/3 and routine 43/43 passed against source; installation verification recorded separately.


## 2026-11-04 — show recent arrivals by default
Changed selected review filter from NeedsAttention to All email after Matt reported a stale inbox despite newer mail. Direct bounded database reads proved sync Current at 01:49 UTC, incoming mail through 01:31 UTC, and exact screenshot reproduced by NeedsAttention: newer rows were Notice/Accepted/NoAction/Archived, not absent. The decision-only default originated in 2cb0f8a; preserve it as an explicit filter and preserve archive return to decision queue, server search/paging and ten-second polling. No SQL, Gmail, routing or send semantics changed. UI task: see newest email and its current outcome, then optionally narrow to decisions. Archive regression passes; accelerated polling test failed once at focused-link timing in a combined run, isolated rerun passes; no production timer change. Installed real polling verification follows.


## 2026-11-04 — installed freshness and background modal acceptance
Local package 0.1.32 Installed after exact owning DLL parity and normal hash verification; only standalone process restarted. Live unmocked inbox test 1/1 passed: default newest New Refill request for St. Martin Pharmacy, decision filter newest Sales by Style, reads 3 to 5 over 22 seconds; desktop/phone screenshots in Email Dispatching 11-3/artifacts/inbox-freshness/installed/live. Final combined polling/archive/installed modal timing+recovery 4/4 passed. Earlier background modal source tests 3/3 and routine 43/43 passed. Prior source-only confirmation-preflight fix eeae282c is included in the canonical rebuild. No real send commands executed for this validation. Separate historical Hold/research launch acceptance is not claimed by these checks.


## 2026-11-04 — unreachable footer asset refresh
Advanced only email-dispatch.css cache key0.2.6 to0.2.7 to load the shared picker zoom/height fix. No dialog markup, delivery arguments or command changes. Source footer six-view/hit-test/intercepted-Send test and stable picker/exact arguments/background modal suite4/4 pass. Installed verification follows.

## 2026-11-04 — repeat-send client freshness
Bumped EmailWorks generated client cache key0.2.2 and review script0.2.11 for new SendAgain endpoint/command. No markup/layout/style changes. Source browser1/1 passed; actual route payload and footer verified on synthetic data, no real send.


## 2026-11-04 — late-failure context asset version
Advanced review-script cache key0.2.11 to0.2.12 for owner-based restoration of failed email dialogs after another email/rule reused them. No markup/default filter/contract change. Source UI9/9, routine39/39 pass; new four delayed-failure regressions fail before JS fix/pass after. Existing combined timing failures and isolated passes recorded in JS/test histories. Source-only, no installation/publication.


## 2026-11-04 — session/reason summary asset refresh
Advanced shared UI script to0.2.7 and review script to0.2.13 for visible saved-session/decision-reason Inputs table above body. No markup or command changes. Source UI7/7 and routine39/39 passed; initial test geometry targeted hidden text body, corrected to visible HTML frame. Installed acceptance recorded separately. Includes prior committed late-failure context correction in same normal release.


## 2026-11-04 — current decision-owner reason cache key
Advanced only email-dispatch.js cache key0.2.13 to0.2.14 for Source-selected summary reason. Shared details/evidence, markup, defaults and command contracts unchanged. New ownership browser6/6, focused14/14 and configured routine39/39 pass. Wider installed rule-row walkthrough timeout remains outside the passing focused batch; see email-dispatch.js history for actual limitations. Source-only; no publication/installation or real sends.

## 2026-11-04 — additive Conversations navigation
Add normal /conversations.html navigation link alongside intact Review/Rules/Accounts. Update shared UI and Review script cache versions for shared sandbox sizing owner. Existing Review markup/commands untouched. New page uses same shared styles/foundation/generated client. Conversation browser1440/390 confirms return to Review. Source build succeeds; package verification recorded with delivery.

## 2026-11-04 — current held-state refresh asset
Advanced email-dispatch.js cache key0.2.16 for typed held-outcome/error refresh and open-decision polling. No markup, commands or styling change. Focused10/10 and routine51/51 passed at current source; desktop/phone screenshots from regression. Installed activation recorded separately.

### 2026-11-04 — shared historical-state wording
Both shells now request shared UI0.2.9, labeling matching historical source Prior email found · held rather than claiming already handled. No commands or layout changes. Held-state and Conversations browser7/7 passed.

## 2026-11-04 — failed-draft retention asset
Advance Review script0.2.16 to0.2.17 so a later normal package release loads the error-refresh confirmation-draft fix. No markup/layout/commands changed. Focused browser10/10 and routine47/47 pass against source. Not published/installed in this review correction batch.

## 2026-11-04 — shared shell Conversations entry
Moved existing conversation list/thread/read-only-message markup into this shell and changed nav to #conversations. Incoming captured messages use existing email view/decision/dialog markup, Back link gets current thread; no second picker/rendered command copy. Added module script0.2.0 before Review0.2.18, same shared styles and body sandbox. Focused15/15 and routine47/47 pass including desktop1440/phone390 and previous held-note protection. No business/DTO/schema/core changes; publication/installed proof in session artifact.

## 2026-11-04 — excluded conversation shared status asset
Advanced shared UI cache key0.2.9 to0.2.10 for In Trash vocabulary. No shell layout/commands changed. Excluded thread fixture2/2 overall and routine48/48 pass; installed verification separate.

## 2026-11-04 — combined thread workspace
Wrapped existing thread grid/pager in thread-context and added conversation-reader slot; same shared exact-review/read-only readers are moved there, never copied or rebuilt, and restored for Review. One-message context hidden with reader immediately open; multi-message reader appears under selected compact header. Review section markup unchanged. Cache keys Conversations0.3.0, dispatch0.2.19, shared CSS0.2.8. Focused9/9 + routine48/48 and real-provider read-only1/1 pass; broad UI baseline limitations in session report. No backend/core/schema/dispatch behavior change.


## 2026-11-04 — remove separate secondary message toolbar
Removed top-strip Archive/evidence containers; shared decision command owner now renders both with other exact-message controls. Retained Back navigation unchanged and advanced Conversations0.3.1/dispatch0.2.20 cache keys. No new styles, routes, command arguments or Review workspace changes. Focused conversation/layout10/10, routine48/48, actual Gmail read-only1/1 pass; installed acceptance follows normal package release.


## 2026-11-04 — evidence button asset
Review script cache key0.2.21 activates actual shared View evidence button, per Matt's explicit button-only correction. No layout, route or command contract change. Focused2/2 and routine48/48 pass; installed verification separately recorded.


## 2026-11-05 — sent-message command area and archive assets
Added existing ed-actions command area under read-only message metadata for the shared Gmail Archive button. No separate toolbar or page styles; incoming shares its existing decision commands. Advanced generated observations0.2.6, conversations0.3.2 and review0.2.22 cache keys. Explicit button-only override retained. UI task walkthrough: finish reading/reviewing conversation, Archive removes it from inbox and returns to list; existing dispatch/evidence commands remain grouped and serve selected received message. Source conversation/localarchive13/13 pass at desktop/phone; installed acceptance follows release.

## 2026-11-05 — list selection command slot
Added conversation-commands in existing heading command row for reusable selected count and Archive selected; checkbox cells are injected by shared grid selection. Updated UI0.2.11/conversations0.3.3 cache keys, other styles/Review shell unchanged. Source17/17 desktop/phone passes; broad55=54pass/1 known absent Rules row timeout. No real Gmail mutation. Installed proof follows release.

## 2026-11-05 — Review list command slot
Added review-commands beside existing heading/check Gmail command row. Shared owner injects row/current-page checks, selected count and primary Archive selected; same visual/behavior as Conversations. Advanced sharedUI0.2.12, conversations0.3.4, review0.2.23 assets. No page styles or new navigation. Task walkthrough: select finished mail to archive; search/filter/check Gmail continue their existing role. Source desktop/phone and prior sibling archive regressions6/6 pass; installed proof follows.


## 2026-11-05 — Conversations uses Review's existing list shell
Reused Review's ed-toolbar/inner ed-search and heading/title/command wrapper on Conversations; added labelled heading without renaming IDs used by existing scripts. CSS cache key0.2.9. Corrects missing search/grid separation and command alignment, not feed/DTO/search/paging/selection/dispatch changes. Shared search button keeps one-line icon/label; conversation count/reply and Review filter/sync remain. Source computed-style/spacing1440/3901/1; focused existing archive/provider/Review retry/poll/warm plus parity4/4 and routine54/54 pass, no real mail writes. Installed comparison follows normal package route.


## 2026-11-05 — invalidate-after-clear behavior cache key
Advanced email-dispatch.js query key0.2.23 to0.2.24 for confirmed P2 ClearRule success invalidation. No markup/styles/command arguments changed. New source desktop/phone regression reproduces old stale Active row before fix then passes; focused4/4 routine54/54. No real rule clear or mail writes; installed proof pending.


## 2026-11-05 — latest incoming dispatch labels
Advance shared UI script0.2.13 and Conversations0.3.5 so installed browsers receive latest incoming dispatch status alongside reply chronology. Existing shell/layout/styles/actions unchanged. Source1440/390 browser and routine56/56 pass; live installation proof separate.


## 2026-11-05 — writing-sized modals and consistent footer commands
Removed ed-dialog-sm from the dispatch/repeat confirmation because its optional instruction editor makes it a form, not a decision-only confirmation. All three instruction fields now declare eight rows (shared owner enforces 12rem minimum). Added the existing Font Awesome cancel icon to all four dialogs' Cancel buttons; retained every ID, maxlength, required flag, command, message and draft hook. CSS cache key0.2.10 forces updated shared sizing on existing installations. Rule-stop remains the decision-only small variant, now usable480px. Four dialogs cover six tasks, not the initial audit's three/five count. Validation: comprehensive six-task source browser test30 combinations passes; focused15/15 and routine51/51. Existing legacy pending-action/missing-rule test failures reproduced against HEAD assets and documented, not suppressed. Installed acceptance follows in session artifacts/modal-usability.

## 2026-11-06 — one broad filter between history and individual statuses
Added All except ignored (NotIgnored) directly after All email in the existing shared Review selector; no new control/layout/style/JS/API. All email remains initial default. Existing server-paged grid handles search/filter/paging and polling unchanged. Main task: review current mail across all statuses without ignored noise; search/filter narrow that list, check Gmail refreshes, selection archive remains unchanged, email links open details. No new commands or explanatory copy; siblings retain existing shared controls. SQL fixture broad filter and previous cohort regressions4/4 pass, installed selector and screenshots verified separately after publication.

## 2026-11-06 — Review filter preference assets
Include existing packaged KCS LocalStorage2 owner before Review code and bump review script0.2.25 to activate remembered explicit Show preference. No new selector, styles, commands or layout. Preserve first-visit All email, all option labels and server-side behavior. Browser reload regression all options/first-request and focused archive/poll/query4/4 pass. Task walkthrough unchanged: choose Show, see matching emails; reload retains choice. Installed proof follows.

## 2026-11-06 — Conversations shared filter and single storage owner
Added Show All conversations / All except ignored using Review's existing ed-filter markup/styles, no new styles/commands. Updated observations0.2.7/conversations0.3.6 cache keys. Removed explicit LocalStorage2 script introduced in previous preference batch: existing foundation loader already includes it, and broader browser regression proved duplicate class declarations. Preferences remain through same shared owner. Task: browse conversations without ignored noise, change/search/paging and selection archive remain in their existing shared places. Focused18/18 passes including existing desktop/phone navigation/detail, provider bounds/auth and Review preference; installed proof separately follows.


## 2026-11-06 — invalidate cached dispatch-access assets
Advanced EmailObservations generated client to0.2.8, Conversations to0.3.7 and shared Review behavior to0.2.26 for restored uncaptured/Pending dispatch commands. No markup/style/authorization change. Canonical client regenerated, not edited. Release build, focused19/19 and routine62/62 pass; installed verification follows separately.

## 2026-11-06 — Stored mailbox freshness asset
Advance review script0.2.27 for truthful stored-mail/intake status and last-completed sync. Existing layout, commands, styles and generated clients unchanged. Both views use dispatcher reads; Check Gmail is the explicit intake boundary. Source routine68/68 and Release publish passed before this cache-key-only update; installed walkthrough recorded with delivery.


## 2026-11-07 — explicit create-session dispatch and reliable learning
Add shared accessible create-session dialog (label, optional note, explicit effect) and existing dialog/command owners; no custom CSS or duplicated workspace. Cache version advanced for updated generated client and Review owner.
Validation: source routine plus focused regressions79/79; initial full flow/browser24/24. Actual typed coordinator/admission/tree-learning acceptance1/1: session Dispatch acceptance 1107-150720 66C99551, MessageKey email-FC3CD237E89BEE194269D98CCF807B60DF8D0C5A30A59CC1BF421EE639AE3166, learned node DispatchAcceptance862fd721; destination completed acknowledgement with no tools/business effects. Initial incorrectly configured and overly broad category runs are not passing claims. Package/install validation follows separately. No Gmail mutations or business-email resend.


## 2026-11-12 — explicit analysis asset versions
Bumped shared status/Review script cache keys to0.2.14/0.2.29 for optional unmatched analysis and honest saved statuses. No layout, CSS, generated client or core changes. Installed0.1.66 browser4/4 and live script URL verification pass; desktop1440/phone390 screenshots retained.


## 2026-11-13 — explicit guidance execution choice
Shared guidance dialog now presents Analyze only and Dispatch with guidance, without a second confirmation visit. Existing dialog/footer components retained; source client cache keys advanced for generated command and UI. Source browser21/21 passes including desktop/phone screenshots, exact command payload, delayed dialogs and existing Confirm/Pick/Create. Installed validation follows separately.


## 2026-11-15 — one-time older-mail archive dialog
Added shared small confirmation dialog for Archive older emails, retaining existing form/footer/button owners and no new CSS. The button captures one browser-local midnight cutoff and applies only dispatcher visibility; it does not create a daily rule or modify Gmail. Generated EmailObservations client cache advances to0.2.9 and Review script to0.2.31. Source desktop1440/phone390 cancellation, exact cutoff payload and existing local archive browser tests pass in focused8/8 and broader isolated34/34; routine64/64 passes. Installation and real cleanup are separate acceptance steps.


## 2026-11-20 — refresh source-bound follow-up client assets
Bump EmailWorks generated-client and email-dispatch.js cache versions together for required ExpectedSourceRevision submission. Shared markup/styles/dialog ownership unchanged. Source generated-client browser journeys pass at desktop/phone; installed verification follows publication.

Follow-up label correction: script cache0.2.33 loads the context-specific Follow-up instructions label; normal note remains optional. No markup/layout change.

## 2026-11-20 — reader readiness assets
Cache identities bumped together for shared CSS and all three reader scripts, so the changed bindEmailFrame contract is loaded coherently. No new markup/layout or API client changes.

## 2026-11-21 — view-toggle correction asset
Shared script cache identity0.2.17 binds the synchronous local-toggle fix. Freshly rebuilt scoped17/17 pass; installed verification follows canonical publication. Other scripts/style contracts unchanged.

## 2026-11-21 — analysis-state presentation asset identities
Shared status script0.2.18 and Review/shared decision script0.2.35 refresh on reload, keeping Not analyzed and absent-row omission coherent. No markup, stylesheet, generated client or business contract change. Focused source21/21 passes; exact installed Express Care screenshot verification follows local canonical update.

## 2026-11-21 — saved-filter return lifecycle asset
Review script cache0.2.36 loads the saved Show filter on every Review entry and removes the old archive-only forced filter. Markup, styles, selectors, generated clients and other script identities unchanged. UI task remains review matching emails with the existing command groups. Source focused7/7 passed for reload/entry/real synthetic archive and polling; installed screenshots follow canonical package installation.

## 2026-11-28 — Implement corrected single-email account management
Extends existing Accounts and shared dialogs with one-email IF.Mail connect/reconnect, approved Gmail choice, non-destructive disconnect and the header mailbox selector. All changed CSS/JS/generated-client assets use version0.4.0; shared readers/navigation and commands remain. Accounts command strip is selection-aware.

Actual validation: Release graph compiles using the existing Host SDK binding; 46 focused tests pass, zero failures/skips, including real guarded SQL save/reload and connection-to-stored-body fixture flow. Four source JavaScript syntax checks pass. Live hosted .com login/body is not claimed: users/get-user-by-email returns null for matt@intelligencefactory.com. Full unconfigured suite was not a pass (configuration/opt-in requirements); no remote users/grants/schema/mail writes or production deployment. Local package/deployed-browser verification is recorded separately in the delivery receipt.


## 2026-11-29 — Remove app-wide Sign out; provider login stays in Accounts
Remove the obsolete global Sign out form from the existing shared header without changing its navigation, mailbox selector, styles or Accounts controls. Matt requires direct use of the connected Gmail workspace; IF.Mail Email/Password belongs only in Add/Reconnect. UI-STD-01 task walkthrough: Review reads existing mail; header navigation opens sibling tasks and mailbox selector changes the active connection. Accounts keeps its single selection-aware command row and existing dialogs. No new UI owner, duplicate action, help notice or styling.

Validation: Release focused65/65 plus selected-mailbox browser2/2 pass, no failures/skips. Cookie-free deployed walkthrough and actual providers follow canonical package installation, not claimed from fixtures.


## 2026-11-29 — Gmail-like daily-mail workspace redesign
Matt rejected the form-oriented mail presentation and requested a more Gmail-like look and behavior. Replaced folder tabs with persistent mailbox navigation and Compose in the existing external shell, retaining shared Grid/Inputs controls. Added a rounded search surface and always-visible label/activity filters. Compact compose uses inline envelope rows, writing space and one footer command group, not the previous long record form. Reader commands precede message facts/body; the conversation grid is moved into a permanent reader context by its owner rather than expanding a row. Existing Review/Accounts/Rules views, IDs, native API contracts and sandbox attributes remain. Coherent CSS/controller cache identities ensure a normal reload gets the redesign.
Validation: focused Release browser/authorization suite passes 8/8, including 1008/390 layout, direct reading and Save & close. Real managed CDP inspected Inbox (25 real rows), existing saved draft37 and one-click real conversation reading in the client-owned worker-free host at127.0.0.1:58432. A SafeElement relocation defect found during the walkthrough was fixed in the controller and regression-tested. No live send, production activation or core source change.

## 2026-11-29 — Native mail shared confirmation markup
Added one mail-confirm-dialog using existing ed-dialog/ed-dialog-sm/frame/body/subject/footer styles and the shared dialog owner. The single decision shows the affected subject and effect, with Cancel then one primary icon-labelled confirmation. No new CSS, page-local lifecycle or separate browser confirmation path. Shared helper/mail cache keys advance to0.5.2/0.2.2. Existing Review dialogs and reader-generation code remain unchanged.
UI-STD-01 Rule10 task: decide whether to perform the displayed mail operation. Cancel declines without mutation; the sole primary confirms its named effect. All visible dialog commands serve that decision and match sibling shared dialogs. Final focused Release9/9 and JavaScript syntax checks pass. Real managed CDP verifies480px shared dialog, initial Cancel focus and no save/submission or editor change on Cancel. No production/live send or broader backend acceptance is claimed by this UI correction.

## 2026-11-29 — Reader-response ordering asset identity
Advanced only email-mail.js from0.2.2 to0.2.3 so a normal subsequent release/reload fetches the reader-generation correction instead of cached route-token-only behavior. Shared confirmation helper/cache identity, markup, styling, sandbox and all other assets remain unchanged. Reading remains one bounded conversation page plus its permanent reader; no new layout or command was introduced.
Validation: real-shell Release focused17/17,0failed/0skipped, including eight out-of-order message/body/attachment/mark-read cases and all prior9 regressions. The regression previously reproduced the old message/body overwrite before correction. Source only: no running host refresh, package, deployment, worker or real send.

## 2026-11-29 — Load Starred-removal controller
Advanced only the native mail controller cache key0.2.3->0.2.4 for Matt's removal of Starred navigation and star actions. No shared markup, styles, other script identities or provider contracts change. Normal reload loads the matching controller while retaining the reader-generation correction.
Validation: focused SDK-bound Release19/19,0failed/0skipped; syntax check passes. Refreshed only index.html/email-mail.js on the client-owned worker-free local host. Real managed CDP confirms0.2.4 loaded, seven folder links,25Inbox rows and no star commands in the real message reader; screenshots captured/inspected. UI-STD-01 walkthrough remains read/manage the selected mail: remaining folder links navigate and unchanged grouped command buttons perform the current task, with no new explanatory or styling owner. No production/worker/live-send operation.

## 2026-11-29 — Manual-selection paging fix asset identity
Advanced only email-mail.js from 0.2.4 to 0.2.5 after the independently committed Starred removal. This loads the follow-on that captures the current route token for each conversation-page refresh after manual message selection. No shell layout, command, sandbox or other asset identity changed.
Validation: focused Release 21/21, zero failures/skips, including the two new manual-selection delayed-response cases, original eight races, prior nine regressions and two Starred-removal checks. Actual shell assets are exercised in the synthetic browser fixture. No running host refresh, package or production operation was performed in this review follow-on.

## 2026-11-29 — Coherent editable-draft asset identities
Advanced only shared CSS0.7.4->0.7.5, shared UI0.5.3->0.5.4 and native mail0.3.1->0.3.2 so a normal reload receives draft status, Edit draft heading and matching narrow status-column geometry together. No markup, route, dialog, generated-client, field or request change. UI-STD-01 walkthrough: Compose starts a message; Reply opens the existing reply editor; editable draft subject opens the same fields and existing Save draft/Save & close commands; submitted/discarded state is visible without removing historical send inspection or weakening frozen-record guards.
Validation: final focused Release21/21 passes,0failed/0skipped,26seconds. Existing actual-account managed-browser compose/reply/save/reopen/autosave checks succeeded before the clarity change, without SubmitMailDraft; application of the corrected package and asset/readback proof are documented separately in the session report.


## 2026-11-30 — Coherent summary and suggestion asset cohort
Advances EmailObservations generated client0.5.1, shared CSS0.7.8, compose controls0.1.2 and native mail0.4.3 together for the approved remaining six-feature source batch. Existing navigation, dialog/form IDs and account/auth owners remain. No manual generated client, new inbox shell or installed package change.
Validation: final focused40/40 zero failures/skips50s, source JS syntax passes. Canonical generator whitespace remains exactly emitted (git diff --check reports3 validator trailing-space lines only). Real worker-free fixture56593 serves this source cohort against native56437; managedCDP shows server snippets/unread badges, bounded suggestions and saved/reopened draft58. Screenshot proof and typed conformance receipt are in the original source session. No production or live delivery.


## 2026-12-01 — Proposed simple account-switcher shell
Design candidate changes the existing header label/accessibility name to Account and advances only email-accounts.js from 0.5.0 to 0.5.1. Existing markup IDs, shared styles and all other asset identities remain unchanged. This supports switching among saved authenticated connections, not changing the Feeding Frenzy portal login or mailbox ownership.
Design validation: the proposed patch passed git apply --check against the inspected source and 12 isolated Node account-controller checks passed with two syntax checks. No repository implementation, browser walkthrough, publication or deployment was performed during design preparation. Implementation must append its actual validation and results before delivery.


## 2026-12-01 — Implement approved account label and controller asset
Implemented preserved simple-account-switcher design v1: the existing header selector now has visible and accessible name Account, and only email-accounts.js advances0.5.0->0.5.1. Its ID, shared styles, sibling navigation, all other script versions and generated clients remain unchanged. Add/Reconnect behavior is owned by the existing account controller; this shell adds no account/login system or new controls.
Validation actually performed: SDK-bound Release graph build succeeds; final focused controlled browser/authorization/native-mail suite43/43 passes0fail0skip, including11 new source-shell account-switching cases at1440/390. Implemented-source Node controller regression12/12 passes, including the header label and exact asset identity. Existing source history remains intact. No installed package refresh, real provider operation, mailbox data change or deployment. Syntax/design reconciliation and committed diff are recorded in the delivering session receipt.

## 2026-12-01 — P2 same-account reconnect controller cache identity
Advance only email-accounts.js0.5.1->0.5.2 so normal page loads receive the fix for same-key fragment navigation after Add/Reconnect. No markup, styles, sibling assets, server or authentication change belongs to this account-switcher batch. Unrelated recipient edits in the shared worktree are preserved and excluded from its commit.
Actual validation: account Node15/15 and syntax2/2 pass; focused SDK-bound Release suite49/49 passes0fail0skip; baseline tracked UI assets with this controller/asset-key change separately pass34/34 controlled browser regressions. The six same-key cases failed before the controller fix and pass after. No deployed-runtime, real-provider or full-suite validation is claimed.


## 2026-12-02 — native account indicators
Existing account select gains one described, polite other-account status line. Source asset versions: CSS0.8.1, generated accounts0.5.0, awareness0.2.0, accounts0.6.0, nativeMail0.4.5, Review0.6.10. No new account control, command or notification permission. See docs/EmailDispatch-AccountAwareness.md for contract/UI walkthrough and verification boundaries.

## 2026-12-02 — focused mail task layout
Keeps heading/search/filters above the shared grid; selection-only commands now have a stable dedicated host immediately before the list. Unread filtering has its own query command host. Bumps shared asset versions. No account, contract or operation changes.

## 2026-12-02 — Gmail-reference search-first inbox
Matt compared the current inbox to Gmail. Search now leads above the folder heading. Label/date options use the existing shared short-form dialog owner, with the same labeled fields and server query. Bulk labeling gets a separate focused dialog rather than borrowing the search-filter input. Conversation lists retain Grid/PagedGrid/selection ownership. All input labels remain visible; every command uses the existing shared buttons/icons. CSS/mail-controller cache versions advance together. No account/provider/business approval change. Source focused74/74 passed; real installed acceptance is recorded in docs/EmailDispatch-Gmail-Hierarchy.md after canonical publication.


## 2026-12-02 — Participant and row-polish cache identities
Advances only shared CSS0.10.1, shared UI0.6.1 and native mail0.6.1 coherently for explicit native-identity display and tighter conversation rows. No markup, generated contracts, authorization, account or business-command change. Final source focused76/76 passes,0fail/skip95sec; package and private installed read-only verification follow in EmailDispatch-Mail-Polish.md.

## 2026-12-03 — Proposed shared mail workspace design v1.2 (not implemented)

C1/U5: remove duplicated mail markup and load linked shared source before unchanged Gmail/review entry points.

The design supplies a complete proposed patch and preserves existing authentication, mailbox ownership, provider capabilities, selected-package ownership and prior history. Behavior matrix: normal mail entry/message/compose and both host adapters must work; no-mailbox, paused/omitted, zero/count failure, account switch and pending send must retain their existing authorization and safety boundaries. Header entry uses the staff UserMenu section boundary, not anonymous/utility pages. Native dialogs/striping use existing CRM owners.

Validation at design time: patch applicability, 11 JavaScript syntax checks and 13 deterministic artifact-overlay tests passed, as recorded in shared-mail-design/v1.2/validation.json. These tests are not real browser, kScript execution, endpoint, package-build or provider-send proof. Implementation must append actual build/local UI/package results and limitations before committing this source.

B2/C1/U3 review amendment: generated ObjectAsync methods own request settlement in both hosts; actual foundation Promisify and generated-client rejection/success are covered by tests, in-flight badge invalidation retries immediately, and the native badge uses noti-icon-badge.

## 2026-12-03 — Implemented shared mail asset loading

Loads the package-linked IF.Mail shared controls, composer, markup and workspace before the thin Dispatcher adapters. The standalone shell, its existing stylesheet, Gmail/account/review/automation controls and URL-scoped account selection remain standalone-owned. No CRM login gate or Feeding Frenzy layout is added here.

Validation: actual Dispatcher Web Release build passed with zero errors;17/17 shared Node tests validated standalone wrapper exports and message-review integration against current files. Actual browser/screenshots in this batch target the selected local Feeding Frenzy host, not a full standalone Gmail/live-provider run. No provider sends or deployment.

## 2026-12-03 — ignored senders and shared sender confirmation
Accounts adds the Ignored senders region for the selected connected account (existing PagedGrid/search/pager markup, Restore sender shown only for a selected row, Ignore a sender). Both commands sit in the existing Accounts page command row (UI-STD-01 Rule 3.1); the region has no command row of its own. Added sender-dialog (short form) and sender-confirm-dialog (modal-sm, subject plus one sentence) used through the shared confirmation owner. Loads email-sender-exclusions.js; versions bumped for changed email-dispatch-ui.js, email-dispatch.js and the regenerated EmailSyncAccounts client. email-accounts.js is unchanged.
Validation: Release build with BuildProjectReferences=false against existing compiled dependencies; guarded disposable IFMail_DispatchReview_20261127 SQL tests and intercepted-transport browser tests (artifacts/automatic-disposition/source-result.md). No live data, mail, session, deployment or restart.
