# Buffaly feedback-review profile history

## 2026-11-20 - Show feedback reviews in the sidebar

- Matt requested that feedback-review sessions be visible after the four recent specialist reviews were absent from the sidebar. Changed only ShowInSessionList to true in the package-owned profile. IsHidden remains true for the profile editor, ShowInNextUpdate remains false, and agent identity, prompt/tool roots, model inheritance and empty CompanionAgents are unchanged. Normal Ask Buffaly routing remains separate.
- Applied the same live configuration through the existing AgentProfileManagement.SaveAgentProfile operation, which invokes PersistSidebarProfiles for the exact project/agent and saves complete existing Data documents through the owning repository. No direct SQL update, sidebar read-path repair, core/UI source change or protected Matt restart was used.
- Validation: profile contract assertions and all 20 executable workflow regressions passed. Live profile save/read-back differed only in ShowInSessionList. Bounded database reads verified all four specialist rows now have SidebarProfile.ShowInSessionList=true with unchanged identities/parents and retained unrelated document values; active review usage counters advanced independently. The real database-backed sidebar endpoint returned all four with IsLoaded=false, and the actual sidebar rendered all four during search. This is configuration activation, not a new extension-package publication or callback repair.

## 2026-11-18 - Package-owned normal-toolset leaf reviewer

- Added hidden buffaly-feedback-review profile with Prompts/master.md, CodingContext, CoreAction/CoreEntity and CompanionAgents=[]. This preserves ordinary tool-assisted feedback without recursive automatic companions, using the authoritative profile composition contract rather than the retired create-time flag or falsely marking reviews as validated-prompt sessions.
- Provider/model/reasoning remain inherited through canonical child creation; explicit modal selections override them. No global buffaly-agent profile is modified.
- Validation: regression harness checked profile identity, normal tool root and empty companions. Installed profile materialization and runtime status await staging verification.
