# Gmail Reply controller

## 2026-12-03 — same-reader source-bound Gmail replies

UI-STD-01 Rule10 task: reply to the email being read, from its Gmail account. The primary reader Reply opens the application's shared dialog. Save and review creates one native Gmail draft through the existing protected source/prepare service, verifies it through the existing readback, and shows actual From/To/Cc/Subject and text. Only the separate Send reply action submits it. Close preserves text; reload reviews the existing returned draft reference rather than preparing a replacement.

Uses shared EmailDispatchUi dialog, facts, messages, button/run/request owners and existing EmailObservations generated methods. No new endpoint, credential store, provider/account mapping, core change or duplicate IF.Mail lifecycle. Account/observation/source-revision state is held in sessionStorage. Preparing/Sending are persisted before effects; interrupted prepare/send becomes an inspection state. Accepted/refused/unknown submissions cannot silently enable another send. Sender/provider, returned draft reference, content and In-Reply-To are checked before enabling Send. Existing backend revalidates provider identity, source revision, native thread, recipients, MIME and draft before sending.

Controlled source tests: 127/127 pass, zero failures/skips (artifacts/gmail-reply/regression.trx); includes desktop1440/phone390, text retention, one prepare/review across reload, no implicit send, fake accepted/refused/unknown send outcomes and sender/content/preparation failure guards. These fixture results do not claim live Gmail delivery. Real page/account/thread/recipient unsent-draft proof is recorded separately in the existing consolidation task.
