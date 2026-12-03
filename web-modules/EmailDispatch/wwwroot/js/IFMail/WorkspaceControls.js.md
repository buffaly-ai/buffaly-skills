# WorkspaceControls.js history

## 2026-12-03 — Proposed shared mail workspace design v1.2 (not implemented)

C1/U1-U5: relocate shared controls; inject host feedback/modal/status; retain foundation grid and generated Object request owner. S3: native row striping remains with the CRM; standalone opts into its existing look.

The design supplies a complete proposed patch and preserves existing authentication, mailbox ownership, provider capabilities, selected-package ownership and prior history. Behavior matrix: normal mail entry/message/compose and both host adapters must work; no-mailbox, paused/omitted, zero/count failure, account switch and pending send must retain their existing authorization and safety boundaries. Header entry uses the staff UserMenu section boundary, not anonymous/utility pages. Native dialogs/striping use existing CRM owners.

Validation at design time: patch applicability, 11 JavaScript syntax checks and 13 deterministic artifact-overlay tests passed, as recorded in shared-mail-design/v1.2/validation.json. These tests are not real browser, kScript execution, endpoint, package-build or provider-send proof. Implementation must append actual build/local UI/package results and limitations before committing this source.

B2/C1/U3 review amendment: generated ObjectAsync methods own request settlement in both hosts; actual foundation Promisify and generated-client rejection/success are covered by tests, in-flight badge invalidation retries immediately, and the native badge uses noti-icon-badge.

## 2026-12-03 — Implemented shared controls with native grid formatting ownership

Moved the reusable Dispatcher controls into IF.Mail ownership while retaining standalone exports through a thin adapter. PagedGrid.OnComplete now invokes the optional host.formatGrid(ContentControlID) exactly once; the CRM supplies OnFormatGrid, while Dispatcher supplies no native formatter. Passing only the host ID avoids the foundation's search HTML rewriting in thread/attachment grids. Existing GridSelection still owns checkbox insertion, selection and bulk-operation locking; the foundation owns row clicks/Alt striping. Generated ObjectAsync methods own Promise rejection; native notification/modal/status owners remain injected rather than copied.

Validation: shared Node suite17/17 passed, including exact generated-client/foundation rejection, optional formatting callback, adapter initialization and reader hooks. Real local UI proved native striped/bordered tables, zero spurious Selected rows, one/select-all checkbox behavior and server search longer than3characters without corrupting rows. Dispatcher Web Release build passed with no missing export errors. No provider send or standalone live-provider browser acceptance is claimed.
