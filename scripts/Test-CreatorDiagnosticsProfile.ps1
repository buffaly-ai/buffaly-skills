Set-StrictMode -Version Latest
$ErrorActionPreference='Stop'
. (Join-Path $PSScriptRoot 'New-ExtensionProfileLock.ps1')
$root=Split-Path $PSScriptRoot -Parent
$profile=Join-Path $root 'profiles/recommended-installer.profile.json'
foreach($platform in @('windows','linux','mac')) {
    $result=New-ExtensionProfileLock -RepoRoot $root -ProfilePath $profile -TargetPlatform $platform -RepositoryCommit '' -ValidateOnly $true
    if(-not $result.Passed){throw ($result.Errors -join '; ')}
    $members=@($result.Lock.Packages | Where-Object {$_.PackageId -ceq 'CreatorDiagnostics'})
    if(($platform -eq 'windows' -and $members.Count -ne 1) -or ($platform -ne 'windows' -and $members.Count -ne 0)){throw "Wrong CreatorDiagnostics platform membership: $platform"}
}
$temp=Join-Path ([IO.Path]::GetTempPath()) ('creator-diagnostics-profile-'+[guid]::NewGuid().ToString('N')+'.json')
try {
    $data=Get-Content $profile -Raw | ConvertFrom-Json
    ($data.Packages | Where-Object {$_.PackageId -ceq 'CreatorDiagnostics'}).Platforms=@('windows','linux','mac')
    $data | ConvertTo-Json -Depth 20 | Set-Content $temp -Encoding utf8
    $result=New-ExtensionProfileLock -RepoRoot $root -ProfilePath $temp -TargetPlatform windows -RepositoryCommit '' -ValidateOnly $true
    if($result.Passed){throw 'Unsupported diagnostics platforms were accepted.'}
    $data.Packages=@($data.Packages | Where-Object {$_.PackageId -cne 'CreatorDiagnostics'})
    $data | ConvertTo-Json -Depth 20 | Set-Content $temp -Encoding utf8
    $result=New-ExtensionProfileLock -RepoRoot $root -ProfilePath $temp -TargetPlatform windows -RepositoryCommit '' -ValidateOnly $true
    if($result.Passed){throw 'Missing diagnostics build membership was accepted.'}
    'PASS: exact Windows-only diagnostics installer membership, all platform locks, wrong-platform rejection and missing-package rejection.'
} finally {if(Test-Path $temp){Remove-Item $temp -Force}}
