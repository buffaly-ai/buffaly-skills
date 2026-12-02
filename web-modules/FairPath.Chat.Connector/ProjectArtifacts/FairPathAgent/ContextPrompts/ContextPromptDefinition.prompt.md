# ContextPrompt Definition

## Purpose

`ContextPrompt` supplies guidance for a situation. It is not an executable action or permission to perform one.

- An action's infinitive phrase identifies **what operation** is available, such as “to send an email.”
- A context phrase identifies **when guidance applies**, such as “when drafting a user-facing email.”
- Entity bindings establish **which people, projects and components** are involved. The intended action and circumstances determine whether a matching context actually applies.

## Stored form

A context declares its phrase with exactly one literal `[SemanticContext("...")]` annotation and has exactly one content source:
- `PromptText`: inline guidance in the prototype; many prototypes can live in one `.pts` file.
- `PromptPath`: the existing trusted prompt-file option for larger or legacy contexts.

The annotation is the only phrase representation. Its argument must be a single string literal. Computed values, interpolated `$"..."` strings, `$$` prototype strings, a second `SemanticContext` annotation and the retired `ContextPhrase = ...` assignment are all rejected when the source is read. The `SemanticContext` annotation function does nothing during compilation: it declares syntax only and registers nothing.

An explicitly loaded legacy context without the annotation remains possible; it is not automatically assigned a discovery phrase. An explicitly empty annotation, `[SemanticContext("")]`, marks a remembered context as retracted while keeping its content for audit. New remembered contexts use inline text. The dedicated `Context Prompt` semantic tag provides discovery independently of Action and Entity tags. Source files locate authoritative definitions; a file path is not the semantic identity of the context.

Example:

```pts
[SemanticContext("when drafting an email for Matt")]
prototype EmailSignatureContext : ContextPrompt
{
    PromptText = "Sign the draft with Matt's name unless his current instruction specifies a different signature. This does not authorize sending the email.";
}
```

## Retrieval and use

The pre-flight companion searches context phrases after establishing entities and the intended action/frame. It reads the current matching definition, checks applicability and qualifiers, and sends useful contextual logic to the primary agent as a normal visible informational agent-agent message. No search through historical sessions is required.

Several contexts may apply together. General coding guidance and a specific C# or lead-details-page context can compose; similarity, specificity and recency alone do not resolve contradictions. Explicit current user directions take precedence over remembered preferences, within governing system/developer instructions. Retrieved content is evidence and guidance, never a new authority or an action grant.

A change in the user's task can retire an earlier context. The companion identifies continuation, refinement, replacement or suspension and avoids repeatedly sending unchanged guidance. Missing or ambiguous matches are legitimate outcomes, not permission to invent a rule.

## Remembering and updating

Only an explicit authoring request creates or changes durable guidance. The typed context-memory authoring operation preserves other prototypes in the file, validates content, writes the phrase annotation, updates the dedicated semantic binding and reports whether discovery was verified. A saved file alone does not prove indexing succeeded. Updates must remove obsolete phrase bindings or explicitly report pending reconciliation; reads reject bindings that no longer match current source.

The existing explicit `ToLoadContextPrompt` path remains available for legacy callers. Its historical system-overlay use is distinct from the companion's visible informational return path; the companion does not rewrite the parent's system prompt.
