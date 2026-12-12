# IFAccountingAdministrator.prompt.md history

## 2026-10-20 — Apply lead-evidence rules to the actual IF browser profile

The medek-production and if-local installation registry selects feeding-frenzy-if-accounting-administrator, whose PromptFile is IFAccountingAdministrator.prompt.md, rather than the ordinary administrator prompt. The earlier lead-evidence source batch updated only FeedingFrenzyAgent.prompt.md. Native staged verification exposed this coverage gap even though the new tools themselves worked.

Copied exactly the eight approved lead-evidence instructions into this profile's existing Lead Assistance Mode: bounded brief/index/chunk retrieval, explicit continuation and complete requested-history coverage, no unbounded fallback, grounding before drafting, and truthful external-research limits. All accounting-extension instructions, role roots, model inheritance, authorization and write boundaries remain unchanged.

Validation: a real authenticated if-local User2 native browser session on candidate IF package and staging FeedingFrenzyAgent0.1.126 successfully used all three new tools through generated APIs/local SQL and answered from note3361 for lead9273. That preceding run proved the tools, not this prompt change. Exact eight-line parity, unchanged accounting suffix and post-publication fresh-session behavior are checked separately in the release evidence; no production result is claimed here before those checks run.

## 2026-12-11 — Align accounting instructions with the unified tenant capability
The trusted if-local context now requires Environment=Local and Capability=IFAccounting/v1; medek-production requires Environment=Production and the same capability. This corrects stale environment-specific capability wording after server/package unification in 99855e9191135c75177d42213d58cc9cc203a961. Exact intelligence-factory tenant and contract version 1, missing/mismatched-context refusal, fixed binding, no token requests/impersonation/environment switching, and independent server authorization remain required. No server, publisher, credentials or installation behavior changed.

Validation: node --test tests/if-accounting-agent-instructions.test.cjs passed 3/3 with zero failures/skips; git diff --check passed. The instruction contract assertions require both exact environment/capability pairs, tenant/version and fail-closed wording, and preserve actor authorization and separate fixed origin/secret declarations. These are source-text checks, not proof of model compliance, runtime authorization or deployed package state. No build, packaging, SQL, deployment or runtime operations were performed.
