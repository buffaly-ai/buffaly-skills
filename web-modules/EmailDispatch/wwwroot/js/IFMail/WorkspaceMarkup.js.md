# WorkspaceMarkup.js history

## 2026-12-03 — Proposed shared mail workspace design v1.2 (not implemented)

C1/U1-U5: move the complete workspace, composer template and mail dialogs out of standalone HTML; safe static markup, scriptless by default.

The design supplies a complete proposed patch and preserves existing authentication, mailbox ownership, provider capabilities, selected-package ownership and prior history. Behavior matrix: normal mail entry/message/compose and both host adapters must work; no-mailbox, paused/omitted, zero/count failure, account switch and pending send must retain their existing authorization and safety boundaries. Header entry uses the staff UserMenu section boundary, not anonymous/utility pages. Native dialogs/striping use existing CRM owners.

Validation at design time: patch applicability, 11 JavaScript syntax checks and 13 deterministic artifact-overlay tests passed, as recorded in shared-mail-design/v1.2/validation.json. These tests are not real browser, kScript execution, endpoint, package-build or provider-send proof. Implementation must append actual build/local UI/package results and limitations before committing this source.

B2/C1/U3 review amendment: generated ObjectAsync methods own request settlement in both hosts; actual foundation Promisify and generated-client rejection/success are covered by tests, in-flight badge invalidation retries immediately, and the native badge uses noti-icon-badge.

## 2026-12-03 — Implemented one shared workspace markup owner

The shared owner mounts existing list, reader, composer and dialog IDs for both adapters instead of keeping two diverging page bodies. Native integration maps dialog markup onto existing CRM ModalControl sizes; standalone retains its native dialog lifecycle. Command placement is explicitly injected by the native page, not inferred from an unrelated layout.

Validation: native selected Release/Razor/kScript and Dispatcher Web builds passed. Real local desktop/mobile Inbox, reader, attachment table, composer and Drafts screenshots render the shared markup; checkbox selection, server search, row navigation and save-draft worked. Opus independently inspected and accepted the screenshots. No live-provider send, deployment or generated API/schema change.

## 2026-12-03 — Use the shared folder-tab owner

Add nav nav-tabs to the existing mail-folders navigation without changing IDs, routes, unread badges or command containers. The existing host themes now own selected-folder appearance; native command containers are moved by WorkspaceNative, not duplicated in this shared markup. This corrects UI-STD-01 Rule9 from the withdrawn review approval.

Validation: Node20/20 includes the shared tab markup regression; standalone intercepted-browser15/15 includes all seven active/current routes and unread counts at desktop/phone sizes. Actual native authenticated browser showed shared selected-tab styling and retained counts. Opus reviewed the correction and real reader/reply/submitted/pending screenshots and approved it for commit. No provider send or deployment.
