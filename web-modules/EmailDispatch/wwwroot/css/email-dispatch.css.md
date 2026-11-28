# Email Dispatch shared visual owner

## 2026-11-23 — finger-friendly reader Previous/Next
Shared ed-record-nav groups native navigation links at the end of the existing reader tools row, using the existing text/theme and Font Awesome chevrons, not a second button style or page-local stylesheet. Links have at least96px width and48px height and wrap with the existing toolbar. Adapt the inline conversation reader's empty-tools suppression to the hidden navigation host so it retains the prior compact layout. Source navigation4/4 and combined UI24/24 pass, including1024x768/768x1024/390x844 touch geometry/no horizontal page overflow and three conversation regressions. Installed screenshots follow activation.

## 2026-11-23 — finger-friendly list selection
Shared GridSelection labels have48px minimum tap width/height around native24px checkboxes in56px selection cells. Checked rows share a subtle highlight. Coarse-pointer devices get48px minimum button/filter/search/pager/refresh height; final stylesheet position preserves it over existing compact rules. No new font sizes, icons, per-view stylesheet or checkbox simulation. Reused by Review and Conversations. Source touch3/3 verifies padding taps, native state, header indeterminate, control geometry and no page overflow at1024x768/768x1024/390x844; combined regression18/18 and routine configured70/70 pass. Installed screenshot acceptance follows publication.

## 2026-11-03 — sync command and row affordance
Added shared ed-sync-tools grouping and ed-icon-button compact padding, plus pointer affordance for navigable data-row-href rows. Existing shared type/button/theme/status styles remain; no local font or icon library. Header markup uses a normal button with Font Awesome refresh icon beside status. Focused fixture browser tests 2/2 pass; live visual validation recorded separately.

`email-dispatch.css` is the sole module visual language. Every task view loads it after the source-linked Bootstrap baseline. It owns body/headings/control sizes, spacing, shell/nav, grid/ellipsis/status, subject/body/instruction, read-only facts, empty/error/success, section, evidence, focus and risky-command presentation. Do not add per-view font/button variants.

Shared markup:
```html
<div class="ed-heading"><h1 tabindex="-1">Task</h1><button class="btn btn-primary">Main command</button></div>
<div class="ed-grid-host"><table class="ed-grid"><!-- bounded shared grid --></table></div>
<span class="ed-status ed-status-success">Accepted by destination</span>
<section class="ed-region"><h2>Part of this task</h2></section>
<dl class="ed-facts"><dt>Destination</dt><dd>Human session name</dd></dl>
<p class="ed-empty">No matches. Change the search.</p>
<div class="ed-danger-zone"><button class="btn btn-outline-danger">Confirm risky command</button></div>
```
Status tones: neutral/success/warning/danger/info. `ed-subject` wraps selected long subject; list links use ellipsis/title, never break-all. `ed-grid-rules` explicitly normal word breaking. `ed-email-body` flows on the main reading surface without an internal height cap or scrollbar; full evidence uses `ed-evidence` only in Evidence. Shared `data-keyboard` owner preserves keyboard focus while suppressing pointer/initial focused heading boxes.

Mailbox markup:
```html
<header class="ed-header"><div class="ed-shell ed-header-inner"><a class="ed-brand" href="#inbox">Email Dispatch</a><nav class="ed-nav" aria-label="Main"><!-- focused task links --></nav><span class="ed-account">Account name</span></div></header>
<div class="ed-message-tools" aria-label="Message commands"><a class="ed-back" href="#inbox">← Inbox</a><div id="works"><section class="ed-work-commands"><!-- status, destination, real command buttons --></section></div><div class="ed-message-secondary"><!-- rule check and evidence navigation --></div></div>
<article class="ed-reading-surface"><h1 class="ed-subject" tabindex="-1">Subject</h1><div class="ed-message-meta"><p class="ed-sender">Sender</p><p class="ed-meta">Local received time</p></div><div class="ed-email-body"><!-- textContent only --></div></article>
```

## 2026-11-02
Created shared owner for authorized structural redesign, using inspected FF shared-elements as reference, not copied assets. Previous Bootstrap-only all-task stack rejected. Actual1440/390/200%screens and Rule10 receipt in docs/EmailDispatch-Focused-UI.md; routine48/48 plus real configured-model synthetic UI1/1. Parent visual acceptance separately required.

## 2026-11-02 — Gmail-style reading workspace
Matt rejected the reading layout's wasted space. Replaced the two-level application header and narrow maximum width with one compact shared shell, reduced shared grid row padding, and defined a top message-command bar, modest subject and same-row sender/date. Removed the shaded 240px body box and its nested scrollbar; the safe plain-text message flows in the main document. Mobile commands wrap with their owning work status; focused rule/routing forms retain their existing owner sizes. No page-local theme, new icon library or behavior change. Exact Drive message: body y331.39 to209.28, width1072 to1360 at1440; actual390/200% and long real-message screenshots plus Rule10 are in docs/EmailDispatch-Gmail-Layout.md. Initial49-test run had48 passes and one navigation-response assertion defect; corrected focused reading test passes1/1. Final routine/package results are recorded in that receipt.

