
## 2026-12-13 - RI-1.0 on-demand remote interaction

- Mount one visible remote display. Gate input behind takeover, translate image coordinates, serialize events, clear pending text on loss and load the terminal only for a console.
- Node runtime-console and simulated remote interaction checks passed. Real browser verification is pending. Staging acceptance pending.

## 2026-12-13 — Preserve remote panel height in Next

Staging Chrome measured a zero-height empty display because the shell generator excludes optional module selectors. mountRemote now supplies its shared console and window layout when mounted. Node remote-surface and shell CSS checks passed. Authenticated input remains untested on staging.

## 2026-12-13 — RI review: frame fairness and commands

Only image replies advance the control refresh deadline. A due frame runs before the next queued input without replay or relaxing the relay. Buttons reuse the focused Done treatment and Font Awesome icons. Sustained Node input and runtime console contracts passed, as did 45 relay/coordinate and 7 viewer tests. Chrome source preview with staging styles and simulated replies verified four toolbar states; not a deployed or authenticated test.

## 2026-12-14 - Size the console around the prompt

mountRemote now uses the focused header, sizes a scrollable viewport around the unchanged Windows grid, tracks visual viewport changes, and provides fullscreen and queued touch keys without requesting the touch keyboard on connection. Remote surface and runtime console Node tests passed. Physical keyboard overlays not tested.
