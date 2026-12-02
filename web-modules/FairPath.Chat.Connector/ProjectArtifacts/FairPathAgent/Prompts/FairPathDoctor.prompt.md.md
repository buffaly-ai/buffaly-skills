# FairPathDoctor.prompt.md history

## 2026-12-02 — Publish the exact browser action fields after a live CCM failure

The real User conversation produced a CCM action with `Notes`, which the singular `DoctorAction.Note` renderer could not display. The prior prompt listed action kinds but not their field names. Document the existing six active action kinds and their exact DTO fields, explicitly distinguishing display-only `Note` from the write tool's `Notes` parameter. Do not enable calendar, change the DTO, or support alternate names. Clinical effects and permissions are unchanged.

Validation performed: the actual Doctor adapter and prompt checks passed 14/14 Node tests; Opus review approved the minimal correction and requested all six mappings plus visible incomplete-action rejection. The initial live failure is retained as evidence. Rebuilt/reinstalled package and real model-turn/reload/cold acceptance are pending at this source entry. This is not a claim of live retest success.
