# Validates the one findings contract before rendering. Evidence existence is not proof of its truth.
function Assert-DiagnosticCompletion($data, [string]$inputDirectory) {
	function Text($object, [string]$name) {
		$p = $object.PSObject.Properties[$name]
		if ($null -eq $p -or $p.Value -isnot [string] -or [string]::IsNullOrWhiteSpace($p.Value)) { throw "Required nonempty string: $name" }
		return $p.Value
	}
	function Items($object, [string]$name, [bool]$nonempty = $true) {
		$p = $object.PSObject.Properties[$name]
		if ($null -eq $p -or $p.Value -isnot [array] -or ($nonempty -and $p.Value.Count -eq 0)) { throw "Required array: $name" }
		return ,$p.Value
	}
	function Choice($object, [string]$name, [string[]]$allowed) {
		$value = Text $object $name
		if ($value -cnotin $allowed) { throw "Invalid ${name}: $value" }
		return $value
	}
	function Part($object, [string]$name) {
		$p = $object.PSObject.Properties[$name]
		if ($null -eq $p -or $null -eq $p.Value -or $p.Value -is [string] -or $p.Value -is [array]) { throw "Required object: $name" }
		return $p.Value
	}
	function Evidence($object, [string]$name = 'Evidence') {
		foreach ($entry in (Items $object $name)) {
			$path = Text $entry 'Path'
			$null = Text $entry 'Locator'
			if (-not [IO.Path]::IsPathRooted($path)) { $path = Join-Path $inputDirectory $path }
			if (-not (Test-Path -LiteralPath $path -PathType Leaf)) { throw "Missing evidence file: $path" }
		}
	}
	if ($data.SchemaVersion -cne 3) { throw 'SchemaVersion must be 3. Re-author Outcome, CauseStatus, ActionKind and ImplementationStatus from the existing evidence; old shapes are not normalized.' }
	# Outcome is what the investigation concluded. Cause, action and implementation are separate facts
	# so an unknown trigger can no longer hide a supported next step, or the reverse.
	$outcome = Choice $data 'Outcome' @('RepairProposed','DiagnosticProposed','NoChangeNeeded','Resolved','Escalation')
	$cause = Choice $data 'CauseStatus' @('Established','MechanismOnly','NotEstablished')
	$action = Choice $data 'ActionKind' @('Repair','AlarmHandling','Diagnostic','Decision','None')
	$implementation = Choice $data 'ImplementationStatus' @('Proposed','Implemented','Released','Verified','NotApplicable')
	$null = Text $data 'CauseSummary'
	# A new reader needs to know what this application and operation are, and what the failure affected.
	$null = Text $data 'Context'; $null = Text $data 'Impact'
	$recommendation = Text $data 'Recommendation'
	$suggestions = Items $data 'Suggestions' $false
	# The reader test is demonstrated, not asserted. For each question the review quotes the exact visible sentence
	# that answers it. A question with no such sentence is a report to rewrite, not a box to tick.
	$review = Items $data 'ReaderReview'
	if ($review.Count -ne 6) { throw 'ReaderReview must contain exactly six question answers.' }
	foreach ($question in @('Operation','Consequence','Cause','Status','NextAction','Effect')) {
		$answers = @($review | Where-Object { $_.Question -ceq $question })
		if ($answers.Count -ne 1) { throw "ReaderReview must answer $question exactly once by quoting the visible sentence that answers it. A question with no such sentence means the report must be rewritten." }
		# Each question has an explicit visible home; unrelated fields cannot stand in for its answer.
		$field = @{Operation='Context';Consequence='Impact';Cause='CauseSummary';Status='WorkStatus';NextAction='Recommendation';Effect='Effect'}[$question]
		if ((Text $answers[0] 'Field') -cne $field) { throw "ReaderReview $question must quote the $field field, which is where a reader looks for that answer." }
		$sentence = (Text $answers[0] 'Sentence').Trim()
		$shown = $data.PSObject.Properties[$field]
		$shownText = if ($null -ne $shown) { [string]$shown.Value } else { '' }
		if ($sentence.Length -lt 20 -or -not $shownText.Contains($sentence)) { throw "ReaderReview $question does not quote a sentence that appears in $field. Rewrite the report so that sentence exists; do not paraphrase it in the review." }
	}
	$c = $data.Completion
	if ($null -eq $c) { throw 'Completion is required.' }
	if ((Items $c 'RemainingWork' $false).Count -ne 0) { throw 'RemainingWork is not empty: continue authorized research before finalizing.' }
	if ($c.EvidenceReviewed -isnot [bool] -or -not $c.EvidenceReviewed) { throw 'EvidenceReviewed must be true after inspecting cited results.' }
	$null = Text $c 'ReviewSummary'
	$blockers = Items $c 'Blockers' $false
	$ids = @{}
	$decisiveIds = @{}
	$decisiveExternal = 0
	$decisiveUnrecorded = 0
	$lookupOnly = $false
	foreach ($b in $blockers) {
		$id = Text $b 'Id'
		if ($ids.ContainsKey($id)) { throw "Duplicate blocker Id: $id" }
		$ids[$id] = $true
		foreach ($name in @('MissingFact','Operation','Constraint','AuthorityBasis')) { $null = Text $b $name }
		$origin = Choice $b 'Origin' @('NeverRecorded','Retention','AccessControl','UserInstruction','GoverningRule','CoordinatorInstruction')
		# Nobody can supply a fact that was never recorded or is no longer retained, so it has no owner.
		# Only an access, instruction or rule limit is an external dependency with a named owner.
		$external = $origin -cnotin @('NeverRecorded','Retention')
		if ($external) { $null = Text $b 'Owner' }
		# Each missing fact says whether its answer could change the recommendation; only those can block an outcome.
		$affects = $b.PSObject.Properties['AffectsRecommendation']
		if ($null -eq $affects -or $affects.Value -isnot [bool]) { throw 'Each blocker must state AffectsRecommendation true or false.' }
		# A limit written by a coordinator or another agent is reconciled with real authority, never treated as a blocker.
		if ($origin -ceq 'CoordinatorInstruction' -and $affects.Value) { throw 'A coordinator-written limit is not a blocker. Check the original authority: do the work if it is authorized, or record the real access control or protected operation.' }
		if ($affects.Value) { $decisiveIds[$id] = $true; if ($external) { $decisiveExternal++ } else { $decisiveUnrecorded++ } }
		Evidence $b
		if ($origin -ceq 'CoordinatorInstruction') { $null = Text $b 'AuthorityReconciliation'; Evidence $b 'ReconciliationEvidence' }
		# A restriction is an explicit denial or an operation that needs approval. A tool error, a missing registration,
		# an empty result or a capped listing is a failed lookup. It is recorded, and it can never decide the outcome,
		# however many times or ways it was tried. No number of attempts is required or sufficient.
		if ($external -and $affects.Value -and (Choice $b 'DenialKind' @('ExplicitDenial','ApprovalRequired','LookupFailed')) -ceq 'LookupFailed') { $lookupOnly = $true }
		foreach ($a in (Items $b 'Alternatives')) {
			$null = Text $a 'Operation'; $null = Text $a 'Result'
			$null = Choice $a 'Outcome' @('Unavailable','Prohibited','Insufficient')
			Evidence $a
		}
	}
	function BlockerRefs($object, [bool]$required) {
		$refs = Items $object 'BlockerIds' $false
		if ($required -and $refs.Count -eq 0) { throw 'Blocked or unresolved work requires BlockerIds.' }
		if (-not $required -and $refs.Count -ne 0) { throw 'Completed work cannot reference unresolved blockers.' }
		foreach ($id in $refs) { if ($id -isnot [string] -or -not $ids.ContainsKey($id)) { throw "Unknown BlockerId: $id" } }
	}
	$blockedWork = $false
	$checks = Items $c 'Checks'
	$areas = @('Incident','Logs','CodeAndCallers','ConfigurationAndRuntime','HistoryAndProtectedBehavior','AlternativesAndAuthority')
	if ($checks.Count -ne $areas.Count) { throw 'Checks must cover exactly the six required areas.' }
	foreach ($area in $areas) {
		$matches = @($checks | Where-Object { $_.Area -ceq $area })
		if ($matches.Count -ne 1) { throw "Missing or duplicate check area: $area" }
		$check = $matches[0]
		$status = Choice $check 'Status' @('Completed','NotApplicable','Blocked')
		$null = Text $check 'Result'; Evidence $check
		BlockerRefs $check ($status -ceq 'Blocked')
		# A check blocks the outcome only when the fact it is missing could change the recommendation.
		if ($status -ceq 'Blocked' -and @($check.BlockerIds | Where-Object { $decisiveIds.ContainsKey($_) }).Count -gt 0) { $blockedWork = $true }
	}
	$logs = $c.Logs
	if ($logs.Required -isnot [bool]) { throw 'Logs.Required must be a boolean.' }
	$logStatus = Choice $logs 'Status' @('Retrieved','NotRequired','Blocked')
	$null = Text $logs 'Reason'; Evidence $logs
	BlockerRefs $logs ($logStatus -ceq 'Blocked')
	$retrievals = Items $logs 'Retrievals' $false
	$complete = $false
	foreach ($r in $retrievals) {
		$null = Text $r 'Target'; $null = Text $r 'Result'
		$op = Choice $r 'Operation' @('Read','Download','Analyze')
		$coverage = Choice $r 'Coverage' @('CompleteIncident','Partial')
		Evidence $r
		if ($op -cin @('Read','Download') -and $coverage -ceq 'CompleteIncident') { $complete = $true }
	}
	if ($logs.Required -and $logStatus -ceq 'NotRequired') { throw 'Needed logs cannot be NotRequired.' }
	if (-not $logs.Required -and $logStatus -cne 'NotRequired') { throw 'Unneeded logs must explicitly be NotRequired with evidence.' }
	if ($logStatus -ceq 'Retrieved' -and -not $complete) { throw 'Needed log retrieval requires actual Read/Download covering the incident; inventory or partial tail is insufficient.' }
	$logCheck = @($checks | Where-Object { $_.Area -ceq 'Logs' })[0]
	if (($logStatus -ceq 'Blocked') -ne ($logCheck.Status -ceq 'Blocked')) { throw 'Logs and Logs check status disagree.' }
	if ($logStatus -ceq 'Retrieved' -and $logCheck.Status -cne 'Completed') { throw 'Retrieved logs require a Completed Logs check.' }
	if ($logStatus -ceq 'NotRequired' -and $logCheck.Status -cne 'NotApplicable') { throw 'NotRequired logs require a justified NotApplicable Logs check.' }
	if ($logStatus -ceq 'Blocked' -and @($logs.BlockerIds | Where-Object { $decisiveIds.ContainsKey($_) }).Count -gt 0) { $blockedWork = $true }
	$supported = $false
	$unresolved = 0
	$decisive = $decisiveExternal + $decisiveUnrecorded
	$hypotheses = Items $c 'Hypotheses'
	if ($hypotheses.Count -gt 5) { throw 'Group the cause hypotheses into at most five readable checks; preserve detailed checks in the investigation.' }
	foreach ($h in $hypotheses) {
		foreach ($name in @('Cause','Check','Result')) { $null = Text $h $name }
		$status = Choice $h 'Status' @('Supported','RuledOut','Unresolved')
		Evidence $h; BlockerRefs $h ($status -ceq 'Unresolved')
		if ($status -ceq 'Supported') { $supported = $true }
		if ($status -ceq 'Unresolved') { $unresolved++ }
	}
	$verification = Items $c 'Verification' $false
	foreach ($v in $verification) {
		$null = Choice $v 'Area' @('OriginalFailure','ProtectedBehavior','Runtime')
		$null = Choice $v 'Status' @('Passed','Proposed')
		$null = Text $v 'Result'; Evidence $v
	}
	# Missing evidence does not end an investigation. Every server's logs, read-only host queries, earlier sessions
	# and all of the source are available, so the record must show they were used, the failure paths were narrowed
	# in code, and a safe local test was attempted or shown not to apply.
	function Groundwork {
		foreach ($name in @('Routes','FailurePath','Reproduction')) {
			if ($null -eq $c.PSObject.Properties[$name]) { throw 'Missing evidence does not end an investigation. Record the research routes used, the code paths narrowed and the local test attempted, or why no test applies.' }
		}
		$routes = Items $c 'Routes'
		if ($routes.Count -ne 4) { throw 'Routes must contain exactly the four required routes.' }
		foreach ($kind in @('TargetLogs','HostQuery','SessionHistory','SourceCode')) {
			$found = @($routes | Where-Object { $_.Kind -ceq $kind })
			if ($found.Count -ne 1) { throw "Routes must record $kind exactly once." }
			$routeStatus = Choice $found[0] 'Status' @('Completed','NotApplicable','Denied')
			$null = Text $found[0] 'Result'; Evidence $found[0]
			if ($kind -ceq 'SourceCode' -and $routeStatus -cne 'Completed') { throw 'The source is always available: the SourceCode route must be Completed.' }
			BlockerRefs $found[0] ($routeStatus -ceq 'Denied')
		}
		# Routes and the detailed incident-log record describe the same work, not independent attestations.
		$logsRoute = @($routes | Where-Object { $_.Kind -ceq 'TargetLogs' })[0]
		$expectedLogRoute = @{Retrieved='Completed';NotRequired='NotApplicable';Blocked='Denied'}[$logStatus]
		if ($logsRoute.Status -cne $expectedLogRoute) { throw 'Routes and Logs disagree: TargetLogs must match the incident-log record (Retrieved/Completed, NotRequired/NotApplicable, Blocked/Denied).' }
		$path = Part $c 'FailurePath'
		$null = Text $path 'EntryPoint'; $null = Text $path 'FailurePoint'
		$candidates = Items $path 'Candidates'
		if ($candidates.Count -gt 5) { throw 'Group the candidate code paths or conditions into at most five.' }
		# One candidate is valid when the source shows nothing else can raise this error. Never invent a second.
		# One candidate with no such source reason means the failure path was not narrowed.
		if ($candidates.Count -eq 1) {
			$only = $path.PSObject.Properties['OnlyPathReason']
			if ($null -eq $only -or $only.Value -isnot [string] -or [string]::IsNullOrWhiteSpace($only.Value)) { throw 'One candidate path is not narrowing. Either list the other code paths or conditions that can produce this error, or give OnlyPathReason with the source evidence that no other path can.' }
			Evidence $path 'OnlyPathEvidence'
		}
		$remaining = 0
		foreach ($candidate in $candidates) {
			$null = Text $candidate 'Path'; $null = Text $candidate 'Reason'; Evidence $candidate
			if ((Choice $candidate 'Status' @('Eliminated','Remaining')) -ceq 'Remaining') { $remaining++ }
		}
		if ($remaining -eq 0) { throw 'FailurePath leaves no candidate remaining. A fully narrowed cause needs RepairProposed or NoChangeNeeded.' }
		$attempt = Part $c 'Reproduction'
		if ((Choice $attempt 'Status' @('Reproduced','NotReproduced','Inapplicable')) -ceq 'Inapplicable') { $null = Text $attempt 'WhyInapplicable'; Evidence $attempt }
		else {
			# Local or staging only. Production tests, replay and live failure injection are not offered as values.
			$null = Choice $attempt 'Environment' @('LocalTest','LocalSimulation','Staging')
			$null = Text $attempt 'Method'; $null = Text $attempt 'Result'; Evidence $attempt
		}
	}
	# Reproducing a failure shows how it can happen, not that it happened that way on the day.
	$tried = $c.PSObject.Properties['Reproduction']
	if ($null -ne $tried -and $null -ne $tried.Value -and $cause -ceq 'Established') {
		$triedStatus = $tried.Value.PSObject.Properties['Status']
		if ($null -ne $triedStatus -and $triedStatus.Value -ceq 'Reproduced') {
			$link = $tried.Value.PSObject.Properties['LinksToIncident']
			if ($null -eq $link -or $link.Value -isnot [string] -or [string]::IsNullOrWhiteSpace($link.Value)) { throw 'A reproduced mechanism is not proof of the original trigger. Keep CauseStatus MechanismOnly, or state in Reproduction.LinksToIncident the recorded incident evidence that ties the reproduction to that occurrence.' }
			Evidence $tried.Value 'LinkEvidence'
		}
	}
	switch ($outcome) {
		'RepairProposed' {
			if (-not $supported) { throw 'RepairProposed requires a supported cause.' }
			if ($cause -ceq 'NotEstablished') { throw 'RepairProposed requires an established cause or failure point. When the deciding fact was not recorded, use DiagnosticProposed.' }
			if ($action -cnotin @('Repair','AlarmHandling')) { throw 'RepairProposed requires ActionKind Repair or AlarmHandling.' }
			# Correction 2: a verified alarm change is still not a repair of the failed operation, so it stays here and never becomes Resolved.
			$alarmVerified = $action -ceq 'AlarmHandling' -and $implementation -ceq 'Verified'
			if (-not $alarmVerified -and $implementation -cnotin @('Proposed','Implemented','Released')) { throw 'RepairProposed requires ImplementationStatus Proposed, Implemented or Released; a verified repair of the failure itself is Resolved.' }
			# A sentence and a chip are not a repair. The record must name the concrete target and change.
			$repair = Part $data 'RepairProposal'
			foreach ($name in @('Target','Change','Preserves')) { $null = Text $repair $name }
			if ($decisive -gt 0 -or $blockedWork) { throw 'An unresolved cause or blocked check that affects the recommendation cannot be reported as RepairProposed.' }
			if ($suggestions.Count -eq 0) { throw 'RepairProposed requires its next step as a native suggestion. For a verified alarm change that is the work still needed on the failure itself.' }
		}
		'DiagnosticProposed' {
			if ($cause -ceq 'Established') { throw 'DiagnosticProposed is for a cause that is not established; an established cause needs RepairProposed.' }
			if ($action -cne 'Diagnostic') { throw 'DiagnosticProposed requires ActionKind Diagnostic.' }
			if ($implementation -cnotin @('Proposed','Implemented','Released')) { throw 'DiagnosticProposed requires ImplementationStatus Proposed, Implemented or Released.' }
			if ($unresolved -eq 0) { throw 'DiagnosticProposed requires the unresolved cause it is meant to settle.' }
			# Instrumentation is not a substitute for evidence that exists and has not been read.
			if ($blockedWork -or $decisiveExternal -gt 0) { throw 'DiagnosticProposed requires that existing evidence was fully retrieved. Evidence that exists behind an access or authority limit is unfinished research or, exceptionally, an Escalation. It is not a reason to add instrumentation.' }
			if ($decisiveUnrecorded -eq 0) { throw 'DiagnosticProposed requires the never-recorded fact that decides the cause, marked AffectsRecommendation true.' }
			Groundwork
			$proposal = Part $data 'DiagnosticProposal'
			foreach ($name in @('MissingFact','WhyNotRecorded','Target','Change','Preserves')) { $null = Text $proposal $name }
			Evidence $proposal
			$settles = Items $proposal 'Settles'
			if ($settles.Count -lt 2 -or $settles.Count -gt 3) { throw 'DiagnosticProposal.Settles needs two or three possible results, each naming what it would decide.' }
			foreach ($s in $settles) { $null = Text $s 'IfObserved'; $null = Text $s 'Then' }
			# Case-only and surrounding-whitespace differences do not create a second possible result.
			$observations = [System.Collections.Generic.HashSet[string]]::new([StringComparer]::OrdinalIgnoreCase)
			foreach ($s in $settles) { if (-not $observations.Add($s.IfObserved.Trim())) { throw 'DiagnosticProposal.Settles repeats an observation. Each possible result must be a different observation.' } }
			if ($suggestions.Count -eq 0) { throw 'DiagnosticProposed requires the proposed diagnostic change as a native suggestion.' }
		}
		'NoChangeNeeded' {
			if ($cause -cne 'Established' -or -not $supported) { throw 'NoChangeNeeded requires an established cause. An unknown cause, a single occurrence or later success does not show that an error was harmless.' }
			if ($unresolved -gt 0 -or $blockers.Count -gt 0 -or $blockedWork) { throw 'NoChangeNeeded cannot leave a cause unresolved or a check blocked.' }
			if ($action -cne 'None' -or $implementation -cne 'NotApplicable') { throw 'NoChangeNeeded requires ActionKind None and ImplementationStatus NotApplicable.' }
			if ($suggestions.Count -gt 0) { throw 'NoChangeNeeded must not carry action chips.' }
			$noChange = Part $data 'NoChange'
			$reason = Choice $noChange 'Reason' @('ExpectedBehavior','CallerCorrected','IsolatedExternalEvent')
			$null = Text $noChange 'Basis'; Evidence $noChange
			if ($reason -ceq 'IsolatedExternalEvent') {
				# Positive proof is required: who caused it, that our handling behaved as designed, and that it did not recur.
				$null = Text $noChange 'ExternalParty'; $null = Text $noChange 'ReopenWhen'
				Evidence $noChange 'ExternalEvidence'; Evidence $noChange 'HandlingEvidence'
				$recurrence = Part $noChange 'Recurrence'
				$null = Text $recurrence 'Window'; Evidence $recurrence
				$other = $recurrence.PSObject.Properties['OtherOccurrences']
				if ($null -eq $other -or ($other.Value -isnot [int] -and $other.Value -isnot [long])) { throw 'Recurrence.OtherOccurrences must be the counted number of occurrences outside this external event.' }
				if ($other.Value -ne 0) { throw 'An error that also occurred outside this external event is not isolated.' }
			}
		}
		'Resolved' {
			if (-not $supported -or $cause -ceq 'NotEstablished') { throw 'Resolved requires a supported cause for the failure that was corrected.' }
			if ($action -cnotin @('Repair','None')) { throw 'Resolved means the failed operation itself was repaired. Changing how a failure is reported cannot resolve it; report a verified alarm change as RepairProposed with ActionKind AlarmHandling and ImplementationStatus Verified.' }
			if ($implementation -cne 'Verified') { throw 'Resolved requires ImplementationStatus Verified.' }
			if ($decisive -gt 0 -or $blockedWork) { throw 'An unresolved cause or blocked check that affects the result cannot be reported as Resolved.' }
			foreach ($area in @('OriginalFailure','ProtectedBehavior','Runtime')) {
				if (@($verification | Where-Object { $_.Area -ceq $area -and $_.Status -ceq 'Passed' }).Count -eq 0) { throw "Resolved requires actual passed $area acceptance." }
			}
		}
		'Escalation' {
			# Exceptional. An escalation is not a completed diagnosis: it records a real restriction after everything else was done.
			if ($decisiveExternal -eq 0) { throw 'Escalation requires a directly evidenced access control or protected-operation restriction that decides the cause. A fact that was never recorded, a failed tool route or a coordinator-written limit is not one.' }
			if ($lookupOnly) { throw 'A failed lookup is not a restriction. A tool error, a missing registration, an empty result or a capped listing means use another route. Only an explicit denial or an operation that needs approval can be escalated.' }
			if ($action -cne 'Decision') { throw 'Escalation requires ActionKind Decision.' }
			if ($implementation -cne 'NotApplicable') { throw 'Escalation requires ImplementationStatus NotApplicable.' }
			Groundwork
			$request = Part $data 'Escalation'
			foreach ($name in @('Restriction','Owner','Ask','Unblocks')) { $null = Text $request $name }
			$ownerKind = Choice $request 'OwnerKind' @('Matt','OtherOwner')
			if ($suggestions.Count -eq 0) { throw 'An escalation must offer its decision or request as a native suggestion.' }
		}
	}
}
