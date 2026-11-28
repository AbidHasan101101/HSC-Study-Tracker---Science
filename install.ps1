# HSC Science Study Tracker - Windows Desktop & Start Menu Shortcut Installer
$desktopPath = [Environment]::GetFolderPath('Desktop')
if (-not $desktopPath) {
    $desktopPath = [System.IO.Path]::Combine($env:USERPROFILE, 'Desktop')
}

$startMenuPath = [System.IO.Path]::Combine([Environment]::GetFolderPath('StartMenu'), 'Programs')
if (-not (Test-Path $startMenuPath)) {
    $startMenuPath = [System.IO.Path]::Combine($env:APPDATA, 'Microsoft\Windows\Start Menu\Programs')
}

$appDir = $PSScriptRoot
if (-not $appDir) { $appDir = (Get-Location).Path }

$icoPath = Join-Path $appDir 'app-icon.ico'
$indexPath = Join-Path $appDir 'index.html'
$userDataDir = Join-Path $appDir '.app_data'

# Find browser
$browserExe = ''
$candidates = @(
    "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    "C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    "C:\Program Files\Google\Chrome\Application\chrome.exe",
    "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"
)

foreach ($c in $candidates) {
    if (Test-Path $c) {
        $browserExe = $c
        break
    }
}

if (-not $browserExe) {
    Write-Host "[WARNING] Edge or Chrome not found in standard paths. Creating standard HTML link." -ForegroundColor Yellow
    $browserExe = $indexPath
    $shortcutArgs = ""
} else {
    $fileUrl = "file:///" + ($indexPath.Replace('\', '/'))
    $shortcutArgs = "--app=`"$fileUrl`" --window-size=1280,820 --user-data-dir=`"$userDataDir`""
}

$wsh = New-Object -ComObject WScript.Shell

# 1. Desktop Shortcut
if (Test-Path $desktopPath) {
    $desktopLnkPath = Join-Path $desktopPath 'HSC Science Study Tracker.lnk'
    $shortcut = $wsh.CreateShortcut($desktopLnkPath)
    $shortcut.TargetPath = $browserExe
    $shortcut.Arguments = $shortcutArgs
    if (Test-Path $icoPath) {
        $shortcut.IconLocation = "$icoPath,0"
    }
    $shortcut.WorkingDirectory = $appDir
    $shortcut.Description = "HSC Science Study Tracker - 6-Stage Revision Matrix & Focus Timer"
    $shortcut.Save()
    Write-Host "[OK] Desktop Shortcut Created: $desktopLnkPath" -ForegroundColor Green
}

# 2. Start Menu Shortcut
if (Test-Path $startMenuPath) {
    $startMenuLnkPath = Join-Path $startMenuPath 'HSC Science Study Tracker.lnk'
    $startShortcut = $wsh.CreateShortcut($startMenuLnkPath)
    $startShortcut.TargetPath = $browserExe
    $startShortcut.Arguments = $shortcutArgs
    if (Test-Path $icoPath) {
        $startShortcut.IconLocation = "$icoPath,0"
    }
    $startShortcut.WorkingDirectory = $appDir
    $startShortcut.Description = "HSC Science Study Tracker"
    $startShortcut.Save()
    Write-Host "[OK] Start Menu Shortcut Created: $startMenuLnkPath" -ForegroundColor Green
}

Write-Host ""
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host " [SUCCESS] HSC Science Study Tracker is now installed!   " -ForegroundColor Green
Write-Host " You can launch it from your Desktop or Start Menu.       " -ForegroundColor Yellow
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host ""
