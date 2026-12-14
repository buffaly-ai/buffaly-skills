
## 2026-12-13 - RI-1.0 on-demand remote interaction

- Mount one visible remote display. Gate input behind takeover, translate image coordinates, serialize events, clear pending text on loss and load the terminal only for a console.
- Node runtime-console and simulated remote interaction checks passed. Real browser verification is pending. Staging acceptance pending.

## 2026-12-13 — Preserve remote panel height in Next

Staging Chrome measured a zero-height empty display because the shell generator excludes optional module selectors. mountRemote now supplies its shared console and window layout when mounted. Node remote-surface and shell CSS checks passed. Authenticated input remains untested on staging.

## 2026-12-13 — RI review: frame fairness and commands

Only image replies advance the control refresh deadline. A due frame runs before the next queued input without replay or relaxing the relay. Buttons reuse the focused Done treatment and Font Awesome icons. Sustained Node input and runtime console contracts passed, as did 45 relay/coordinate and 7 viewer tests. Chrome source preview with staging styles and simulated replies verified four toolbar states; not a deployed or authenticated test.

## 2026-12-14 - Size the console around the prompt

mountRemote now uses the focused header, sizes a scrollable viewport around the unchanged Windows grid, tracks visual viewport changes, and provides fullscreen and queued touch keys without requesting the touch keyboard on connection. Remote surface and runtime console Node tests passed. Physical keyboard overlays not tested.

## 2026-12-14 - Shared focused console layout (UI-STD-01 Rule 7)

consoleViewport reports intrinsic rows and touch keys through buffaly-focused-content. The owner hosts the toolbar and handles expansion and Hide; no shell lookups or injected dialog rules remain. The 96x28 grid and VT queue are unchanged. Chrome offline host test, Node surface, runtime console and CSS ownership tests and generation checks passed. No deployment or physical phone test.

## 2026-12-14 - Fold desktop interaction

Use available height and width with undistorted image scaling, Fit, zoom, touch pan and native fullscreen. Release on visible blur rather than blanking, recover to Watching on return or transient disconnect without replay, and expose End session through Bind/Finish even while paused. Preserve server window validation and explicit retake. Node remote-surface and runtime console contracts and offline Chrome focused host tests passed. No physical Fold or live deployment test at commit time.

## 2026-12-14 - Browser navigation and popup control

mountRemote keeps the user controlling the selected page, drops queued input on refresh and uses the existing toolbar for Switch to new window and Return to original. Closing the popup hides its image. Keyboard, zoom, fullscreen, release and end keep their existing roles. Release tests passed: DesktopAutomation 136, DesktopViewer 8, Process 43, plus Node remote-surface. Deployed staging UI not tested at commit time.

## 2026-12-14 - Keep control during visible focus changes
In mountRemote, a visible blur drops queued gestures without releasing the selected window. Hidden pages and transport loss still clear control. Compact the desktop toolbar, keep the masked input as the keyboard target, use shared icon controls for release and fullscreen, and make Keyboard primary while controlling. Node viewer, runtime console contract and Chrome focused-console-browser tests passed; live staging pending.

## 2026-12-14 - Follow related sign-in pages
mountRemote renders the origin selector inside the existing toolbar, discards pending input on selection and sends only an index. Origins are text, not HTML. Other viewer modes keep the selector hidden.
BI-1.0 validation: 122 browser non-integration tests, 8 DesktopViewer tests, 6 core browser/notice tests and Node remote-surface passed. Real managed Chrome with synthetic HTTPS pages passed delayed separate popup, manual switch, input readback, automatic return and handback via source Flow. Staging and real authentication not tested.
