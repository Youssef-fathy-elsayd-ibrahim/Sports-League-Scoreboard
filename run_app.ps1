$ErrorActionPreference = 'Stop'

$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$backendDir = Join-Path $projectRoot 'backend'
$frontendDir = Join-Path $projectRoot 'frontend'
$backendExe = Join-Path $backendDir '.venv\Scripts\python.exe'

if (-not (Test-Path $backendExe)) {
    Write-Error "Backend virtual environment not found. Please initialize the backend first."
    exit 1
}

if (-not (Test-Path (Join-Path $frontendDir 'package.json'))) {
    Write-Error "Frontend project not found."
    exit 1
}

Write-Host "Starting Sports League Scoreboard..."

Start-Process powershell -ArgumentList @(
    '-NoExit',
    '-Command',
    "Set-Location '$backendDir'; & '$backendExe' -m uvicorn app.main:app --host 127.0.0.1 --port 8000"
) | Out-Null

Start-Process powershell -ArgumentList @(
    '-NoExit',
    '-Command',
    "Set-Location '$frontendDir'; npm.cmd run dev -- --host 0.0.0.0"
) | Out-Null

Write-Host "Backend started on http://127.0.0.1:8000"
Write-Host "Frontend started on http://localhost:5173"
Write-Host "The launcher will stay open until you close it."
Read-Host "Press Enter to keep the launcher open"
