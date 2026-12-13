# desktop-viewer-module.js

Registered Web Component for the exact `window` screen. It receives validated process/title/frame settings before start, reuses the existing Desktop Viewer frame endpoint, renders frames into a bounded canvas, emits the shared ready/error events, and stops polling on disposal.

## 2026-12-13 - RI-1.0 on-demand remote interaction

- Validate remote launch state and load remote.js only on demand. Dispose capture and input when the component leaves the page.
- Node runtime-console and simulated remote interaction checks passed. Real browser verification is pending. Staging acceptance pending.
