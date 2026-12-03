# email-sender-exclusions.js

Client owner of the selected account's ignored senders. Server owner: EmailSenderExclusions through the generated EmailSyncAccounts client (GetIgnoredSenders, IgnoreSender, IgnoreEmailSender, RestoreSender). Uses the shared PagedGrid, SingleGridSelection, dialog, confirmation, run and notify owners; no page styles, formatters or client filtering.

## 2026-12-03 — created
Accounts shows Ignored senders for the selected connected account with server search/paging, Ignore a sender (short form) and Restore sender for a selected row (confirmation); both commands are buttons in the existing Accounts page command row, shown only for a selected connected account (Restore also needs a selected sender). ignoreEmailSender is the reader entry point: it checks the selected mailbox, confirms with the sender as subject, rechecks that the same email and revision are current, then sends the source-bound command. Cancel, Escape and route teardown send nothing. Kept separate from email-accounts.js so the account controller and its tests are unchanged.
Validation: node --check; IgnoreSenderUiTests 4/4 and the 208-test intercepted-transport run pass; tests/EmailDispatch.Accounts/account-switcher.test.cjs 15/15.
