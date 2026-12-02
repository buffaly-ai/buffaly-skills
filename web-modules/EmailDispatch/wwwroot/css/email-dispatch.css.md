# Email Dispatch shared visual owner

## 2026-12-02 - Keep grouped commands visible in conversation context
Remove the old rule that hid the entire shared message toolbar when record navigation was absent. Gmail's grouped dispatch toolbar must remain available when the same selected email is read with conversation context. Existing subject/back suppression, shared menu anchors, controls and styles remain authoritative; no page-specific replacement styling.

## 2026-12-02 - Explicitly requested command dropdowns
Shared native-popover menu styling reuses established color, radius, shadow, button, icon and focus tokens. Implicit anchors and flip fallbacks position Reply/More/Buffaly choices next to their triggers with viewport width/height bounds and scroll. Remove unused reader label-editor styles. Focused source101/101 passes, including actual-shell mobile/200%CSSzoom toolbar geometry and open menu bounds. No page-specific replacement toolbar or hidden mail capability beyond Matt's requested label removal.

## 2026-12-02 - Reading-first consolidated toolbar and envelope
Matt rejected wasted top space. The single shared reader toolbar lays out its existing native/dispatch children together rather than forcing Back and commands onto separate rows; familiar secondary commands use existing named icon targets, dispatch uses existing light buttons, and Reply remains the single primary. Subject/envelope spacing and frame margins shrink without hiding recipients or functions. Native Mail reuses the approved sender/date/recipient owner; its dispatch status no longer creates a second bordered panel. The shared header has a smaller chooser allocation and tablet rail. Application-width container queries preserve responsive geometry under200%CSSzoom rather than letting navigation turn into a vertical header. Existing text tokens, shared buttons, touch targets and all dialogs remain authoritative.
Final source93/93 passes,0fail/skip; five new realistic long-envelope desktop1440/1040/tablet768/phone390/200%zoom checks include visible actions, full To/Cc, toolbar/subject/body bounds, no overflow and zero mutations. Initial fixture null Items and obsolete standalone-Reply route expectations were corrected, not claimed as product defects. Installed page/screenshots are verified after canonical publication.

## 2026-12-01 — compact Gmail-style original recipients
Matt's explicit Gmail-format correction replaces the Review recipient table, overriding only that earlier Inputs presentation choice. Shared ed-recipient-header/ed-recipient-group styles use the existing muted palette/text scale and baseline-aligned wrapping; no card, stripe, border, collapsed details, new size token or page-local stylesheet. Header remains directly below sender/date, all roles readable. Existing native-mail facts and unrelated Inputs tables keep their styling. Computed flex layout, safe all-role text, mobile/tablet overflow and original-message desktop/phone screenshots pass within isolated26/26 focused tests. Actual installed evidence follows normal publication, not claimed by source-only tests.

## 2026-11-30 — compact state-and-action row groups
Adds shared ed-row-state wrapping alignment and ed-row-actions geometry so applicable inline controls sit beside the status without adding a column. Existing compact icon buttons supply targets/icons; the primary variant uses the existing accent palette. Navigation remains a link and only its alignment/target is specified. No page stylesheet, font size, new icon library, status vocabulary or backend behavior. Desktop/tablet/390 source screenshots inspected; three actual fixture inline cases and existing shared-control/selection/mailbox/reader checks pass within final33/33, zero skips. The initial expanded run's obsolete accelerated account mock timed out separately and is not counted green. Source JS checks and Release build pass. Installed visuals are verified after normal package activation, not claimed by these source screenshots.

## 2026-11-29 — Inline reply cascade correction
Real managed-browser readback found the earlier two-class inline rule lost to the later .ed-view.ed-compose rule, retaining a nested compose sheet. Give the existing inline variant the full three-class selector; no new visual language or layout. Focused EverydayMailTests now asserts no shadow and zero corner radius for the mounted reply and passes 5/5, zero failures/skips. The earlier 27/27 whole focused result remains valid for behavior but did not catch this computed-style defect. Refreshing only client-owned fixture static assets and recapturing the reply is required; no installed-package or production activation.

## 2026-11-29 — Shared rich-compose, recipients and safe preview surfaces
Adds application-owned styles for reusable compose controls: wrapping recipient chips with shared removal commands, bounded inline/raster images, contenteditable writing surface and format controls. No page stylesheet, new font size, icon library or per-view button style. The same draft section mounted below a conversation uses ed-inline-compose to remove its standalone sheet shadow/radius rather than nest a card inside the reader. Existing Inputs/Grid/command/dialog owners remain. Final focused Release27/27,0failed/0skipped includes existing desktop/390 geometry and new real-controller controls; managed CDP real fixture proof at1013 width has no page overflow. Final inline surface also has a scoped no-shadow rule; source static assets only, not installed or production publication. Remaining unread/snippet/count design is not rendered with guessed values.

