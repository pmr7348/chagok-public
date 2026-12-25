# 차곡 비밀 키를 운영 서버(Cloudflare)에 넣기
# 키 값은 worker/.dev.vars 에서 읽습니다 — 터미널에 키를 입력하지 않습니다.
# 실행: worker 폴더에서  powershell -ExecutionPolicy Bypass -File scripts\set-secrets.ps1
$ErrorActionPreference = "Stop"
$worker = Split-Path -Parent $PSScriptRoot
Set-Location $worker
$devVars = Join-Path $worker ".dev.vars"

if (-not (Test-Path $devVars)) { Write-Host ".dev.vars 파일이 없어요. 멈출게요." -ForegroundColor Red; exit 1 }
$lines = @(Get-Content $devVars -Encoding UTF8)

function Get-Var([string]$name) {
  $l = $lines | Where-Object { $_ -match "^$name=.+" } | Select-Object -First 1
  if (-not $l) { return $null }
  return $l.Substring($name.Length + 1).Trim().Trim('"')
}

$client = Get-Var "KAKAO_CLIENT_SECRET"
$admin  = Get-Var "KAKAO_ADMIN_KEY"
$supa   = Get-Var "SUPABASE_SECRET_KEY"

$bad = @()
if (-not $client -or $client.Length -lt 20) { $bad += "KAKAO_CLIENT_SECRET (비었거나 너무 짧아요)" }
if (-not $admin  -or $admin.Length  -lt 20) { $bad += "KAKAO_ADMIN_KEY (비었거나 너무 짧아요)" }
if (-not $supa -or -not $supa.StartsWith("sb_secret_")) { $bad += "SUPABASE_SECRET_KEY (없거나 sb_secret_ 로 시작하지 않아요)" }
if ($bad.Count -gt 0) {
  Write-Host ".dev.vars 에서 아래 줄을 확인해 주세요:" -ForegroundColor Red
  $bad | ForEach-Object { Write-Host "  - $_" -ForegroundColor Red }
  exit 1
}

# 임시 파일로 한 번에 넣고, 끝나면 바로 지웁니다.
$tmp = Join-Path $env:TEMP ("chagok-secrets-" + [guid]::NewGuid().ToString() + ".json")
try {
  $json = @{ KAKAO_CLIENT_SECRET = $client; KAKAO_ADMIN_KEY = $admin; SUPABASE_SECRET_KEY = $supa } | ConvertTo-Json
  [IO.File]::WriteAllText($tmp, $json, (New-Object Text.UTF8Encoding($false)))
  npx wrangler secret bulk $tmp
  if ($LASTEXITCODE -ne 0) { Write-Host "운영 서버에 넣지 못했어요. 위 메시지를 캡처해 보여 주세요(키 값은 나오지 않아요)." -ForegroundColor Red; exit 1 }
}
finally {
  if (Test-Path $tmp) { Remove-Item $tmp -Force }
  $client = $null; $supa = $null; $admin = $null
}

Write-Host ""
Write-Host "끝났어요. Claude 에게 '키 넣었어' 라고 알려 주세요." -ForegroundColor Green
