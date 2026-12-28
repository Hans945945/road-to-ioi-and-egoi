# Adds AtCoder contests that are not in js/atcoder-snapshot.js yet, read from AtCoder's public contest pages.
# GitHub runs this once a day (see workflows/atcoder.yml). It also runs in Windows PowerShell.
# It reads only the contest archive and each new contest's problem list, which atcoder.jp/robots.txt allows,
# with a pause between pages. It never opens submission, standings or user pages.
param([string]$Root = (Split-Path $PSScriptRoot -Parent), [int]$MaxContests = 40, [int]$PauseSeconds = 3)
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12

$snapshot = Join-Path $Root 'js/atcoder-snapshot.js'
$target = Join-Path $Root 'js/atcoder-new.js'
$inv = [Globalization.CultureInfo]::InvariantCulture

$script:asked = $false
function Read-Page([string]$path) {
  if ($script:asked) { Start-Sleep -Seconds $PauseSeconds }
  $script:asked = $true
  $r = Invoke-WebRequest -Uri "https://atcoder.jp$path" -UseBasicParsing -UserAgent 'olympiad-guide-updater' -TimeoutSec 40
  [Text.Encoding]::UTF8.GetString($r.RawContentStream.ToArray())
}
function Format-Text([string]$s) { ConvertTo-Json -Compress -InputObject ([Net.WebUtility]::HtmlDecode($s) -replace '\s+', ' ').Trim() }
function Get-Rows([string]$html) { [regex]::Matches($html, '(?s)<tr[ >].*?</tr>') | ForEach-Object { $_.Value } }

# What the site already has.
$known = New-Object 'Collections.Generic.HashSet[string]'
$text = [IO.File]::ReadAllText($snapshot)
$from = $text.IndexOf("`ncontests:"); $to = $text.IndexOf("`nextra:")
if ($from -lt 0 -or $to -lt $from) { throw 'atcoder-snapshot.js is not in the expected form' }
foreach ($m in [regex]::Matches($text.Substring($from, $to - $from), "(?m)^\['([^']+)'")) { [void]$known.Add($m.Groups[1].Value) }
if ($known.Count -lt 500) { throw "Only $($known.Count) contests found in atcoder-snapshot.js" }

$contests = New-Object 'Collections.Generic.List[string]'
$problems = New-Object 'Collections.Generic.List[string]'
if (Test-Path $target) {
  $list = $null
  foreach ($line in [IO.File]::ReadAllLines($target)) {
    if ($line -eq '"contests": [') { $list = $contests }
    elseif ($line -eq '"problems": [') { $list = $problems }
    elseif ($null -ne $list -and $line.StartsWith('["')) { $list.Add($line.TrimEnd(',')) }
  }
  foreach ($line in $contests) { [void]$known.Add([regex]::Match($line, '^\["([^"]+)"').Groups[1].Value) }
}

# The archive lists finished contests, newest first. Go back until a page holds nothing new.
$fresh = New-Object 'Collections.Generic.List[object]'
for ($page = 1; $page -le 5; $page++) {
  $seen = 0; $added = 0
  foreach ($row in Get-Rows (Read-Page "/contests/archive?lang=en&page=$page")) {
    $m = [regex]::Match($row, '(?s)<time[^>]*>([^<]+)</time>.*?<a href="/contests/([A-Za-z0-9_-]+)">([^<]*)</a>.*?</td>\s*<td[^>]*>[^<]*</td>\s*<td[^>]*>([^<]*)</td>')
    if (-not $m.Success) { continue }
    $seen++
    $id = $m.Groups[2].Value
    if ($id -like 'adt_*' -or -not $known.Add($id)) { continue }
    $added++
    $start = [DateTimeOffset]::ParseExact($m.Groups[1].Value.Trim(), 'yyyy-MM-dd HH:mm:sszzz', $inv).ToUnixTimeSeconds()
    $fresh.Add([pscustomobject]@{ Id = $id; Name = $m.Groups[3].Value; Start = $start; Rate = $m.Groups[4].Value })
  }
  if ($seen -eq 0 -and $page -eq 1) { throw 'No contests were found on the archive page. AtCoder may have changed it.' }
  if ($added -eq 0) { break }
}

$done = 0
foreach ($c in ($fresh | Sort-Object Start | Select-Object -First $MaxContests)) {
  try { $html = Read-Page "/contests/$($c.Id)/tasks?lang=en" }
  catch { Write-Host "skipped $($c.Id): $($_.Exception.Message)"; continue }   # tried again tomorrow
  $rows = @(foreach ($row in Get-Rows $html) {
    $m = [regex]::Match($row, '(?s)<td[^>]*>\s*<a href="/contests/[^"/]+/tasks/([A-Za-z0-9_-]+)">([^<]*)</a>\s*</td>\s*<td[^>]*>\s*<a [^>]*>([^<]*)</a>')
    if ($m.Success) { '["{0}","{1}",{2},{3}]' -f $m.Groups[1].Value, $c.Id, (Format-Text $m.Groups[2].Value), (Format-Text $m.Groups[3].Value) }
  })
  if (-not $rows.Count) { Write-Host "skipped $($c.Id): no public problems"; continue }
  $contests.Add(('["{0}",{1},{2},{3}]' -f $c.Id, (Format-Text $c.Name), $c.Start, (Format-Text $c.Rate)))
  foreach ($r in $rows) { $problems.Add($r) }
  $done++
  Write-Host "added $($c.Id): $($rows.Count) problems"
}

$now = [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()
$out = "/* AtCoder contests newer than atcoder-snapshot.js. Written once a day by .github/update-atcoder.ps1. */`n" +
  "window.M = window.M || {};`nM.AC_NEW = {`n`"at`": $now,`n`"contests`": [`n" + ($contests -join ",`n") + "`n],`n`"problems`": [`n" + ($problems -join ",`n") + "`n]`n};`n"
[IO.File]::WriteAllText($target, $out, (New-Object Text.UTF8Encoding($false)))
Write-Host "$done new contests, $($contests.Count) in the file"
