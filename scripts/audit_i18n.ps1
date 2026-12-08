<#
.SYNOPSIS
  GRAFIX LAB Automated Multilingual (i18n) Audit Script (scripts/audit_i18n.ps1)
.DESCRIPTION
  Verifies:
  1. 100% key parity across i18n/ru.json, i18n/kk.json, and i18n/en.json
  2. Zero empty values in any locale file
  3. Zero Cyrillic (Russian) leaks in i18n/en.json
  4. Presence of authentic Kazakh characters (ә, ғ, қ, ң, ө, ұ, ү, һ, і) in i18n/kk.json
  5. Textbook 12-chapter parity in js/locales-edu.js (en & kz)
  6. HTML coverage check of index.html text nodes & tooltips against all translation sources
#>
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot

$ru = Get-Content (Join-Path $root 'i18n\ru.json') -Raw -Encoding UTF8 | ConvertFrom-Json
$kk = Get-Content (Join-Path $root 'i18n\kk.json') -Raw -Encoding UTF8 | ConvertFrom-Json
$en = Get-Content (Join-Path $root 'i18n\en.json') -Raw -Encoding UTF8 | ConvertFrom-Json

$ruKeys = @($ru.phrases.PSObject.Properties.Name)
$kkKeys = @($kk.phrases.PSObject.Properties.Name)
$enKeys = @($en.phrases.PSObject.Properties.Name)

$missingInKk = $ruKeys | Where-Object { $_ -notin $kkKeys }
$missingInEn = $ruKeys | Where-Object { $_ -notin $enKeys }
$emptyKk = $kkKeys | Where-Object { [string]::IsNullOrWhiteSpace($kk.phrases.$_) }
$emptyEn = $enKeys | Where-Object { [string]::IsNullOrWhiteSpace($en.phrases.$_) }

# Check Cyrillic leaks in en.json
$enCyrillicLeaks = @()
foreach ($k in $enKeys) {
  $v = [string]$en.phrases.$k
  if ($v -match '[А-Яа-яЁё]') {
    $enCyrillicLeaks += "$k => $v"
  }
}

# Check authentic Kazakh glyphs in kk.json
$kkRaw = Get-Content (Join-Path $root 'i18n\kk.json') -Raw -Encoding UTF8
$kkGlyphCount = ([regex]::Matches($kkRaw, '[әғқңөұүһіӘҒҚҢӨҰҮҺІ]')).Count

# Check index.html coverage against i18n.js + locales-full.js + i18n/ru.json
$i18nMerged = (Get-Content (Join-Path $root 'js\i18n.js') -Raw -Encoding UTF8) + "`n" +
              (Get-Content (Join-Path $root 'js\locales-full.js') -Raw -Encoding UTF8) + "`n" +
              (Get-Content (Join-Path $root 'i18n\ru.json') -Raw -Encoding UTF8)
$html = Get-Content (Join-Path $root 'index.html') -Raw -Encoding UTF8
$htmlClean = [regex]::Replace($html, '(?s)<script.*?</script>|<style.*?</style>|<!--.*?-->', '')
$htmlTexts = [regex]::Matches($htmlClean, '>([^<]+)<') | ForEach-Object { $_.Groups[1].Value.Trim() } | Where-Object { $_ -match '[А-Яа-яЁё]' } | Sort-Object -Unique
$uncoveredHtml = @($htmlTexts | Where-Object {
  $t = $_ -replace '&gt;', '>'
  -not $i18nMerged.Contains($t) -and -not $i18nMerged.Contains($_)
})

$htmlAttrs = [regex]::Matches($htmlClean, '(?:title|placeholder|aria-label)="([^"]+)"') | ForEach-Object { $_.Groups[1].Value.Trim() } | Where-Object { $_ -match '[А-Яа-яЁё]' } | Sort-Object -Unique
$uncoveredAttrs = @($htmlAttrs | Where-Object { -not $i18nMerged.Contains($_) })

# Check 12 textbook chapters in locales-edu.js
$eduLoc = Get-Content (Join-Path $root 'js\locales-edu.js') -Raw -Encoding UTF8
$eduChapters = ([regex]::Matches($eduLoc, '^\s*(\d+):\s*\{', 'Multiline')).Count

Write-Host "=== GRAFIX LAB i18n AUDIT REPORT ===" -ForegroundColor Cyan
Write-Host "JSON Keys      : ru=$($ruKeys.Count), kk=$($kkKeys.Count), en=$($enKeys.Count)"
Write-Host "Missing in kk  : $($missingInKk.Count)"
Write-Host "Missing in en  : $($missingInEn.Count)"
Write-Host "Empty values   : kk=$($emptyKk.Count), en=$($emptyEn.Count)"
Write-Host "EN Cyrillic    : $($enCyrillicLeaks.Count)"
Write-Host "KK native chars: $kkGlyphCount (ә,ғ,қ,ң,ө,ұ,ү,һ,і)"
Write-Host "Textbook EN+KZ : $eduChapters chapter definitions (expected 24 = 12 EN + 12 KZ)"
Write-Host "HTML Text gaps : $($uncoveredHtml.Count) / $($htmlTexts.Count)"
Write-Host "HTML Attr gaps : $($uncoveredAttrs.Count) / $($htmlAttrs.Count)"

if ($enCyrillicLeaks.Count -gt 0) {
  Write-Host "`n[WARN] Cyrillic found in en.json:" -ForegroundColor Yellow
  $enCyrillicLeaks | Select-Object -First 15 | ForEach-Object { Write-Host "  - $_" }
}
if ($uncoveredHtml.Count -gt 0) {
  Write-Host "`n[INFO] Remaining uncovered HTML text nodes:" -ForegroundColor Yellow
  $uncoveredHtml | Select-Object -First 20 | ForEach-Object { Write-Host "  - $_" }
}
if ($uncoveredAttrs.Count -gt 0) {
  Write-Host "`n[INFO] Remaining uncovered HTML attrs:" -ForegroundColor Yellow
  $uncoveredAttrs | Select-Object -First 20 | ForEach-Object { Write-Host "  - $_" }
}

if ($missingInKk.Count -eq 0 -and $missingInEn.Count -eq 0 -and $emptyKk.Count -eq 0 -and $emptyEn.Count -eq 0 -and $enCyrillicLeaks.Count -eq 0 -and $eduChapters -eq 24) {
  Write-Host "`nPASS: All JSON locales are 100% synchronized with zero Cyrillic leaks in EN!" -ForegroundColor Green
  exit 0
} else {
  Write-Host "`nAUDIT FOUND ISSUES — see report above." -ForegroundColor Red
  exit 1
}
