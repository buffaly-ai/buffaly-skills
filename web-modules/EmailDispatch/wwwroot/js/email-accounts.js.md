# email-accounts.js history

## 2026-11-28 — Implement corrected single-email account management
New shared account UI owner: server-paged searchable grid, single selection commands, single Email/Password provider forms, reconnect read-only email, immediate password clearing, busy guards and exact connection operations. Selection lives in the document URL and switching reloads to discard old account readers/caches.

Actual validation: Release graph compiles using the existing Host SDK binding; 46 focused tests pass, zero failures/skips, including real guarded SQL save/reload and connection-to-stored-body fixture flow. Four source JavaScript syntax checks pass. Live hosted .com login/body is not claimed: users/get-user-by-email returns null for matt@intelligencefactory.com. Full unconfigured suite was not a pass (configuration/opt-in requirements); no remote users/grants/schema/mail writes or production deployment. Local package/deployed-browser verification is recorded separately in the delivery receipt.
