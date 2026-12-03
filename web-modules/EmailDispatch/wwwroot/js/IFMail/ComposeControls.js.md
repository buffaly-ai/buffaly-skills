# ComposeControls.js history

## 2026-12-03 — Proposed shared mail workspace design v1.2 (not implemented)

C1/U2-U5: one recipient/rich-editor/composer/attachment-preview owner, preserving complete DraftContent and Gmail reuse. Preserve native bound-display CRLF/null/empty semantics when sharing the richer editor.

The design supplies a complete proposed patch and preserves existing authentication, mailbox ownership, provider capabilities, selected-package ownership and prior history. Behavior matrix: normal mail entry/message/compose and both host adapters must work; no-mailbox, paused/omitted, zero/count failure, account switch and pending send must retain their existing authorization and safety boundaries. Header entry uses the staff UserMenu section boundary, not anonymous/utility pages. Native dialogs/striping use existing CRM owners.

Validation at design time: patch applicability, 11 JavaScript syntax checks and 13 deterministic artifact-overlay tests passed, as recorded in shared-mail-design/v1.2/validation.json. These tests are not real browser, kScript execution, endpoint, package-build or provider-send proof. Implementation must append actual build/local UI/package results and limitations before committing this source.

B2/C1/U3 review amendment: generated ObjectAsync methods own request settlement in both hosts; actual foundation Promisify and generated-client rejection/success are covered by tests, in-flight badge invalidation retries immediately, and the native badge uses noti-icon-badge.

## 2026-12-03 — Implemented shared composer controls

Extracted the existing standalone composer controls into the external IF.Mail source owner; both host adapters consume the same recipient/editor/attachment behavior. Native plain-text baseline preservation remains lossless until explicitly edited/converted; provider transport and authorization stay outside these controls. The existing Dispatcher adapter retains its public export names.

Validation: selected native package and Dispatcher Web Release builds passed;17/17 shared Node tests include lossless CRLF/CR/null baseline and adapter initialization. Actual local UI created draft59, edited its subject/plain text and saved it, with Draft saved and a corresponding Drafts row. Native message/attachment rendering also worked. No Send was clicked, worker started or production deployment performed; live provider delivery is not claimed.

## 2026-12-03 — Scoped command lookup for native template ownership

create now accepts an optional commandRoot. find resolves within the workspace first, then that explicit command area; standalone callers retain their existing default document/workspace behavior. This supports moving native draft buttons into SimplePage.CommandButtons without a global DOM lookup or duplicated composer. No editor, recipient, draft-content or transport changes.

Validation: scoped native and standalone command-builder regression passes in Node20/20; actual private-clone native Save, cancelled Send, attachment upload/removal and submitted/pending status commands work after relocation. Standalone real-shell intercepted-browser NativeMailWorkspaceTests Release15/15 passes, including confirmations, stale/autosave, exact explicit pending-send recovery and save-before-close. No external send or production deployment.
