# BrowserSession index.pts

## Purpose

Defines canonical `BrowserSkill`, the `BrowserSessionSkill` compatibility alias, explicit `PlaywrightBrowserSkill`, deterministic browser action wrappers, and their prompt actions.

## History

- Added `ToPasteFocusedBrowserText(subAgentId, expectedFocusedSelector, text)` as a direct host-bound `BrowserTools.BrowserPasteFocusedTextTool` delegate, matching browser source contract `ed012573`. Unlike text insertion, this uses the runtime paste route; wrapper dispatch does not establish application-specific formula or multi-cell success. Publish BrowserSession and Browser together only after the corrected runtime passes live Sheets verification; offline source compilation is not deployed-wrapper proof.
- Added `ToInsertFocusedBrowserText(subAgentId, expectedFocusedSelector, text)` and `ToPressFocusedBrowserKey(subAgentId, expectedFocusedSelector, key)` as direct BrowserTools host-bound delegates. They require the Browser module runtime exposing `BrowserInsertFocusedTextTool` / `BrowserPressFocusedKeyTool` (browser source contract commit `2da69bb57bd3a47fdc4a1c36c926d1691b42c33f`). Neither action uses the legacy CDP helper registry, changes focus, or performs DOM mutation. Text insertion is not clipboard paste or guaranteed multi-cell TSV; focus-check/dispatch is not atomic. Install the corresponding Browser WebModule runtime before activating these actions and verify worker assembly identity rather than adding duplicate project-lib DLLs.
- Added BrowserSessionSkill with thin wrappers over `BrowserTools` for session, selector, script, screenshot, and console operations.
- Added `ToFillBrowserSelectorWithSecret` using the C# `string` boundary expected by `BrowserSessionTools.FillBrowserSelectorWithSecret`; callers can pass a `StringRef` handle directly and ProtoScript materializes it at the typed boundary for redacted password fill.
- Changed `ToFillBrowserSelectorWithSecret` and `ToFillBrowserPasswordWithSecret` to declare `secretValue` as `StringRef` and added an explicit wrapper materialization helper before calling the imported C# `string` methods. Directly passing `StringRef` to the imported C# methods failed BrowserSession lazy compilation with a parameter mismatch, while primitive public `string` parameters preserve opaque handles and trigger the fail-closed guard.
- Routed `ToFillBrowserPasswordWithSecret` through `BrowserSessionTools.FillBrowserPasswordWithSecret` so the dedicated password helper and default selector policy are exercised.
- Added deterministic browser discovery phrases for page navigation, page inspection, and page screenshots so normal browser requests route to BrowserSession primitives instead of the autonomous Browser Workbench runner.
- Made `BrowserSkill` the canonical generic identity backed by C# CDP and separated explicit Playwright session creation through `PlaywrightBrowserSubAgentOpenTool`.
- Added `ToOpenManagedCdpBrowserSession(browserKey, url)` as the generic managed-browser route. It delegates atomically to the C# coordinator, uses the configured default when `browserKey` is an empty string, and accepts no caller-controlled launcher, profile, executable, or port. The public parameter order intentionally matches the C# bridge and design contract.
- Added explicit research/search routing phrases and model-visible descriptions: ordinary public research and Google/Bing use the configured managed persistent CDP browser; Playwright remains explicit test-only. Managed CDP failures do not silently fall back, and browser results expose backend/profile/session/reuse/fallback receipts.
- Made managed recovery authoritative for registered persistent/default and existing-login browser intent. Added explicit recovery phrases and routing guidance so unavailable managed endpoints use their pre-approved launcher without Tier 2 approval; raw `ToLaunchCdpChrome` and port-based CdpBrowser actions remain explicit diagnostics only.

## 2026-06-27
- Added ToRunPlaywrightScript so agents can run Playwright-style browser automation natively through BrowserSessionSkill.

## 2026-09-06
- Changed `ToCaptureBrowserScreenshot.Execute(...)` to return `Prototype` so the C# `IStructuredToolResult` remains boxed across ProtoScript instead of being coerced to a string.
- Design Decision: BrowserSession should preserve screenshot image content parts while leaving the metadata text/path contract owned by BrowserTools.

## 2026-11-05 — Demand-load browser actions
- Removed CodingContext from BrowserSessionSkillAction only, preventing its callable descendants from entering normal coding startup after lazy materialization. BrowserSkill, semantic action names, methods, lazy lookup map and explicit browser loading remain unchanged. No non-browser startup root or member is removed.
- Validation: actual root definition parsed and compiled through typed upsert in cold/warm fixtures; coding membership stays identical after browser-root materialization while explicit browser sentinel resolution/execution succeeds. Canonical managed-CDP lazy mapping retained. Scoped 47/47 regressions pass. Does not claim installed full browser-module compilation, deployment or measured quota savings.

## 2026-11-21 — Bounded explicit next-turn continuation
- Added ToRetainBrowserForNextTurn as a thin native typed wrapper over BrowserTools.RetainBrowserForNextTurn. The receipt stays boxed as Prototype. Default terminal completion releases owned resources; the explicit lease preserves a real continuation only, is consumed by the next turn, and cannot override stop/error cleanup.
- The existing upsert tool scopes authoring to the live OpsAgent root, not this owning core source repository. Used a scoped source patch rather than editing the installed package. No live process or installed skill changed.
- Added the module-local BrowserTools assembly reference: the existing full project imports it, but independent lazy validation did not. The canonical LazySkillIndexGenerator generated index.pts.lazy.json from the actual complete module after successful compilation against the freshly built owning browser assembly, including ToRetainBrowserForNextTurn and its native signature. No generated sidecar was hand-edited.
- Validation: underlying browser C# owner passes 114 non-integration tests; core terminal/persistence cases pass 16/16. Both BrowserStartupExposureTests pass (actual module compilation/sidecar receipt plus unchanged cold/warm startup membership), with TRX recorded. Installed staging and real workflow validation remain pending.

## 2026-12-14 - Follow related sign-in pages
Expose Capture, Find and Open as typed managed-browser operations in the owning source. The installed upsert cannot address this repository. LazySkillIndexGenerator regenerated index.pts.lazy.json with the rebuilt browser DLL and full source annotations rather than the lightweight fixture, retaining all old entries and adding 25 lines for four prototypes.
BI-1.0 validation: 122 browser non-integration tests, 8 DesktopViewer tests, 6 core browser/notice tests and Node remote-surface passed. Real managed Chrome with synthetic HTTPS pages passed delayed separate popup, manual switch, input readback, automatic return and handback via source Flow. Staging and real authentication not tested.
