# OfflineOntologyCritic package projection history

## 2026-11-30 — Match the owning source's four-argument inspection wrapper

Updated `ToOfflineCriticGetPrototypeDetails` in this checked-in package projection together with `protoscript/OfflineOntologyCritic/index.pts`. The installed add-on failed lazy compilation on Justin's Build 1689 because its one-argument static call did not match the current four-argument core inspector. This projection is explicitly shipped by `web-module.json` and the project content rules; it is not an installed payload or an independently generated source.

The action exposes optional `loadedOnly`, `characterOffset` and `expectedSnapshotHash`, preserving prototype-only tool invocation defaults while forwarding all four arguments unchanged to `ToGetPrototypeDetails.Execute`. This retains bounded paging and loaded-only semantics and does not disable the add-on, alter Buffaly core, add fallback parsing or revive retired offline review workflows. The source companion records the relevant prior/core change identities and rationale.

Validation performed: the installed staging ProtoScript compiler reproduced the prior one-argument failure and compiled the corrected wrapper without diagnostics for both source and package projection (4/4 cases in `Tests/InspectionContract.Regression.ps1`). Their complete file hashes match. Existing runner/feedback test projects built Release with zero warnings/errors; the correctly parameterized feedback regression run passed 20/20 scenarios plus normal/reviewer profile assertions. The initial missing-fixture-arguments test invocation failed before testing and was corrected. Installed package activation and live session/companion checks are separate deployment evidence and remain pending at this source commit.
