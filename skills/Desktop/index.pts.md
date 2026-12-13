# Desktop Skill

Provider-independent desktop inspection and interaction actions. The registered Desktop Viewer flow uses `ToListVisibleDesktopWindows` to return the exact native window inventory, then `ToViewDesktopWindowInteractiveSite` to launch the selected process/title through the `desktop-viewer-module` `window` screen. C# validates state and builds the complete typed launch request; ProtoScript only passes that request to the runtime, avoiding state loss in object-initializer translation. The older experimental blocking control actions remain compatibility tools and are not the preferred registered-component path.

## 2026-12-13 - RI-1.0 on-demand remote interaction

- ToViewDesktopWindowInteractiveSite and control descriptions now separate detached observation from manual handoff. LazySkillIndexGenerator regenerated index.pts.lazy.json with LazySkillValidationProject.pts; CoreLite omits redundant phrase prefixes in descriptions while retaining the phrase map. Full Project.pts requires a configured semantic DB; no DB writes performed.
- 38 relay contract tests passed. No actual desktop input tested. Staging acceptance pending.
