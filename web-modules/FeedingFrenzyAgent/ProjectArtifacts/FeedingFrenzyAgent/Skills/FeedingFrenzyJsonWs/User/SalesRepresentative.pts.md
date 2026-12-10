# User/SalesRepresentative.pts

Hand-written. Sales Representative role graph for User sessions, mirroring `../SalesRepresentative.pts`.

## History

### 2026-11-19 - Initial User sales graph

- **What:** Includes `Foundation.pts` and the generated User wrappers that the Root sales graph includes, and nothing admin-only.
- **Why:** New authenticated sales chats must keep the same CRM tools in a User environment.
- **Validation actually performed:** action-name and `Execute`-signature parity with the Root sales graph, and absence of admin-only tools, in the 92/92 `FeedingFrenzy.Agent.Tools.Tests` run.
- **Limitation:** compilation by the Host User composer is proven only by the staging launch.

## 2026-12-10 — Mail tools in the normal role graph
Include the hand-authored Mail wrappers once in the normal User graph inherited by Administrator and IFAccountingAdministrator. No custom MailClient/helper bridge, business JSON-string signature, response decoder, new persistence or installed-file edit. Existing IF.Mail typed contracts, framework serialization, per-user ownership and send protections remain authoritative.
Actual validation: exact User-only action enumeration and prior CRM parity/exclusion tests pass. Local BuildOnly package strictly compiles all three normal profiles; offline real-interpreter proof executes twelve mail response and twelve refusal cases in each profile without network/provider calls. Root and workspace imports are unchanged; no special test agent replaces the normal role. Full serial module suite is 168/169, with only the unchanged accounting-profile fixture failing the selected SDK's unavailable OpenAI routing-policy database. No deployment, external email, startup or live Shared conversation acceptance is claimed.
