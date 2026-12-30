@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Please install Node.js 24 or later.
  pause
  exit /b 1
)
if not exist node_modules\ (
  call npm ci
  if errorlevel 1 exit /b 1
)
if not exist dist\index.html (
  call npm run build
  if errorlevel 1 exit /b 1
)
echo IELTSForge: http://127.0.0.1:8787
echo Keep this window open while using IELTSForge.
call npm start
pause
