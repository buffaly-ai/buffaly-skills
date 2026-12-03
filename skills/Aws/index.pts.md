# Aws index.pts history

## 2026-11-25 — Own optional protected SSM adapters outside core
- Moved the existing ToExecuteProtectedAwsSsmCommand and ToEnsureRemoteSsmTempDirectory blocks from core Process/index.pts, preserving exact phrases, signatures, descriptions and C# sender calls. Added AwsSkill/AwsSkillAction registration; AwsSkillAction derives ProcessSkillAction. AWS assembly reference/import is local here instead of unconditional core Imports. Shared Process/runtime authorization stays core.
- Typed prototype upsert is scoped to the active installed OpsAgent root and cannot author this external owner or remove the old source blocks/imports. This source-only migration used existing source shape, not an installed file edit or duplicate contract.
- Validation: actual runtime loaded Process then Aws, invoked both protected adapters against a local CLI fixture and required separate approvals; guidance/sender/capture suite 145 passed/two skipped. No real AWS command, installed activation, publication or deployment.
