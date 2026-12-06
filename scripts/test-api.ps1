param([int]$Port = 5100)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot
$dll = Join-Path $root 'apps/api/bin/Debug/net10.0/Momentum.Api.dll'
$run = [guid]::NewGuid().ToString('N')
$database = "MomentumTests_$run"
$restore = "MomentumRestore_$run"
$folder = Join-Path $env:LOCALAPPDATA "Momentum/TestBackups/$run"
$base = "http://127.0.0.1:$Port/api"
$password = [guid]::NewGuid().ToString('N') + '!test'
$emailA = "a-$run@example.invalid"
$emailB = "b-$run@example.invalid"
$script:checks = 0
function Start-ApiProcess([string[]]$Arguments, [string]$InputText = '', [string]$Db = $database) {
    $info = [Diagnostics.ProcessStartInfo]::new('dotnet')
    $info.ArgumentList.Add($dll)
    foreach ($argument in $Arguments) { $info.ArgumentList.Add($argument) }
    $info.UseShellExecute = $false
    $info.CreateNoWindow = $true
    $info.RedirectStandardInput = $true
    $info.RedirectStandardOutput = $true
    $info.RedirectStandardError = $true
    $info.Environment['ASPNETCORE_ENVIRONMENT'] = 'Development'
    $info.Environment['ConnectionStrings__Momentum'] = "Server=(localdb)\MSSQLLocalDB;Database=$Db;Integrated Security=true;TrustServerCertificate=true"
    $info.Environment['LocalUrl'] = "http://127.0.0.1:$Port"
    $info.Environment['Logging__LogLevel__Default'] = 'Warning'
    $info.Environment['Admin__BackupDirectory'] = $folder
    $process = [Diagnostics.Process]::Start($info)
    $output = $process.StandardOutput.ReadToEndAsync()
    $errors = $process.StandardError.ReadToEndAsync()
    if ($InputText) { $process.StandardInput.Write($InputText) }
    $process.StandardInput.Close()
    return @{ Process=$process; Output=$output; Errors=$errors }
}
function Admin([string[]]$Arguments, [string]$InputText = '', [switch]$ShouldFail) {
    $job = Start-ApiProcess $Arguments $InputText
    if (!$job.Process.WaitForExit(120000)) { $job.Process.Kill($true); throw 'Admin operation timed out' }
    if (($job.Process.ExitCode -eq 0) -eq $ShouldFail.IsPresent) { throw "Unexpected admin outcome: $($job.Errors.Result)" }
}
function Request($Session, $Path, $Method='GET', $Body=$null, [switch]$NoCsrf) {
    # PowerShell may retain request headers in the reusable session.
    $Session.Headers.Remove('X-CSRF-TOKEN')
    $headers = @{}
    if ($Method -ne 'GET' -and !$NoCsrf) {
        $token = Invoke-RestMethod "$base/auth/csrf" -WebSession $Session -TimeoutSec 15
        $headers['X-CSRF-TOKEN'] = $token.token
    }
    $args = @{ Uri="$base$Path"; Method=$Method; WebSession=$Session; Headers=$headers; SkipHttpErrorCheck=$true; TimeoutSec=15 }
    if ($null -ne $Body) { $args.ContentType='application/json'; $args.Body=($Body | ConvertTo-Json -Depth 6 -Compress) }
    Invoke-WebRequest @args
}
function Check($Response, [int]$Expected, [string]$Name) {
    if ([int]$Response.StatusCode -ne $Expected) { throw "$Name expected $Expected, got $($Response.StatusCode)" }
    $script:checks++
}
function Login($Session,$Email,$Secret=$password) { Request $Session '/auth/login' POST @{email=$Email;password=$Secret} }
function Wait-Api {
    for($i=0;$i -lt 40;$i++) { try { Invoke-RestMethod "$base/health" -TimeoutSec 2 | Out-Null; return } catch { Start-Sleep -Milliseconds 250 } }
    throw 'Test API failed to start'
}
$server=$null
try {
    Admin @('--admin-migrate','true')
    Admin @('--admin-migrate','true') # applying twice must be harmless


    $server=Start-ApiProcess @(); Wait-Api
    $anon=[Microsoft.PowerShell.Commands.WebRequestSession]::new()
    $a=[Microsoft.PowerShell.Commands.WebRequestSession]::new()
    $a2=[Microsoft.PowerShell.Commands.WebRequestSession]::new()
    $b=[Microsoft.PowerShell.Commands.WebRequestSession]::new()
    Check (Request $anon '/auth/register' POST @{email=$emailA;password=$password} -NoCsrf) 400 'Signup CSRF'
    Check (Request $anon '/auth/register' POST @{email='invalid';password=$password}) 400 'Signup email validation'
    Check (Request $anon '/auth/register' POST @{email=$emailA;password='short'}) 400 'Signup password validation'
    Check (Request $anon '/auth/register' POST @{email=$emailA;password=$password}) 201 'Create first account through API'
    Check (Request $anon '/auth/register' POST @{email=$emailA.ToUpperInvariant();password=$password}) 400 'Duplicate email denied'
    Check (Request $anon '/auth/register' POST @{email=$emailB;password=$password}) 201 'Create independent account through API'
    Check (Request $anon '/days/2000') 401 'Anonymous reads'
    Check (Request $anon '/days/2000-02-29' PUT @{} -NoCsrf) 401 'Anonymous writes'
    Check (Request $anon '/auth/login' POST @{email=$emailA;password=$password} -NoCsrf) 400 'Login CSRF'
    $login=Login $a $emailA; Check $login 200 'Sign in'
    if (($login.Headers['Set-Cookie'] -join ';') -notmatch 'httponly') { throw 'Session cookie must be HttpOnly' }
    Check (Login $a2 $emailA) 200 'Second session'
    Check (Login $b $emailB) 200 'Second owner'
    $body=@{rest=$true;module='personal';reflection=@('Synthetic owner A','','','','','','','');version=0;timezone='Asia/Kolkata';ownerId='forged-client-owner'}
    Check (Request $a '/days/2000-02-29' PUT $body -NoCsrf) 400 'Write CSRF'
    Check (Request $a '/days/2000-02-29' PUT $body) 200 'Save with server-selected ownership'
    Check (Request $a '/days/2000-02-29' PUT $body) 409 'Stale version'
    $records=(Request $b '/days/2000').Content | ConvertFrom-Json
    if (@($records).Count -ne 0) { throw 'Cross-owner data leak' }; $script:checks++
    $body.reflection[0]='Synthetic owner B'
    Check (Request $b '/days/2000-02-29' PUT $body) 200 'Independent same-date record'
    $records=(Request $a '/days/2000').Content | ConvertFrom-Json
    if ($records[0].reflection[0] -ne 'Synthetic owner A' -or $records[0].PSObject.Properties.Name -contains 'ownerId') { throw 'Ownership isolation failed' }; $script:checks++
    Check (Request $a '/days/2200-01-01' PUT $body) 400 'Future journal'
    $body.reflection=@('invalid')
    Check (Request $a '/days/2000-03-01' PUT $body) 400 'Field validation'
    Check (Request $a '/days/1899') 400 'Lower year boundary'
    Check (Request $a '/days/2201') 400 'Upper year boundary'
    $edge=@{rest=$true;module='personal';reflection=@('','','','','','','','');version=0;timezone='Asia/Kolkata'}
    Check (Request $a '/days/2200-01-01' PUT $edge) 200 'Future rest without fabricated reflection'
    $edge.rest=$false; $edge.version=1
    Check (Request $a '/days/2200-01-01' PUT $edge) 200 'Unmark planned rest'
    $edge.version=0
    Check (Request $a '/days/not-a-date' PUT $edge) 400 'Malformed date'
    $edge.timezone='Not/A-Timezone'
    Check (Request $a '/days/2000-03-01' PUT $edge) 400 'Invalid timezone'
    $edge.timezone=$null
    Check (Request $a '/days/2000-03-01' PUT $edge) 400 'Missing timezone'
    $edge.timezone='Asia/Kolkata'; $edge.module='unknown'
    Check (Request $a '/days/2000-03-01' PUT $edge) 400 'Unknown module'
    $edge.module='personal'; $edge.reflection=$null
    Check (Request $a '/days/2000-03-01' PUT $edge) 400 'Missing reflections'
    $edge.reflection=@($null,'','','','','','','')
    Check (Request $a '/days/2000-03-01' PUT $edge) 400 'Null reflection field'
    $edge.reflection=@(('x' * 10001),'','','','','','','')
    Check (Request $a '/days/2000-03-01' PUT $edge) 400 'Oversized reflection'
    $edge.reflection[0]='x' * 10000
    $limit=Request $a '/days/2000-03-01' PUT $edge
    Check $limit 200 'Maximum-length reflection'
    if (($limit.Content | ConvertFrom-Json).reflection[0].Length -ne 10000) { throw 'Maximum-length text was truncated' }; $script:checks++
    $edge.version=1; $edge.reflection[0]='Updated synthetic note'
    Check (Request $a '/days/2000-03-01' PUT $edge) 200 'Update current version'
    $channelEntry=@{rest=$false;module='teleotales';reflection=@('Synthetic channel entry','','','','','','','');version=0;timezone='UTC'}
    $channelResponse=Request $a '/days/2000-03-03' PUT $channelEntry
    Check $channelResponse 200 'TeleoTales reflection accepted'
    if (($channelResponse.Content | ConvertFrom-Json).module -ne 'teleotales') { throw 'TeleoTales area changed' }; $script:checks++
    $channelEntry.module='teliorhythm'
    Check (Request $a '/days/2000-03-04' PUT $channelEntry) 200 'Teleorithm historical storage identity accepted'
    $read=Request $a '/days/2000'
    if (($read.Headers['Cache-Control'] -join ',') -notmatch 'no-store') { throw 'Private response must not be cached' }; $script:checks++
    Check (Request $a '/auth/revoke-sessions' POST) 204 'Revoke sessions'
    Check (Request $a2 '/auth/me') 401 'Other session revoked'
    Check (Login $a $emailA) 200 'Sign in again'
    $newPassword=[guid]::NewGuid().ToString('N')
    Check (Request $a '/auth/password' POST @{currentPassword=$password;newPassword=$newPassword}) 204 'Change password'
    Check (Login $a $emailA $password) 401 'Old password rejected'
    Check (Login $a $emailA $newPassword) 200 'New password accepted'
    Admin @('--admin-reset-password','true') "$emailA`n$password`n"
    Check (Request $a '/auth/me') 401 'Operator reset revokes session'
    Check (Login $a $emailA) 200 'Recovery password accepted'
    Check (Request $a '/auth/logout' POST) 204 'Logout'
    Check (Request $a '/auth/me') 401 'Logged-out session denied'
    Admin @('--admin-backup','true')
    $backup=(Get-ChildItem -LiteralPath $folder -Filter '*.mbackup' | Sort-Object LastWriteTime -Descending | Select-Object -First 1).FullName
    Admin @('--admin-restore','true','--Admin:BackupFile',$backup,'--Admin:RestoreDatabase',$restore)
    Admin @('--admin-restore','true','--Admin:BackupFile',$backup,'--Admin:RestoreDatabase',$restore) -ShouldFail
    Admin @('--admin-restore','true','--Admin:BackupFile',$backup,'--Admin:RestoreDatabase','MomentumDevelopment') -ShouldFail
    $script:checks+=3
    $server.Process.Kill($true); $server.Process.WaitForExit(); $server=$null
    $server=Start-ApiProcess @() '' $restore; Wait-Api
    $restored=[Microsoft.PowerShell.Commands.WebRequestSession]::new()
    Check (Login $restored $emailA) 200 'Restored credentials'
    $records=(Request $restored '/days/2000').Content | ConvertFrom-Json
    if ($records[0].reflection[0] -ne 'Synthetic owner A') { throw 'Restore lost journal data' }; $script:checks++
    if (Get-ChildItem -LiteralPath $folder -Filter '*.bak') { throw 'Unencrypted backup left behind' }
    Write-Output "PASS: $script:checks authentication, CSRF, ownership, validation, migration and backup/restore checks. Synthetic databases: $database, $restore."
} finally {
    if ($server -and !$server.Process.HasExited) { $server.Process.Kill($true); $server.Process.WaitForExit() }
    $password=$null; $newPassword=$null
}

