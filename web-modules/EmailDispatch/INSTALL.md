# Email Dispatch hosted extension

Optional Windows/SQL Server module with one installation-operator workspace. Missing configuration is inert; installation never connects accounts, creates a Dispatcher session, runs SQL maintenance or enables mail processing.

## Hosting prerequisites

Use the normal optional EmailDispatch/WebModule package workflow. The host supplies its existing admitted Root WorkspaceRequestScope and BaseUserState accessor. The module captures Buffaly.Common.AppSettings.IsAuthenticationRequired at startup, using the same policy as the host operator APIs. When sign-in is required, a single named human Cookies identity is required. When the host explicitly disables required sign-in, a truly anonymous principal in the admitted Root workspace is also an installation operator. Signed-in requests still require the same human Cookies identity under either policy. API-key cookies (even without a bearer header), any Authorization header, BearerApiKey, BuffalyInstallationService, Buffaly.PublicAccount, User workspaces and legacy requests without admitted Root scope are always denied.

Anonymous operator mode inherits the host's network trust and must remain loopback- or tailnet-only, just like its existing operator APIs. The module does not add a login, change site authentication or admit public/invited-user listeners. Same-origin mutation checks do not prevent DNS rebinding; AllowedHosts/host filtering is host-owned hardening, not implemented by this extension. Keep those boundaries when exposing an installation.

Only one web process may own a given operational database, producer identity and Dispatcher session. A single standalone Kestrel process on a fixed exclusive port meets this requirement: a competing process must fail port binding before ApplicationStarted can start workers. Keep alternate IIS hosting stopped and disabled while Kestrel owns that workspace; do not use additional ports as another owner.

In IIS, the pool hosting buffaly.agent.web must use AlwaysRunning, idleTimeout=0 and preloadEnabled=true. Require recycling.disallowOverlappingRotation=true and recycling.disallowRotationOnConfigChange=true before enabling processing. This applies to the existing whole-site pool, not a new pool for this extension; each non-overlapping recycle causes a brief outage for the Buffaly site. Use explicit stop/start for deployments and configuration activation; verify the old process has exited before replacement. Automatic periodic recycle must also be non-overlapping. Do not run standalone and hosted workers against the same database/producer/session at once. No database lease or hot-unload mechanism is provided.

By default the extension uses ASP.NET's IDataProtectionProvider as configured by the host. In IIS that is the default key ring in the app-pool identity's loaded user profile, isolated by the content root, not a separate Buffaly-owned key directory. With standalone Kestrel it follows the web process identity and its profile with the same content-root isolation. Preserve the applicable process/pool identity, user profile, key ring and install path across updates (loadUserProfile=true for IIS). An explicit existing-ring IF.Mail option is described below; it never changes the host provider. After identity/path/key loss, reconnect IF.Mail; do not copy or expose its encrypted authorization. Gmail tokens remain with the existing Google Workspace authorization owner.

## Operational storage and Dispatcher

Provision a dedicated operational database through the existing Metabase Project5059/Application2042/Database1245 schema owner. Include the existing queue, delivery-claim and projection procedures; startup performs no migrations. The sessions database separately needs the existing Sessions_GetByAgentNameForEmailDestination_Sp and Message_GetLegacyEmailEvidence_Sp assets. Never replace the host sessions connection string with the operational connection.

