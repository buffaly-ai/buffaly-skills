# UseBrowserSkill.prompt.md history

## 2026-10-15 — owned-tab lifecycle guidance
Added model-visible guidance to reuse a working tab, isolate concurrent sessions using separate owned tabs in the same configured profile, respect four live owned tabs, explicitly close bounded work, preserve shared Chrome/login storage, and inspect fresh state after recovery without replaying mutations. Busy failures are not search-retry permission. Existing managed-default, explicit Playwright and anti-bot boundaries remain unchanged. No automatic idle/crash cleanup promised.
Validation: inspected scoped prompt diff against approved lifecycle design. Browser implementation/test suite 123 passed, 2 skipped; opt-in live source test proved the described owned-tab runtime behavior against staging configuration. Prompt not yet installed or model-driven task-end cleanup tested. This companion is new; existing prompt history is not reconstructed.

## 2026-12-14 - Follow related sign-in pages
Route manual sign-in through ToAuthenticateInteractivelySkill before opening a login and prohibit selection by title alone.
BI-1.0 validation: 122 browser non-integration tests, 8 DesktopViewer tests, 6 core browser/notice tests and Node remote-surface passed. Real managed Chrome with synthetic HTTPS pages passed delayed separate popup, manual switch, input readback, automatic return and handback via source Flow. Staging and real authentication not tested.
