@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Install Node.js 24 LTS with npm first.
  pause
  exit /b 1
)
if not exist node_modules\@earendil-works\pi-agent-core (
  call npm ci --ignore-scripts --no-fund --no-audit
  if errorlevel 1 (
    pause
    exit /b 1
  )
)
echo Open http://127.0.0.1:4317 in your browser. Press Ctrl+C to stop.
call npm start
pause
