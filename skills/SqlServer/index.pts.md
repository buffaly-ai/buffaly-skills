# SqlServer index.pts history

## 2026-11-25 — Move complete skill to Buffaly.ToolExtensions
- Relocated byte-identical from buffaly-development at 20cc97cb503cd3d78068cc2cd84f3b1301ca134e; no previous index companion existed. Preserved SqlServerSkill/action root, assembly imports, relative includes and lazy metadata. Core seed no longer eagerly includes this optional capability; full test fixtures explicitly compose it from this owner.
- Validation: source hash equality, facade Release build, real import/native type tests within 145 passed/two skipped; SQL handle/guard tests within 34/34 closure suite. Isolated skill payload includes facade. No SQL connection, installed profile/publication or complete skill-body execution.
