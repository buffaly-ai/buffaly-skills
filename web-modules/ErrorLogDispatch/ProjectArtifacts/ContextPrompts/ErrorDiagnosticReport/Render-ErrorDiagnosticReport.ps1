param(
	[Parameter(Mandatory=$true)][string]$InputPath,
	[Parameter(Mandatory=$true)][string]$OutputDirectory
)
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
$inputFile = (Resolve-Path -LiteralPath $InputPath).Path
$data = Get-Content -LiteralPath $inputFile -Raw | ConvertFrom-Json
. (Join-Path $PSScriptRoot 'Assert-DiagnosticCompletion.ps1')
Assert-DiagnosticCompletion $data (Split-Path $inputFile -Parent)
function RequiredText($object, [string]$name, [int]$maximum = 0) {
	$p = $object.PSObject.Properties[$name]
	if ($null -eq $p -or $p.Value -isnot [string] -or [string]::IsNullOrWhiteSpace($p.Value)) { throw "Required nonempty string: $name" }
	if ($maximum -gt 0 -and $p.Value.Length -gt $maximum) { throw "${name} exceeds $maximum characters; move supporting detail to the investigation." }
	return $p.Value
}
function Encode([string]$value) { return [System.Net.WebUtility]::HtmlEncode($value) }
$cell = '<td style="padding:12px;border-bottom:1px solid #dce3ea;">'
$head = '<th style="padding:12px;text-align:left;">'
# Every visible prose string is counted once so the length limit measures what Matt actually reads.
$said = [System.Collections.Generic.List[string]]::new()
function Rows($rows, [string[]]$columns, [int]$maximum) {
	return (($rows | ForEach-Object {
		$row = $_
		'<tr>' + (($columns | ForEach-Object { $text = RequiredText $row $_ $maximum; $said.Add($text); $cell + (Encode $text) + '</td>' }) -join '') + '</tr>'
	}) -join '')
}
function Words([string]$value) { if ([string]::IsNullOrWhiteSpace($value)) { return 0 }; return @($value -split '\s+' | Where-Object { $_ }).Count }
$values = @{}
$limits = @{Title=120;Context=400;WhatHappened=500;Impact=300;CauseSummary=300;Recommendation=400;Effect=300;WorkStatus=250;OccurredAt=300;ExactError=0;ThrowLocation=0;CallStack=0}
foreach ($name in $limits.Keys) { $values[$name] = Encode (RequiredText $data $name $limits[$name]) }
foreach ($name in @('Context','WhatHappened','Impact','CauseSummary','Recommendation','Effect','WorkStatus')) { $said.Add($data.$name) }
$outcome = $data.Outcome
$action = $data.ActionKind
$labels = @{RepairProposed='Repair proposed';DiagnosticProposed='Cause not recorded: diagnostic proposed';NoChangeNeeded='No change needed';Resolved='Resolved';Escalation='Escalation: diagnosis not complete'}
$values.Status = if ($outcome -ceq 'RepairProposed' -and $action -ceq 'AlarmHandling') { if ($data.ImplementationStatus -ceq 'Verified') { 'Alarm change verified; the failure itself is not repaired' } else { 'Alarm change proposed; the failure itself is not repaired' } } else { $labels[$outcome] }
$values.CauseStatus = @{Established='established';MechanismOnly='failure point known, trigger not established';NotEstablished='not established'}[$data.CauseStatus]
# Only a verified repair of the failure itself, or evidenced no-change, replaces the action box.
$resolved = $outcome -cin @('NoChangeNeeded','Resolved')
$values.ActionHeading = if ($resolved) { 'No further action needed' } else { 'Recommendation' }
$values.ActionBackground = if ($resolved) { '#edf7ef' } else { '#edf5fc' }
$values.ActionBorder = if ($resolved) { '#28743c' } else { '#2e6ea5' }
$values.EffectLabel = if ($resolved) { 'Result' } else { 'Effect' }
$values.StatusLabel = if ($action -ceq 'Diagnostic') { 'Diagnostic status' } elseif ($action -cin @('Repair','AlarmHandling')) { 'Fix status' } else { 'Status' }
$values.ImplementationStatus = @{Proposed='Proposed; nothing has been changed';Implemented='Implemented; not released';Released='Released; not yet verified';Verified='Verified';NotApplicable='No change made'}[$data.ImplementationStatus]
$limitation = $data.PSObject.Properties['Limitation']
if ($null -eq $limitation -or $limitation.Value -isnot [string] -or $limitation.Value.Length -gt 300) { throw 'Limitation is a required string of at most 300 characters.' }
if (($action -ceq 'AlarmHandling' -or $outcome -cin @('DiagnosticProposed','Escalation')) -and [string]::IsNullOrWhiteSpace($limitation.Value)) { throw 'AlarmHandling, DiagnosticProposed and Escalation require a Limitation saying what the action does not fix.' }
$said.Add($limitation.Value)
$values.Limitation = if ([string]::IsNullOrWhiteSpace($limitation.Value)) { '' } else { '<p><strong>Limitation:</strong> ' + (Encode $limitation.Value) + '</p>' }
$why = $data.PSObject.Properties['Why']
if ($null -eq $why -or $why.Value -isnot [array] -or $why.Value.Count -lt 2 -or $why.Value.Count -gt 3) { throw 'Why requires two or three short evidence-backed points.' }
$values.Why = (($why.Value | ForEach-Object {
	if ($_ -isnot [string] -or [string]::IsNullOrWhiteSpace($_) -or $_.Length -gt 250) { throw 'Each Why point must be a nonempty string of at most 250 characters.' }
	$said.Add($_)
	'<li>' + (Encode $_) + '</li>'
}) -join '')
# One authoritative hypothesis record supplies both completion and the visible result.
# Confirmed and open causes get a row; ruled-out causes are one sentence, with their checks in the investigation.
$shown = @($data.Completion.Hypotheses | Where-Object { $_.Status -cne 'RuledOut' })
$ruledOut = @($data.Completion.Hypotheses | Where-Object { $_.Status -ceq 'RuledOut' })
$resultLabels = @{Supported='Confirmed';Unresolved='Not determined'}
$values.CauseRows = (($shown | ForEach-Object {
	$causeText = RequiredText $_ 'Cause' 200; $resultText = RequiredText $_ 'Result' 300
	$said.Add($causeText); $said.Add($resultText)
	'<tr>' + $cell + (Encode $causeText) + '</td>' + $cell + '<strong>' + $resultLabels[$_.Status] + ':</strong> ' + (Encode $resultText) + '</td></tr>'
}) -join '')
$values.RuledOut = if ($ruledOut.Count -eq 0) { '' } else {
	'<p><strong>Ruled out:</strong> ' + (($ruledOut | ForEach-Object { $causeText = (RequiredText $_ 'Cause' 200).TrimEnd('.'); $said.Add($causeText); Encode $causeText }) -join '; ') + '.</p>'
}
$checks = $data.PSObject.Properties['Verification']
if ($null -eq $checks -or $checks.Value -isnot [array] -or $checks.Value.Count -gt 3) { throw 'Verification must be an array of zero to three checks.' }
if ($outcome -ceq 'RepairProposed' -and $checks.Value.Count -eq 0) { throw 'A proposed repair requires visible verification.' }
$verificationHeading = if ($outcome -ceq 'Resolved') { 'How the fix was verified' } elseif ($action -ceq 'Diagnostic') { 'How the diagnostic will be verified' } else { 'How the fix will be verified' }
$values.VerificationSection = if ($checks.Value.Count -eq 0) { '' } else {
	'<h2>' + $verificationHeading + '</h2><table style="width:100%;border-collapse:collapse;"><thead><tr style="background:#eef2f6;">' + $head + 'Check</th>' + $head + 'Required result</th>' + $head + 'Status</th></tr></thead><tbody>' + (Rows $checks.Value @('Check','RequiredResult','Status') 250) + '</tbody></table>'
}
# What the investigator established from code and a local test, shown wherever missing evidence explains the outcome.
$groundwork = ''
if ($outcome -cin @('DiagnosticProposed','Escalation')) {
	$open = @($data.Completion.FailurePath.Candidates | Where-Object { $_.Status -ceq 'Remaining' } | ForEach-Object { (RequiredText $_ 'Path' 200).TrimEnd('.') })
	$attempt = $data.Completion.Reproduction
	$testText = if ($attempt.Status -ceq 'Inapplicable') { 'Not applicable. ' + (RequiredText $attempt 'WhyInapplicable' 300) } else { RequiredText $attempt 'Result' 300 }
	foreach ($text in $open) { $said.Add($text) }
	$said.Add($testText)
	$groundwork = '<p><strong>Narrowed to:</strong> ' + (($open | ForEach-Object { Encode $_ }) -join '; ') + '.</p><p><strong>Local test:</strong> ' + (Encode $testText) + '</p>'
}
# Each outcome shows the one block that explains it. A fact that was never recorded is not a blocker with an owner.
$values.OutcomeSection = if ($outcome -ceq 'DiagnosticProposed') {
	$proposal = $data.DiagnosticProposal
	$missing = RequiredText $proposal 'MissingFact' 300; $whyNot = RequiredText $proposal 'WhyNotRecorded' 300
	$said.Add($missing); $said.Add($whyNot)
	'<section style="border-left:5px solid #d4ac50;padding:12px 20px;"><h2>What the diagnostic will settle</h2><p><strong>Not recorded today:</strong> ' + (Encode $missing) + ' ' + (Encode $whyNot) + '</p>' + $groundwork + '<table style="width:100%;border-collapse:collapse;"><thead><tr style="background:#eef2f6;">' + $head + 'If the next occurrence shows</th>' + $head + 'Then</th></tr></thead><tbody>' + (Rows $proposal.Settles @('IfObserved','Then') 250) + '</tbody></table></section>'
} elseif ($outcome -ceq 'Escalation') {
	$request = $data.Escalation
	$restriction = RequiredText $request 'Restriction' 300; $owner = RequiredText $request 'Owner' 150; $ask = RequiredText $request 'Ask' 300; $unblocks = RequiredText $request 'Unblocks' 300
	$said.Add($restriction); $said.Add($ask); $said.Add($unblocks)
	$tried = (@($data.Completion.Blockers | ForEach-Object { $_.Alternatives } | ForEach-Object { $text = RequiredText $_ 'Result' 250; $said.Add($text); Encode $text }) -join ' ')
	'<section style="border-left:5px solid #c83634;padding:12px 20px;"><h2>Needs a decision</h2><p>This investigation is not complete. <strong>Restriction:</strong> ' + (Encode $restriction) + '</p><p><strong>' + (Encode $owner) + ':</strong> ' + (Encode $ask) + '</p><p><strong>This unblocks:</strong> ' + (Encode $unblocks) + '</p>' + $groundwork + '<p><strong>Tried:</strong> ' + $tried + '</p></section>'
} elseif ($outcome -ceq 'NoChangeNeeded') {
	$noChange = $data.NoChange
	$basis = RequiredText $noChange 'Basis' 400
	$said.Add($basis)
	$text = '<section><h2>Why no change is needed</h2><p>' + (Encode $basis) + '</p>'
	if ($noChange.Reason -ceq 'IsolatedExternalEvent') {
		$party = RequiredText $noChange 'ExternalParty' 200; $window = RequiredText $noChange.Recurrence 'Window' 150; $reopen = RequiredText $noChange 'ReopenWhen' 250
		$said.Add($party); $said.Add($window); $said.Add($reopen)
		$text += '<p><strong>Outside cause:</strong> ' + (Encode $party) + ' <strong>Other occurrences:</strong> none in ' + (Encode $window) + ' <strong>Reopen when:</strong> ' + (Encode $reopen) + '</p>'
	}
	$text + '</section>'
} else { '' }
$artifact = RequiredText $data 'ArtifactPath'
if ($artifact -match '[\r\n\[\]|<>]' -or $artifact -notmatch '(^artifacts[/\\]|[/\\]artifacts[/\\])') { throw 'ArtifactPath must be a safe report path under artifacts.' }
$artifactFile = if ([IO.Path]::IsPathRooted($artifact)) { $artifact } else { Join-Path (Split-Path $inputFile -Parent) $artifact }
if (-not (Test-Path -LiteralPath $artifactFile -PathType Leaf)) { throw 'ArtifactPath must reference the existing complete investigation.' }
$values.ArtifactPath = Encode $artifact
$actions = $data.PSObject.Properties['Suggestions']
if ($null -eq $actions -or $actions.Value -isnot [array] -or $actions.Value.Count -gt 3) { throw 'Suggestions must be an array of zero to three actions.' }
if ($resolved -and $actions.Value.Count -gt 0) { throw 'No further action needed must not carry action chips; use a recommendation while required action remains.' }
$suggestions = @()
foreach ($choice in $actions.Value) {
	$label = RequiredText $choice 'Label' 60
	$instruction = RequiredText $choice 'Instruction' 1600
	if ($label -match '[\r\n`]' -or $instruction -match '[\r\n`]') { throw 'Suggestion fields must be single-line without backticks.' }
	$suggestions += '- label: ' + $label + "`n  instruction: " + $instruction
}
# The exact error and stack are evidence, not prose, and never count against the limit.
$wordCount = 0
foreach ($text in $said) { $wordCount += (Words $text) }
# Length is bounded by the per-field limits above. The total is measured and reported, never used to reject a report:
# a total cap pushes out the context and qualifiers that a reader new to the incident needs.
$overTarget = $wordCount -gt 450
$template = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'report-template.html') -Raw
$html = [regex]::Replace($template, '\{\{([A-Za-z]+)\}\}', [System.Text.RegularExpressions.MatchEvaluator]{ param($match)
	$key = $match.Groups[1].Value
	if (-not $values.ContainsKey($key)) { throw "Unknown template slot: $key" }
	return $values[$key]
})
# Native actions are message-level controls outside the unchanged sandbox document.
$message = $html
if ($suggestions.Count -gt 0) { $message += "`n" + '```suggestions' + "`n" + ($suggestions -join "`n") + "`n" + '```' }
$envelope = @{ items = @(@{ type='message'; role='assistant'; phase='final_answer'; content=@(@{type='output_text';text=$message}); metadata=@{format='html';result_type='display message'} }) }
[IO.Directory]::CreateDirectory($OutputDirectory) | Out-Null
[IO.File]::WriteAllText((Join-Path $OutputDirectory 'report.html'), $html)
[IO.File]::WriteAllText((Join-Path $OutputDirectory 'response.json'), ($envelope | ConvertTo-Json -Depth 10))
[IO.File]::WriteAllText((Join-Path $OutputDirectory 'metrics.json'), (@{ VisibleWords = $wordCount; OverTarget = $overTarget; Outcome = $outcome; Suggestions = $suggestions.Count } | ConvertTo-Json))
if ($overTarget) { Write-Warning "Visible report is $wordCount words, above the 350 to 450 word aim. It is not rejected. Check that every sentence helps a new reader." }
Write-Output (Join-Path $OutputDirectory 'response.json')