Provide the existing dispatch-agent profile and DispatchTree skill through their owning packages. The GoogleWorkspace web module is a required package prerequisite even for IF.Mail-only use: it owns AngleSharp, which renders message bodies for both providers, as well as the Google libraries. Build EmailDispatch against the same GoogleWorkspace source revision as the installed module. Hosted setup resolves Buffaly.GoogleWorkspace and AngleSharp through the host's installed-module resolver before publishing settings or starting workers; missing or ambiguous references give an explicit setup denial. Dependency paths are logged as EmailDispatch.Hosting.Dependency without loading Google account types at MapRoutes. This infrastructure prerequisite does not authorize or adopt any Google account. Create an ordinary unused Root Dispatcher session using the normal user workflow, with agent dispatch-agent and prompt context EmailDispatchHosted. Select its exact key below. The package supplies a neutral context under Profiles/DispatchAgent/ContextPrompts, relative to the installation's OpsAgent project. The dispatch-agent profile uses Profiles/DispatchAgent/Project.pts, and context prompts resolve beside that active project, not beside OpsAgent/Project.pts. Verify a real evaluated turn sees EmailWorkKey, the email-dispatch-hold result fence and the ordinary-chat no-delivery rule; a successful tree read alone does not exercise prompt composition. The package supplies no private rules, accounts or sessions. For a new empty session, explicitly initialize its minimal tree with the existing EnsureDispatchMemoryRoot operator action before using Rules; installation does not seed it. EmailDispatchReply remains a separately selected source-bound reply skill.

## Server-owned settings

Use the installation's protected configuration owner; the web module is not a connection-string or credential editor. Configuration activates through an explicit authorized host restart. Example only:

```json
{
  "EmailDispatchHosted": {
    "ConnectionStringName": "email-dispatch-operational",
    "AgentSessionKey": "Email Dispatch Agent",
    "HoldProducerIdentity": "company-buffaly-one",
    "OwnerUserID": 1,
    "ProcessingEnabled": false,
    "GoogleAccounts": {}
  }
}
```

OwnerUserID is a stable namespace in this dedicated operational database, not a Buffaly login or required Feeding Frenzy account. HoldProducerIdentity is a stable unique installation name; retain it on upgrades. Supply the named connection through protected server configuration.

AgentPromptContext defaults to EmailDispatchHosted. An existing compatible Root dispatch-agent session may explicitly select its current context name instead (for example EmailDispatch); this does not rewrite the session or install/replace that private prompt. Names are 1-128 ASCII letters/digits/dots/underscores/hyphens, starting with a letter or digit. The existing guard still requires the exact configured context on the session and its prompt file beside the session's persisted project. Preserve that project's active instructions; do not silently substitute another profile copy. Verify the full current Hold contract in the selected prompt before cutover.

For Gmail, authorize accounts through the existing Google workflow, then explicitly approve their exact registration keys/email identities in GoogleAccounts. The existing Accounts selector shows only this short operator-maintained list. Connect creates only the chosen binding; no bulk adoption occurs. Existing account storage supports at most 128 connections.

IF.Mail is optional. Add IfMail with exact BaseUrl, OwnerEmail and AuthenticationTokenKey to enable its Accounts option. BaseUrl is a canonical HTTPS origin. AuthenticationTokenKey is the server-only existing authentication-service key, not a mailbox credential. The explicit Connect action takes the person's transient password; same-email mailbox, remote user and mailbox checks remain. Renewable authorization remains protected in the complete account Data document. Gmail-only operation needs no IF.Mail settings.

IfMail.AdditionalAccounts optionally maps exact account emails to objects containing BaseUrl and AuthenticationTokenKey for other IF.Mail origins. These trusted startup bindings reuse ConfigureAdditionalAccount before Google bindings are sealed. They inherit the primary owner and IF.Mail protection provider; saved origin/user/mailbox checks remain unchanged. No browser input or saved origin chooses an authentication destination. Additional settings without a complete primary IfMail configuration fail closed.

For an existing standalone workspace only, IfMail.DataProtection may explicitly select its retained key ring using KeysDirectory and ApplicationName. KeysDirectory must be fully qualified, already exist and contain key-*.xml files; an empty or missing directory is rejected rather than initialized. It must be outside the current module directory and all lib/web-modules and app/agent-web trees. ApplicationName must match the existing standalone discriminator. Keys must already be decryptable by the hosted Windows identity; this option uses per-user DPAPI, matching standalone. Do not change the host's global key ring or try alternate decryptors. The override is used for primary and additional IF.Mail authorizations only; Gmail and reply-command protection are unaffected.