## 2026-11-02 — parent mobile visual correction
Parent accepted the desktop reading structure but measured excessive mobile toolbar rows. Changed the shared mobile toolbar layout to put Inbox and current work status on one row and keep real commands in the next wrapping rows, using their existing semantic groups. Exact unmatched Drive toolbar137.8px at390 (<=140px),36px buttons, no hidden controls or clipping. Added regression assertions for toolbar height/alignment. Source full49/49,0failed/skipped,45sec passed after this correction; actual mobile screenshot sent to parent for final visual acceptance.


## 2026-11-03 - Visible focus on Bootstrap controls; time cells wrap
- Bootstrap's .btn:focus-visible and .form-control:focus/.form-select:focus (specificity 0,2,0) set outline:0 and beat this file's element focus rule (0,1,1), so buttons, fields and selects had no visible keyboard focus. Added the same 3px #4488e3 outline for .btn, .form-control and .form-select :focus-visible, at equal specificity and loaded later.
- Removed .ed-grid .ed-time-cell{white-space:nowrap}, added in 5cc660b with no recorded reason. The grid is table-layout:fixed, so the one-line date and age was wider than its 16% column and spilled under the Status pill, where it was hidden ("11/3/2026 12:0" at 200% zoom; also at 1440px). Received and Last active now wrap to two lines.
- Both found by the b284867 review walkthrough (UI-STD-01 Rule 10). The walkthrough's spill check failed before the change (2 time cells at 1440px) and passes after (0 at 1440px, 390px and 200%). Focus samples show a solid 3px outline on select#state, textarea#note-text and the buttons focused after each dialog closes.
- Validation (2026-11-03, before commit): EmailDispatch.Tests Debug build 0 errors. ReviewWalkthroughTests 1/1 (8 s) at 1440x900, 390x844 and 720x450 CSS px at device scale 2, serving the 0.2.1 assets. EmailDispatchFlowTests and EmailRuleSeedTests 20/20. Routine EmailDispatch.Tests filter 40/40. Read-only SQL check: 0 fixture observations left, 0 Requeue-evidence rows, 0 Superseded rows. Screenshots reviewed by the agent. Nothing deployed.

## 2026-11-03 - Detail readability (detail hunks only)
- Removed the .ed-proposal, .ed-proposal .ed-instruction and .ed-instruction rules and the mobile .ed-instruction padding. The #proposals block they styled no longer exists (UI-STD-01 Principle 14).
- Added a bottom border on .ed-decision:last-child, so the last decision is visibly separate from the message body, and a top margin for the decision's .ed-exact evidence link.
- Added html[data-keyboard=false] [id^=instruction-]:focus{outline:none}. The evidence label receives programmatic focus after the link is clicked, and a mouse click should not draw a ring there; keyboard focus keeps the outline.
- Validation (2026-11-03, source only; nothing committed or deployed): Buffaly.Dispatch.sln Debug build 0 errors (the 18 warnings are existing NU1902/NU1903, CA2200 and SYSLIB0014 warnings from buffaly-development). The routine EmailDispatch.Tests filter ran on the shared tree, which also held the concurrent archive edits: 34 passed, 58 failed, 3 skipped of 95 without the documented environment variables; 72 passed, 23 failed of 95 with only EMAIL_DISPATCH_CONFIG set. The six failure messages read were setup failures (ExactMessageProjectionTests: explicit capture or repair flag required; HealthcareProcessorTests: ArgumentNullException for path). The other 17 were not inspected, flow and seed were not run together, and EMAIL_DISPATCH_EVIDENCE was not set. ReviewWalkthroughTests (LiveStandalone) was not run after this change, so there are no screenshots of it yet. Integration, final validation and the commit were handed to Email Dispatching 11-3.

## 2026-11-03 — isolated formatted HTML email
Shared ed-email-frame style supplies full-width borderless email surface without inheriting app CSS or clipping the email body. No app font or command changes. Formatting/isolation fixture1440/390 passes; auto-height stable and original email CSS retained inside frame. CombinedUI6/6, routine43/43 pass.

## 2026-11-03 — stable Buffaly-only destination picker
Added shared ed-dialog-picker geometry: viewport-bounded fixed dialog/frame, scrolling body/results, stable scrollbar gutter and reserved pager/footer. Both destination modes reuse it; confirmation/note sizing unchanged. Fixes intrinsic resizing on result changes. Per-animation-frame1440/390 typing/loading/empty/paging/selection/error geometry test passes; five existing UI regressions pass.


