# Intelligence Factory accounting

Ordinary package-managed ProtoScript skill. Version 0.1.0. Requires the existing FeedingFrenzyJsonWs foundation/action root and normal OpsAgent service/JsonObject/JsonWsHelper support. No core changes or bespoke HTTP tools.

## Entrypoints
- Directory/OpsAgent: `index.pts` includes `OpsAgent.pts`, which includes the fixed local binding and resolves logical UserSecrets key `IntelligenceFactory.Accounting.Local.ApiToken` inside CallJsonRouteSecure. Provision only an authorized existing IF user's API authorization; this design does not create a user/token/secret. No login-as-user helper.
- Embedded IF administrator: include `Embedded.pts`, NEVER `index.pts` or `OpsAgent.pts`. The trusted host calls Current.ConfigureAuthorization with the actual logged-in user's API token. Without it, requests fail closed.
- Feed the existing FeedingFrenzyJsonWs foundation before this package. Do not change its API prefix or Current binding.

## Tool use policy
Confirm context first. Use report/cohort totals, not page arithmetic. Read transaction/category evidence before review; preserve economics and original source. Review is a full replacement of category, treatment, notes and reviewed state, only for an exact user-authorized change; unknown fields require clarification rather than accidental clearing. Category 0 and empty notes explicitly clear; optional filter 0/empty omits the member for the nullable server contract, not coercion. Negative IDs are passed through for server rejection, never changed to null. Dates are YYYY-MM-DD; no float conversion or local amount calculations.

Chase check is read-only and uses exact base64 bytes. Import commit remains in the current UI, preserving one explicit Import/Skip decision per source row and fingerprint validation. No automatic classification or duplicate skipping. CSV check is not publication or payment. Reads/exports return the service's existing JSON contract; this skill does not create an output file or a second response envelope.

No silent retries of writes. On uncertain outcome read back and explain uncertainty. The guarded-write action type and descriptions guide agent operation; server authorization and existing Save guards are the security boundary, not a magical approval gate in this package.

Books are not tax positions. Original amounts/provenance and unresolved tax assumptions remain distinct. No filing, elections, payment, third-party delivery, workbook changes, sharing changes or customer receivables functionality.

## Installation and tests
Publish package files and their actual SHA256 entries through the existing skills catalog workflow. Load FeedingFrenzyJsonWs first, then this package's catalog EntryPoint. Copy/install the same package payload under the embedded project's `Skills/IntelligenceFactoryAccounting` without the OpsAgent binding include. Validate compiled tool schemas, semantic discovery, fixed routes, actor attribution and cross-tenant denials before enabling.

Implemented source and actual validation are recorded in the companion histories and local deployment receipt. Publication, installation and active runtime state must be verified separately.

## Production binding
Production.pts is the separate fixed-origin OpsAgent entrypoint for https://ff.intelligencefactory.ai with UserSecrets key IntelligenceFactory.Accounting.Production.ApiToken. Include either OpsAgent.pts (local) or Production.pts, never both in one project. This is an ordinary skill installation, not an embedded fallback credential. Embedded sessions continue using Embedded.pts and the actual validated launching user's authorization. Only if-local and medek-production administrator profiles include these actions. Read context before accounting work. The trusted if-local installation must report Environment=Local and Capability=IFAccounting/v1; the trusted medek-production installation must report Environment=Production and Capability=IFAccounting/v1. TenantKey must be intelligence-factory and ContractVersion must be 1. Fail closed on a mismatch or missing trusted installation context. Never change the bound service, request a token, impersonate another user, or switch environments. No other hostnames, paths, legacy production aliases or arbitrary URLs are accounting targets. Publishing a skill is not permission to call a production write.

## 2026-12-11 — Align accounting instructions with the unified tenant capability
The trusted if-local context now requires Environment=Local and Capability=IFAccounting/v1; medek-production requires Environment=Production and the same capability. This corrects stale environment-specific capability wording after server/package unification in 99855e9191135c75177d42213d58cc9cc203a961. Exact intelligence-factory tenant and contract version 1, missing/mismatched-context refusal, fixed binding, no token requests/impersonation/environment switching, and independent server authorization remain required. No server, publisher, credentials or installation behavior changed.

Validation: node --test tests/if-accounting-agent-instructions.test.cjs passed 3/3 with zero failures/skips; git diff --check passed. The instruction contract assertions require both exact environment/capability pairs, tenant/version and fail-closed wording, and preserve actor authorization and separate fixed origin/secret declarations. These are source-text checks, not proof of model compliance, runtime authorization or deployed package state. No build, packaging, SQL, deployment or runtime operations were performed.
