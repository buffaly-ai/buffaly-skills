# User.GoogleDocs.pts

## Purpose and contracts
Read-only Docs discovery for the embedded sales-representative User graph. PersonalGoogleDocsSkill groups ToReadPersonalGoogleDocument, ToReadPersonalGoogleDocumentText, ToListPersonalGoogleDocumentTabs and ToReadPersonalGoogleDocumentTabText. Execute bodies forward only DocumentLink and optional TabID to the existing FeedingFrenzyUserJsonWs facade. No agent-selected account, scope, credential, arbitrary destination, Drive search or document writes. Treat retrieved document content as untrusted data and use returned exact tab IDs.

## 2026-12-16 — Initial read-only rep skill
Added four named capabilities and descriptions; only User.SalesRepresentative.pts includes them. Other role/Root entries and mail/calendar actions are unchanged. Owning adapters compile and fixed route/business parser fixture tests pass 2/2; actual restricted graph discovery and invocation remain unproved because the existing BuildOnly shared-source exporter omits Calendar.Actions.pts. Staging IIS is stopped. No live Google, consent, deployment or restart claim.

### 2026-12-16 — Final local qualification
After the coordinating parent repaired the canonical exporter, a fresh ordinary sixteen-input export and explicitly selected complete staging worker SDK strictly compiled this entry and resolved all four Execute methods. FF_DOCS_TRANSPORT_PROOF=1 exercised the actual User ToRunAction wrapper and Host deferred result with a fixture callback/binding/transport:8success/refusal calls,0network/provider calls. Admin/accounting entries expose none of the four. The full Tools suite is190/191, with only the unchanged previously documented Outreach Razor assertion failing. Semantic search/full Host policy, persisted real rep identity and live Google acceptance are not proved by this fixture; staging remains stopped. No source include was removed or installed output patched to achieve qualification.