## 2026-11-04 — keep Send reachable when the picker is zoomed
Replaced picker viewport-unit height with percentage-of-containing-block height and explicit percentage max-height. Under CSS zoom the old 100dvh grew the physical modal past the visible window: reproduced at1120x850/150%, dialog y-188.5 height1227, footer y880.6..1038.5 below850. Existing ed-dialog max-height used viewport units too. Percent constraint keeps outer frame bounded; body scroll and fixed footer, result height/stable gutter and both picker modes remain. Origin e3bdc5e fixed search flicker; preserve that geometry guarantee, server paging and explicit Send. UI-STD-01 task walkthrough: choose session, enter optional instructions, use the existing Send/Cancel footer; no new controls/styles/commands. New short/desktop/phone/150%/200% test passes six view configurations, hit-tests Send and clicks it against intercepted transport exactly once per configuration, no real sends. Existing per-frame loading/search/empty/paging geometry and exact-request/background modal tests pass; focused4/4. Installed verification follows.


## 2026-11-04 — installed footer acceptance
Local package0.1.33 installed with stylesheet0.2.7. Same six-view hit-test/intercepted Send-click proof passed against actual private endpoint alongside background modal timing/failure recovery3/3. Screenshots/rectangles in Email Dispatching11-3/artifacts/picker-footer/installed; CSS zoom is an equivalent reproduction, not a measured claim about Matt's browser settings. No real email sent/changed; no core/SQL/protected process changes.

## 2026-11-04 — shared inline thread reader presentation
Added conversation-reader contextual layout in the single shared stylesheet: omit duplicate selected subject/Back (thread owns both), keep existing evidence/archive toolbar, modest reading inset and selected compact-header indication. Inline reader row spans both existing Grid columns; no new font/icon/button vocabulary. Rules apply only while mounted inside Conversations, leaving Review unchanged. Compact context explicitly requested by Matt (UI-STD-01 Principle6 scoped override); existing read-only Inputs/sandbox/dispatch owner preserved. Source browser1440/390 combined/thread/single/review tests pass in focused9/9; actual Gmail1/1 and routine48/48 pass; installed visual evidence follows. Broad Review UI two baseline failures reproduced with unchanged assets, not introduced here.


## 2026-11-05 — match sibling list styling in the shared owner
Review and Conversations already share grid/type/status styling, but Conversations omitted the ed-toolbar gap and heading wrapper. Shared heading .ed-actions now removes generic content-action top margin so title/count/commands align; shared .ed-search button cannot flex-shrink or wrap its icon/label. No new fonts, colors, icons, page theme, hidden data or behavior changes. Rule10: find/open a conversation or select finished conversations/Archive selected; search/Previous/Next serve finding, shared archive serves selection, no added commands or help. Conversation message count/reply status and Review-specific filter/sync retained. Computed-style parity and toolbar geometry at1440/390 pass1/1; combined selection/retry/poll/warm regression4/4 and routine54/54 pass. Installed proof follows publication.


## 2026-11-05 — usable sizing for every dialog task
Matt rejected the 300px dispatch confirmation/note field. The shared dialog owner now sizes instruction forms to 48rem (768px), pickers to 60rem (960px), and decision-only confirmations to 30rem (480px), bounded by the containing viewport. Every instruction editor has a 12rem minimum writing area and vertical resizing. All dialogs share a shrinking/scrolling body and nonshrinking command footer; percentage bounds preserve the earlier short-screen/CSS-zoom fix. Picker stable results/pager/footer geometry remains owned here. No command, authorization, transport, draft, or routing logic changed. UI-STD-01 Rule10: confirm/repeat send with optional instructions, ask for reconsideration, choose a destination, choose a rule session, or stop a rule; each uses its existing primary action and Cancel, with search/paging/selection only for the picker tasks.
Validation: ModalUsabilityTests passes 30 combinations (six tasks at desktop1440x900, short1120x650, phone390x600, landscape844x390 and desktop200% CSS zoom), asserts writing room, hit-tests footer commands and cancels without command writes. Focused picker/decision/repeat/rule suite15/15; routine51/51. Broader legacy journey run9/12: pending-action assertion and missing real-rule prerequisite reproduce with unchanged HEAD assets; installed Coastal prerequisite also unavailable. They are not claimed passing. Installed acceptance is recorded in the delivery report after publication.

## 2026-11-20 — pending email frame
Shared ed-email-frame-pending suppresses the iframe's visible height/margins while preserving layout/ResizeObserver execution; the independent captured text remains visible. Ready and user text-view states use the same shared rule. No per-page sizes, fonts or button styling.

## 2026-11-28 — Implement corrected single-email account management
Adds shared account-selector, account dialog and bounded form layout rules in the existing stylesheet; no separate UI framework or page font-size overrides.

Actual validation: Release graph compiles using the existing Host SDK binding; 46 focused tests pass, zero failures/skips, including real guarded SQL save/reload and connection-to-stored-body fixture flow. Four source JavaScript syntax checks pass. Live hosted .com login/body is not claimed: users/get-user-by-email returns null for matt@intelligencefactory.com. Full unconfigured suite was not a pass (configuration/opt-in requirements); no remote users/grants/schema/mail writes or production deployment. Local package/deployed-browser verification is recorded separately in the delivery receipt.