## 2026-11-29 — Review P2: visible compose Message label
The exact reviewed0.1.92 package and current source clipped .ed-compose-body-label to1px and explicitly justified a captionless editor. That violates canonical UI-STD-01 Rule6.3; the Gmail-like request is not an override. Replaced the clipping/absolute-position rule with spacing only, preserving the existing application-wide label typography, display and color. The label aligns with the envelope/body inset without a new visual variant. Search markup now uses the existing visible .ed-search>label owner. No control, command, contract, font-size or behavior change.

Validation: extended actual-controller regression checks Search mail and Message with empty/populated values at1440/390, nontrivial rendered dimensions, clip:auto/clip-path:none and no page overflow. Hidden-label baseline failed; final focused Release22/22 passed,0failed/0skipped. Real managed-browser saved draft39 in the existing isolated58432 fixture has a visible Message label,24px tall with clip:auto, and no mutation request. Source history/index cache key0.7.4 updated together. Normal running5137 remains the restored0.1.91; no runtime package activation or remote backend operation is part of this correction.

## 2026-11-29 - Correction: remove styles for the replaced reader layout
This follows the reader and Evidence corrections to the first redesign commit (1fc7cb6). The reader again uses the shared facts table with one command row, and Evidence no longer prints JSON.

- Removed `.ed-recipients`, the custom `#mail-message-facts` grid, `.ed-reply-actions` and the label-editor action rules, because their markup no longer exists.
- Added `#mail-message-facts .Inputs.table{max-width:48rem;margin:0}` so the restored striped facts table keeps a readable width beside the Gmail-like reader.
- No page font-size was introduced (Rule 3.7). Font Awesome 5 only. No markup contract, business, authorization or transport change.

Validation: the focused Release filter passed 21/21 with 0 skipped. In the genuine managed-browser walkthrough on 127.0.0.1:58432, the reader, Inbox, draft, Review, Conversations, Rules, Accounts and Evidence were captured at 1440, and the Inbox, reader and draft at 390. Document `scrollWidth` stayed 390 on the phone views.

## 2026-11-29 - Gmail-like redesign of every workspace screen
Matt asked for every screen to be restyled "until it looks much more like Gmail" because the previous look was poor. This stylesheet remains the only visual owner. It was rewritten to a Gmail-like reading surface: a light shell with a left navigation rail, compact rounded navigation and folder links, quieter grid rows with lighter separators and hover tint, compact time and status cells, a calmer reader header, Gmail-style primary and secondary buttons, and consistent dialog sizing. Gmail is used only as a visual reference: no Google branding, logos or non-functional controls were added.

Specific rules added in this batch:
- `.ed-envelope-row` uses `font-size:.875rem` so the From, To and label lines share one 14px size.
- `.ed-compose-attachments` uses `font-size:.875rem` (14px) to match the compose fields.
- Narrow navigation uses reduced padding. Read-only `td.InputLabel` is 6.5rem wide, or 12rem at 768px and wider.
- The `#accounts` grid stacks at 700px and narrower so the account table does not overflow on a phone.

Preserved: the UI-STD-01 striped `Inputs table table-condensed` details, Grid lists, shared confirmation dialogs, no collapsed content, and Starred stays removed (baa31d0). No markup contract, business, authorization or transport change was made through CSS.

Validation: the focused Release filter `MailStarRemovalTests|NativeMailWorkspaceTests|SelectedMailboxRouteTests|MailWorkspaceContractTests` passes 21/21 with 0 skipped after the final CSS edits. In the real managed CDP browser on the ClientWorkspace host (port 58432), every dialog was checked at 390x600, 844x390 and 720x500: the submit buttons stay in view and there is no horizontal overflow. Inbox, draft, Review, Evidence, Conversations, Rules, Accounts and dialogs were captured at 1440 and 390 widths. Mail screens were rendered with sample read data from stubbed read methods, and a guard recorded zero mutation calls. `PackageInstallationTests` was not run, because it is gated on an installed package and package installation is out of scope.

## 2026-11-29 — Keep shared search editable and navigation wrapped
Managed-browser real Spam walkthrough showed the query input collapsed beside label/date filters at1008px. The shared search group now has a24rem flex basis so filters wrap before consuming its width; inline search labels retain normal unbroken text and alignment. Shared navigation also wraps after Mail was added, fixing observed390px overflow. No new font, color, button or page-local style. Final focused browser/API-contract regressions pass7/7,0skipped; search remains at least120px at1008/390 with no page overflow, while earlier mailbox isolation, autosave/stale and uncertain-send protections pass. Real managed-browser screenshot workspace-spam-fixed.png was inspected and shows a usable search field with separate filters. Account/Compose/reader use the same owner; no Rules redesign or production activation.