The selected ring is a permanent protected dependency, not disposable standalone installation output. Back it up through the existing secret-backup owner, preserve its ACLs and Windows identity, and never delete it when retiring standalone binaries. Renewals continue writing to this same ring so a compatible standalone rollback can read them. Do not export key material or authorizations into a planning artifact. A synthetic round trip proves provider compatibility only; actual saved-login decryptability remains a stopped-owner cutover check.

## Activate and operate

Open Email Dispatch from the module directory at index.html#accounts. Without valid installation settings, the normal error UI reports 'Email Dispatch is not set up on this installation.' Connect chosen mail accounts and explicitly check mail. ProcessingEnabled=false starts no workers. Set true only after installation checks pass and restart through the authorized workflow. Private startup checks verify references, the selected Root Dispatcher identity, bounded account storage and destination-session projection before starting workers.

For an existing workspace, stop the standalone owner and disable any relauncher before ANY hosted mail synchronization, including explicit Check mail with processing disabled. Synchronization gates are process-local; different listening ports do not prevent concurrent writes. Confirm the Dispatcher session's persisted execution environment is Root and no turn is in flight. Preserve snapshots, claims and uncertain-delivery evidence; never seed, backfill, reset or replay as part of a cutover.

Background intake/classification/approved learning does not authorize session delivery or outbound email. Confirm, Pick, Create-and-send and existing reply-send commands retain explicit user authority, source/decision revisions, claims and receipts. Hold cannot create sessions, send, mutate deterministic rules or perform the email's task. Installation-specific Processor destinations are unavailable in hosted mode.

Stop requests cancellation without blocking host shutdown. A synchronous Hold can be interrupted by process exit. Pending work and existing claims/receipts retain its status; reconcile uncertain delivery through its existing owner, never replay it. The process never starts replacement workers. Non-overlapping hosting prevents concurrent owners across process replacement.

## Package update, rollback and retention

Publish/import through the existing optional catalog entry (DefaultPublish=false). Generated contracts belong under Generated/JsonWs and the static client directory. Never manually copy installed module assets. Package activation does not run SQL, seed/requeue work or enable processing.

The build deliberately excludes the eleven GoogleWorkspace-owned assemblies, including AngleSharp. Its overlap guard reads the GoogleWorkspace Files from the canonical Local publishing index, rejecting overlapping DLL names except the eight documented host deps.json runtime assets. Normal package replacement removes the old module directory before writing the new indexed payload, so an upgrade removes stale Google copies without manual deletion or extra cleanup paths. The canonical publisher currently emits empty Dependencies metadata; do not mistake that informational owner gap for optional runtime infrastructure or hand-edit its generated index. Enforce the documented prerequisite and hosted setup check.

The current host importer retains an existing app/agent-web/Buffaly.EmailDispatch.dll. The owning publication catalog therefore declares that exact file in PreStartCleanupPaths so the normal stopped pre-start installer removes and repopulates it from this package on every install/upgrade. Do not delete it manually or edit packages.index.json. Verify cleanup evidence and equal hashes between the app-root and module copies. On cold start and upgrade, verify one loaded Buffaly.EmailDispatch assembly, the assembly path logged at MapRoutes, and that generated APIs see its configured state. Verify GoogleWorkspace uses the installed registry and compatible same-revision binaries across modules. Other duplicate dependency builds are host/package-owner issues, not permission to patch core or unrelated modules. Source companion markdown is excluded from public assets.

Versions through 0.1.129 installed EmailDispatchHosted.prompt.md under OpsAgent/ContextPrompts instead of the active dispatch profile. That unused old file may remain after upgrading because the artifact target name changed; it is not a fallback and this module never deletes it. The private startup check now requires the file beside the bound session's persisted project before any worker starts. If the dispatch-agent profile moves, republish the overlay to the matching location; do not silently run without its context.

Upgrades/disable/removal retain the operational database, provider identities/cursors, keys, tokens, drafts, delivery evidence and operator-owned sessions/rules. Verify retained IF.Mail authorization decryptability after recycle. Code rollback uses the compatible prior package/configuration through the same workflow; no schema delta or data rollback is introduced.
