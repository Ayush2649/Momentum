param([switch]$InstallDailyTask)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot
$dll = Join-Path $root 'apps/api/bin/Debug/net10.0/Momentum.Api.dll'
if (!(Test-Path -LiteralPath $dll)) { throw 'Build the API before running backups.' }
if ($InstallDailyTask) {
    # Runs only in this Windows user's logged-in session, without storing a password.
    $shell = (Get-Command pwsh).Source
    $script = Join-Path $PSScriptRoot 'backup.ps1'
    $action = New-ScheduledTaskAction -Execute $shell -Argument ('-NoProfile -WindowStyle Hidden -File "' + $script + '"')
    $trigger = New-ScheduledTaskTrigger -Daily -At '20:00'
    $principal = New-ScheduledTaskPrincipal -UserId ([Security.Principal.WindowsIdentity]::GetCurrent().Name) -LogonType Interactive -RunLevel Limited
    $settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -MultipleInstances IgnoreNew -ExecutionTimeLimit (New-TimeSpan -Minutes 20)
    Register-ScheduledTask -TaskName 'Momentum Local Backup' -Action $action -Trigger $trigger -Principal $principal -Settings $settings -Description 'Encrypted local Momentum backup; requires the same logged-in Windows user.' | Out-Null
    Write-Output 'Daily local backup task installed for 20:00. It requires this Windows user to be logged in.'
    return
}
$env:ASPNETCORE_ENVIRONMENT = 'Development'
$env:Logging__LogLevel__Default = 'Warning'
# A scheduled run deliberately uses the default personal database, not a test override.
Remove-Item Env:ConnectionStrings__Momentum -ErrorAction SilentlyContinue
& dotnet $dll --admin-backup true
if ($LASTEXITCODE -ne 0) { throw 'Backup failed. Check the task result; do not assume recovery is available.' }