## 2026-11-29 — Shared tab appearance for native mail folders
Added the application-wide nav-tabs rule in this sole visual owner, following the actual canonical shared tab source: inactive links are plain, hover is tinted, selected tab is white and joined to the content, and keyboard focus uses the theme outline. Uses Dispatch palette and existing framework geometry; no page-local styles or new font/icon system. New mail folders use this owner. Release fixture tests pass 5/5 after the change; real managed-browser visual/task walkthrough remains pending. No production/package activation.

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


## 2026-11-29 — Shared mailbox workspace and compact compose geometry
Added one shared workspace/navigation/content layout, folder-link selection state, rounded search group, responsive filter row, compact mail-grid columns, icon-command spacing and compose envelope/body/footer geometry. All styles live in this existing module-wide visual owner; existing font scale, button variants, Font Awesome, striped Grid/Inputs and tab rules remain. Folder links are navigation, not a custom tab strip. Desktop navigation remains beside the task; at narrow widths folders wrap above the content rather than becoming collapsed/hidden. Review's own layout is unchanged.
Validation: Release focused8/8 passes including existing1008/390 search-field width/no-overflow and selected-account regressions. Managed CDP screenshots of real Inbox, reader and existing draft37 were inspected. Compact dates reduce actual Inbox25-row height from about2116px to1557px at the browser's1013px content width without deleting data; exact timestamps and full participant values remain accessible as titles/read details. No independent stylesheet/font system, production activation or backend change.

## 2026-11-29 — Draft status in the existing compact mail row
Added ed-mail-state column geometry in this sole shared visual owner. At narrow widths state occupies the same top-right slot that mail timestamps use; the subject continues on its own full-width second row. The generic subject selector excludes the status cell. This prevents the new state cell from overlapping/intercepting subject navigation at390px. Existing status typography/colors come from ed-status; no font, button, icon, page stylesheet or hidden content was introduced.
Validation: initial actual-shell test timed out because a status td intercepted the submitted subject link. After this layout correction all21 focused Release checks pass,0failures/skips,26seconds, including normal real clicks on all three draft states at390px and retained desktop/phone composition/search/navigation. Local installed visual verification is separate in the session report.


## 2026-11-30 — Shared native unread and summary presentation
The existing sole visual owner adds unread row weight and ordinary snippet/count spacing, attachment marker alignment and folder badge layout. No page stylesheet, font-size/icon library/button style or hidden required detail. Full participants remain accessible via existing title/details rather than removed. Shared Grid/Inputs/command owners and prior phone geometry remain.
Validation: final actual-controller40/40 includes previous desktop/390 layout/label/draft status/reader tests and new unread/attachment summary rendering. Real managedCDP summary and recipient/draft screenshots inspected at1013px; badges98 and escaped snippet are native server values, not painted fixtures. Browser screenshot tool timed out on two captures without navigation; fresh document capture succeeds, with no alternate browser or fabricated image. No normal installed/production publication.


## 2026-12-02 — shared account-selector status wrapping
Existing shared shell account block uses labelled two-column grid with minmax width and a wrapping other-account notice below its selector. Existing font tokens, colors and controls reused; no new page-local visual system or commands. AccountSwitcher tests prove1440/390 no horizontal overflow and stable keyboard selection. Actual installed screenshots required separately. See docs/EmailDispatch-AccountAwareness.md.

## 2026-12-02 — less scattered mail workspace
Shared header uses an intentional one-row wide / two-row medium structure, narrower mailbox rail, compact always-visible filters, and a selection-only action row. Subject/count/attachment stay on one line with the existing snippet beneath. Mobile selection cells no longer share the subject's grid position. Existing tokens, icon-button geometry, focus, touch and zoom owners remain authoritative; no per-page stylesheet or collapsible was introduced.

## 2026-12-02 — Gmail-reference mail hierarchy in the shared owner
Search-first geometry, quiet folder/filter commands and a three-line conversation hierarchy replace the visual table headings and permanently exposed search fields. Grid markup/paging/selection remain; one continuous list has actual unread-white/read-tonal contrast and selected tint. Shared font family is explicitly Arial/Helvetica/sans-serif; existing text scale and Font Awesome remain. Decorative initials use the existing accent tokens, never fake contact photography. Narrow mail navigation scrolls on one row instead of wrapping into several rows; sender/time sit above subject/preview with non-overlapping selection. All rules remain in this application-wide owner, not a page stylesheet. Source74/74 passes at390/768/1100/1440 and200% CSS zoom, with actual transport fixtures; desktop and phone screenshots inspected. Real installed verification is recorded separately.


## 2026-12-02 — Comfortable compact conversation rows
Refines the existing shared three-line mail row only: lighter dividers, .75rem desktop/.625rem phone vertical padding,2.25rem decorative initials and .75rem gap. Preview uses the existing smaller shared text token, leaving the subject primary. No new page stylesheet, text scale, control, hidden capability or behavior change. Source76/76 pass includes five viewport/200%zoom layout cases; ordinary rows stay below96px while preserving hierarchy, native selection and no horizontal page overflow. Actual package-backed live screenshots follow in the mail-polish report.
