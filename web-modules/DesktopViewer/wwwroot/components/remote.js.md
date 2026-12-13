
## 2026-12-13 - RI-1.0 on-demand remote interaction

- Mount one visible remote display. Gate input behind takeover, translate image coordinates, serialize events, clear pending text on loss and load the terminal only for a console.
- Node runtime-console and simulated remote interaction checks passed. Real browser verification is pending. Staging acceptance pending.

## 2026-12-13 — Preserve remote panel height in Next

Staging Chrome measured a zero-height empty display because the shell generator excludes optional module selectors. mountRemote now supplies its shared console and window layout when mounted. Node remote-surface and shell CSS checks passed. Authenticated input remains untested on staging.
