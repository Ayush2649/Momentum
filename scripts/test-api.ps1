$ErrorActionPreference = 'Stop'
$base = 'http://127.0.0.1:5100/api'
$headers = @{'X-Momentum-Client'='web'}
$existing = ((Invoke-WebRequest "$base/days/2000").Content | ConvertFrom-Json) | Where-Object date -eq '2000-02-29'
$version = if ($existing) { $existing.version } else { 0 }
$body = @{rest=$true;module='personal';reflection=@('Integration fixture','','','','','','','');version=$version;timezone='Asia/Kolkata'} | ConvertTo-Json
$saved = Invoke-RestMethod "$base/days/2000-02-29" -Method Put -Headers $headers -ContentType application/json -Body $body
if ($saved.version -ne ($version+1)) { throw 'Save version failed' }
$loaded = ((Invoke-WebRequest "$base/days/2000").Content | ConvertFrom-Json) | Where-Object date -eq '2000-02-29'
if (!$loaded.rest -or $loaded.reflection[0] -ne 'Integration fixture') { throw 'Round trip failed' }
function Expect-Status($uri, $method, $requestHeaders, $payload, $expected) {
 $r=Invoke-WebRequest $uri -Method $method -Headers $requestHeaders -ContentType application/json -Body $payload -SkipHttpErrorCheck
 if([int]$r.StatusCode -ne $expected){throw "Expected $expected; got $($r.StatusCode)"}
}
Expect-Status "$base/days/2000-02-29" Put $headers $body 409
Expect-Status "$base/days/2000-02-29" Put @{} $body 403
Expect-Status "$base/days/2200-01-01" Put $headers $body 400
$bad=@{rest=$false;module='personal';reflection=@('too few');version=0;timezone='Asia/Kolkata'}|ConvertTo-Json
Expect-Status "$base/days/2000-03-01" Put $headers $bad 400
Write-Output 'PASS: save, reload, version conflict, write-header protection, future journal rejection, field validation.'


