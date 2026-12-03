# Error Log Dispatch

Use `ToGetErrorDispatchSession` after resolving the exact terminal Dispatch node. Pass `ErrorSession` for local logs or `AlarmSession` for remote alarms. Both actions require `sourceMessageKey`: the exact original collector User message in this coordinator's persisted history, which may be in an earlier turn. Reuse the same key for destination resolution and delivery; do not select approval, recall, semantic-context or compaction messages, and do not replace the original evidence with a paraphrase.

When delivery is authorized, call `ToDispatchErrorToSession` once with a short `assignedFrame` and `routingReason` (each at most 2,000 characters), required plain `errorTitle` (max160), and required `errorEvidence`: an exact contiguous excerpt for the selected error from `sourceMessageKey`. Code checks the saved original, clips evidence only to `MaximumEvidenceCharacters` (default8,000) and the complete assignment budget, marks excerpts, and retains original turn/timestamp/key for retrieving the rest. Do not paste the full alarm into routing fields or rewrite diagnostic instructions. Source/destination validation failures are not successful delegation; do not bypass them or retry without authorization.

New researchers use the configured registered agent (default `buffaly-agent`), its capability roots, the unchanged ErrorDiagnostic research/report instructions, ResetOnLimit and `AutomaticCompanionsEnabled=false` persisted before runtime creation. Ordinary Buffaly profile defaults are unchanged. Existing dedicated researchers remain reusable without reparenting, changing identity/settings or adding companions.

Do not use raw child-session or generic send actions for these routes. BuildOnly forbids session creation, attachment mutation, and queueing.
