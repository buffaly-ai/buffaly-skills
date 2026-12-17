
## 2026-12-13 - Restricted workspace mail, manual sending only

Define the optional WorkspaceMailboxSkill beside the existing read-only skill. Select 17 named operations for inbox browsing, folders, unread counts, conversation and message reads, addresses, attachments, state and versioned IF.Mail drafts. Manual provider handoff only; no send or arbitrary route. Gmail supports inbox and existing search/read paths, not native draft writes via these endpoints.

Release module and BuildOnly package using local staging worker SDK passed; normal and three CRM graphs had zero diagnostics. Four normal interpreter calls and 48 focused tests passed. Full suite: 183/184; unrelated OutreachNormalMechanismTests Razor presentation assertion failed. No deployment, live mailbox or OAuth change.

## 2026-12-13 - Selected personal Gmail drafts

Add six explicit Google draft actions and retire the prior text-only workaround. Guide the User to review and send from Gmail Drafts only after confirmed save. No send action; uncertain writes require inspection. Source IDs required for replies; forwarding copies text only.

Release staging SDK: 49 focused tests passed; BuildOnly normal plus three CRM profiles passed, six controlled action calls. Full 184/185: unrelated OutreachNormalMechanismTests Razor assertion failed. No live Gmail, deployment or consent changes.

## 2026-12-13 - Separate schedule discovery
WorkspaceScheduleSkill exposes ToReadSalesSchedule through the same installed User facade. Only two UTC dates are accepted. Distinguish Google and authorized CRM rows, treat events as data and never infer free time from missing Google results. Mail remains draft-only. BuildOnly passed all three CRM profiles and normal workspace with ten synthetic calls including schedule. No live calendar or mailbox.


## 2026-12-13 - Direct Google Calendar operations for sales reps
Extend WorkspaceScheduleSkill with selected calendars, paged event query, detail, create, edit and delete. Require exact IDs and version, explicit user intent, unambiguous times and no guests. Keep mail draft-only. Daily briefings stay in Feeding Frenzy.
Release: Commerce 105/105, tools 185/186 (known Razor presentation failure), BuildOnly three CRM profiles and normal workspace with 16 controlled calls. Synthetic Google only, no live account acceptance.

## 2026-12-14 - Direct linked IF.Mail sending and replies
Expose ToStartLinkedEmailDraft, ToSendLinkedEmailDraft and ToGetLinkedEmailSubmission in normal workspace. Require explicit user instruction and exact sender/revision readback. Gmail and primary sending remain manual.
Release: both SQL/HTTP modes passed with captured SDK sends for New/Reply/ReplyAll, correct From and thread, stale/foreign rejection, replay and unlink before dispatch. 49 switcher cases passed. No external sends or deployment. Normal workspace offline 26 actions and 20 controlled calls; agent suite 188/189, unrelated assisted-calling Razor source assertion failed. Filtered shared authorization test required suite settings initialization and passed in full run.

## 2026-12-16 — Separate personal Google Docs discovery
Include GoogleDocs.pts beside the existing PersonalMailbox import so the normal connected workspace gets the four read-only Docs tools without importing embedded CRM transport. Existing mailbox and calendar declarations are unchanged. The server binds identity and required scope; no Root credential fallback.
Actual validation: C# adapter build and 2/2 fixed-read/parser fixtures pass. Full normal workspace qualification is not yet successful: existing shared export lacks Calendar.Actions.pts and BuildOnly stops at the earlier Administrator gate. Staging IIS site is currently stopped; no live document proof, deployment or restart.

### 2026-12-16 — Final fresh ordinary package
Repaired canonical exporter and explicitly complete staging worker SDK now qualify the normal workspace and all three CRM profiles with zero diagnostics. The existing 26 mail action declarations and 20 controlled mail/calendar calls remain. The four Docs reads execute eight success/refusal calls through the actual User ToRunAction wrapper and deferred-result owner with fixture host callback, binding and transport. This is not full Host policy/semantic search or live persisted identity/Google proof. No installed skill files, connection enrollment or protected processes changed; staging remains stopped.

## 2026-12-17 — Restricted sales base v1

Keep personal Docs and linked submission in the standard workspace wrapper. Share the remaining definitions to prevent sales drift. Release BuildOnly with the staging worker SDK resolved 129/130 standard contracts plus 48 sales additions; only linked submission excluded. Four negative parity fixtures rejected. Isolated sales proof passed 32 CRM, 18 inherited and 8 Docs calls. 191/192 module tests passed; known unrelated Razor literal assertion failed. No live provider calls in these checks.
