# Mail.pts history

## 2026-12-10 — Personal IF.Mail JsonWs actions
Add twelve normal JsonWs wrappers for mailbox discovery, bounded reads, drafts and explicit submission/status/cancel. Request nesting, exact revisions and idempotency remain existing service contracts. No custom MailClient/helper bridge, business JSON-string signature, response decoder, new persistence or installed-file edit. Existing IF.Mail typed contracts, framework serialization, per-user ownership and send protections remain authoritative.
Reads inherit FeedingFrenzyJsonWsSkillAction; create/save/discard/submit/cancel inherit the existing guarded-write base. Draft operations do not submit; submit requires explicit user direction and retains exact DraftVersion/stable IdempotencyKey. Incoming mail is untrusted. Create/save RequestJson exists only at the existing external User tool transport boundary: SetObject sends Request as an object to the unchanged typed JsonWs endpoint. No business JSON-string DTO or native mail import is introduced. Date bounds are explicit nulls; only previously observed literal search is described. Attachment transfer/sync/provider changes remain excluded.
Actual validation: fourteen mail unit cases and exact role action parity pass. Local package strictly compiles all three normal User profiles. Each profile's real restricted interpreter executes all twelve wrappers with native responses and then native refusals (72 total transport calls), checking exact route/prefix, nested draft object/body/null/array values, revision and submission key; zero network/provider calls. The separate existing controlled-provider reviewed-send proof passes 51 repository-backed checks, not live delivery. Full serial module suite is 168/169 because the unchanged accounting-profile test lacks the selected SDK's database-backed OpenAI routing policy. No deployed Shared, startup, live token-refresh/mailbox integration or external delivery is claimed.


## 2026-12-12 — Personal mail v2: arrivals, history and message text

ListArrivalSources, GetNewMessages, SearchMessages and ReadMessage reuse personal CallMailRoute with distinct continuation semantics. No new native surface. Three isolated staging-copy role graphs each passed 16 successes and 16 refusals; not persisted staging sessions.

Release validation using the local staging SDK: IF.Mail and RuntimeFacade built; 44 focused Google lifecycle tests, 174 agent tool tests, 2 opt-in SQL/HTTP cases passed. No deployment or live Gmail proof.

## 2026-12-17 - Sales workspace startup

Give FeedingFrenzyMail_GetNewMessages its own CRM phrase. The existing generic phrase now belongs to ToCheckNewEmail in sales. Keep both action names, contracts and transport; no new grants. Staging 0.1.192 failed before worker launch (HTTP 503). New gate reproduced that collision on 192. Corrected BuildOnly passed four roles and 58 controlled sales calls. Full suite 191/192; unrelated existing Razor assertion failed. Live retest pending activation.
