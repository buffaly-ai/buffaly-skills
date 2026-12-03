# Workspace.js history

## 2026-12-03 — Proposed shared mail workspace design v1.2 (not implemented)

C1/U1-U5: single workspace controller with explicit host capabilities, lifecycle, native queued cancellation and full-navigation leave guard. B1: commands never shadow the host adapter. S2: report authorized folder counts to the native badge.

The design supplies a complete proposed patch and preserves existing authentication, mailbox ownership, provider capabilities, selected-package ownership and prior history. Behavior matrix: normal mail entry/message/compose and both host adapters must work; no-mailbox, paused/omitted, zero/count failure, account switch and pending send must retain their existing authorization and safety boundaries. Header entry uses the staff UserMenu section boundary, not anonymous/utility pages. Native dialogs/striping use existing CRM owners.

Validation at design time: patch applicability, 11 JavaScript syntax checks and 13 deterministic artifact-overlay tests passed, as recorded in shared-mail-design/v1.2/validation.json. These tests are not real browser, kScript execution, endpoint, package-build or provider-send proof. Implementation must append actual build/local UI/package results and limitations before committing this source.

B2/C1/U3 review amendment: generated ObjectAsync methods own request settlement in both hosts; actual foundation Promisify and generated-client rejection/success are covered by tests, in-flight badge invalidation retries immediately, and the native badge uses noti-icon-badge.

## 2026-12-03 — Implemented shared controller, native grid keys and identity pause

Extracted the existing Dispatcher mail controller behind explicit host adapters, retaining its requests, draft revisions/pending-send keys, provider-specific iframe policy and native cancellation capability. Command DOM variables do not shadow the adapter. Folder observations drive the native badge without a duplicate poller. Conversation/draft, thread-message and attachment rows now emit their actual kcs:RowKey so Grid4—not custom page CSS—owns native striping; the shared table helper also keys draft-file rows. checkMail skips a hidden workspace, preventing background refresh after the native identity-change handler hides old-account content. Before/after request identity guards remain unchanged.

Validation: 17/17 shared Node tests passed, including both real adapter wrappers reaching renderReview and both hidden-root polling guards. Real selected local UI showed25 rows,12 Alt rows,zero Selected rows; checkbox one/select-all25, server search page-99 yielding one row and clearing selection, row-to-reader navigation, captured To/Cc, attachment grid, and saved/reopened local draft worked. Cross-tab switch hid the old workspace/badge with one warning and no toast after31seconds. Desktop/mobile screenshots have no page overflow; subject rendering and full participant titles remain intact. Dispatcher Web Release build passed; no real provider send, full provider end-to-end run or production deployment is claimed.

## 2026-12-03 — Shared tab links and primary submission-status command

Folder links now use nav-link, retaining all seven routes, icons, counts, active and aria-current behavior. submission renders Refresh status as the sole primary available action, rather than leaving a submitted view without a primary command. This accompanies the native adapter's command relocation and removes no capabilities; send/cancel/recovery requests and standalone layout remain unchanged.

Validation: Node20/20; real-shell intercepted standalone browser15/15, including seven folder routes with exactly one active/current tab, Inbox unread3, bounded paging/search and existing exact pending-send recovery. Current source script hashes match that test output. Actual native private-clone browser traversed seven folders; submitted and explicit already-submitted pending recovery render Refresh status in the template slot with no Compose and no new Submit request. Synthetic attachment add/remove and draft Save worked. No live send or deployment.
