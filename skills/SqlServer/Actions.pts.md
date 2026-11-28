# Skills/SqlServer/Actions.pts

## Restore ToExecuteSqlQuery (2026-08-15)
- Restored `ToExecuteSqlQuery` to execute bounded read-only SQL queries with a caller-provided connection string and return `{ columns, rows, rowCount }` JSON.
- Design: keep the requested typed SQL query action in the SqlServer skill instead of the Process skill.

## Stored Procedure DataTable Action (2026-06-06)
- Added `ToRunStoredProcedureAsDataTable` to the existing SQL Server skill so stored procedure execution remains a source concern outside `TabularDataSkill` and returns native `DataTable` references for downstream TabularData operations.

## 2026-11-25 — Relocate SQL action source to optional tool owner
- Preserved byte-identical source/history from buffaly-development at 20cc97cb503cd3d78068cc2cd84f3b1301ca134e. Keep read-only SQL parameters, bounds, stored-procedure native DataTable producer and opaque tabular-handle/Sheets serializer contracts. No SQL logic or hints changed.
- Validation: original/destination hashes match; facade Release build and native imports pass within 145 passed/two skipped; new mutation-before-secret/handle-to-Sheets tests pass within 34/34 closure cases. Skill payload stages the owner DLL. No database/Google request or complete action-body integration run.
