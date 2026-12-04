# Creator Diagnostics

Read-only historical GUID/text/time-window search, source-bound multiline context and exact byte ranges through the existing dedicated Creator diagnostics API. No SSM, arbitrary remote command runner, SQL access, access expansion or administrative credential fallback.

The RooTrax source owns `Build-SkillPackage.ps1`, the typed facade and the fixed CLI. The extension catalog builds this package from source; installer profile membership installs its tool definitions and matched libraries automatically. Do not import DLLs manually after an update.

Use `cli/RooTrax.Diagnostics.Cmd.exe` under the installed `Skills/CreatorDiagnostics` directory for `executablePath`. Supply the existing private binding path, a literal allowed `.log` basename and an absolute current-session artifacts directory. Never print binding tokens. Date filters use the log's local timestamps. Search and context invocation budgets are 1–4 requests/pages, with explicit continuation; partial results do not prove absence. Context requires a saved search receipt and rejects a changed source. Native results retain paths, hashes and provenance; raw log bytes remain in artifacts rather than the model response.

Windows package; .NET 9 is required. The external CLI carries its own dependencies. In-process libraries do not replace host-owned BasicUtilities. The Matt updater refreshes legacy project-root diagnostics helper shadows from this installed package before startup, preserving personal bindings and the existing historical range wrapper.
