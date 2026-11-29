# mix-narration.ps1 - lays recorded voice lines onto the silent render at their planned start times.
#
# Plan file (JSON): { "lines": [ { "id": "b1", "start": 0.5, "file": "b1.mp3", "text": "..." }, ... ] }
#   start - film time in seconds where the line begins
#   file  - audio file name inside -VoiceDir (any format ffmpeg reads: mp3, wav, m4a)
#   text  - the script of record for that file; kept so a line can be regenerated with the same voice
# Other top-level keys (for example "voice") are ignored here.
#
# Checks before mixing: every file exists, every line ends at least -Gap seconds before the next line
# starts, and the last line ends before the film does. When a check fails nothing is written.
# After mixing it prints the integrated loudness of the result (target is about -16 LUFS).
#
# Usage (from the project folder):
#   powershell -ExecutionPolicy Bypass -File tools\mix-narration.ps1 -Silent out\silent.mp4 -Plan narration\plan.json -Out out\narrated.mp4
# Optional: -VoiceDir <folder> (default: the voice folder next to the plan), -Gap 0.15, -Ffmpeg <exe>, -Ffprobe <exe>
param(
  [Parameter(Mandatory=$true)][string]$Silent,
  [Parameter(Mandatory=$true)][string]$Plan,
  [Parameter(Mandatory=$true)][string]$Out,
  [string]$VoiceDir = '',
  [double]$Gap = 0.15,
  [string]$Ffmpeg = '',
  [string]$Ffprobe = ''
)
$ErrorActionPreference = 'Stop'

function Find-Tool([string]$explicit, [string]$name) {
  if ($explicit) {
    if (-not (Test-Path $explicit)) { throw "$name not found at $explicit" }
    return $explicit
  }
  $fromEnv = [Environment]::GetEnvironmentVariable($name.ToUpper() + '_PATH')
  if ($fromEnv) { return $fromEnv }
  $known = "C:\ffmpeg\bin\$name.exe"
  if (Test-Path $known) { return $known }
  $cmd = Get-Command $name -ErrorAction SilentlyContinue
  if ($cmd) { return $cmd.Source }
  throw "$name not found. Install ffmpeg, put it on PATH, or pass -$name <path>."
}
function Full([string]$p) { $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($p) }

$ff = Find-Tool $Ffmpeg 'ffmpeg'
$fp = Find-Tool $Ffprobe 'ffprobe'
$Silent = Full $Silent; $Plan = Full $Plan; $Out = Full $Out
if (-not (Test-Path $Silent)) { throw "Silent render not found: $Silent" }
if (-not $VoiceDir) { $VoiceDir = Join-Path (Split-Path -Parent $Plan) 'voice' } else { $VoiceDir = Full $VoiceDir }

$lines = @((Get-Content $Plan -Raw | ConvertFrom-Json).lines | Sort-Object { [double]$_.start })
if ($lines.Count -eq 0) { throw "Plan $Plan has no lines." }
$film = [double](& $fp -v error -show_entries format=duration -of csv=p=0 $Silent)

# Timing check: each line must finish before the next one starts (and before the film ends).
$rows = @(); $problems = @()
for ($k = 0; $k -lt $lines.Count; $k++) {
  $l = $lines[$k]
  $file = Join-Path $VoiceDir $l.file
  if (-not (Test-Path $file)) { $problems += "Line $($l.id): missing audio file $file"; continue }
  $len = [double](& $fp -v error -show_entries format=duration -of csv=p=0 $file)
  $end = [double]$l.start + $len
  if ($k + 1 -lt $lines.Count) { $limit = [double]$lines[$k + 1].start - $Gap } else { $limit = $film }
  if ($end -le $limit) { $status = 'ok' } else {
    $status = 'TOO LONG by ' + [math]::Round($end - $limit, 2) + 's'
    $problems += "Line $($l.id) ends at $([math]::Round($end, 2))s but must end by $([math]::Round($limit, 2))s"
  }
  $rows += [pscustomobject]@{ id = $l.id; start = [double]$l.start; length = [math]::Round($len, 2); end = [math]::Round($end, 2); mustEndBy = [math]::Round($limit, 2); status = $status }
}
$rows | Format-Table -AutoSize | Out-String | Write-Host
if ($problems.Count) {
  $problems | ForEach-Object { Write-Host $_ }
  throw 'Shorten the lines, move their start times, or lengthen the beats, then run again. No output was written.'
}

# Mix: delay each line to its start, sum without level changes, then normalise loudness for web video.
$inputs = @(); $filters = @(); $labels = ''
for ($k = 0; $k -lt $lines.Count; $k++) {
  $i = $k + 1
  $inputs += @('-i', (Join-Path $VoiceDir $lines[$k].file))
  $ms = [int]([double]$lines[$k].start * 1000)
  $filters += "[$i]aresample=48000,adelay=$($ms)|$($ms)[a$i]"
  $labels += "[a$i]"
}
$fc = ($filters -join ';') + ";$($labels)amix=inputs=$($lines.Count):normalize=0:dropout_transition=0,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000,apad[aout]"
New-Item -ItemType Directory -Force -Path (Split-Path -Parent $Out) | Out-Null
& $ff -hide_banner -loglevel error -y -i $Silent @inputs -filter_complex $fc -map 0:v -map '[aout]' -c:v copy -c:a aac -b:a 160k -ac 2 -t $film $Out
if ($LASTEXITCODE -ne 0) { throw "ffmpeg failed with exit code $LASTEXITCODE" }

# Loudness report. ffmpeg writes the ebur128 summary to stderr, so stop-on-error is relaxed for this call.
$ErrorActionPreference = 'Continue'
$summary = & $ff -hide_banner -nostats -i $Out -map 0:a -filter_complex ebur128 -f null - 2>&1 | Out-String
$ErrorActionPreference = 'Stop'
$m = [regex]::Matches($summary, 'I:\s+(-?[\d\.]+) LUFS')
if ($m.Count) { $lufs = $m[$m.Count - 1].Groups[1].Value } else { $lufs = 'unknown' }
"narrated film $Out ($film s, integrated loudness $lufs LUFS)"
