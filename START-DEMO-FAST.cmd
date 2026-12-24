@echo off
rem Same demo and data as START-DEMO.cmd, but every page is prepared before the site opens.
rem Code changes appear only after closing both windows and running this file again.
setlocal
cd /d "%~dp0"
if /i "%~1"=="frontend" goto frontend

echo konekta.cv - fast local demo
echo.
where java >nul 2>&1
if errorlevel 1 (
  echo Java is missing. Install a Java 21 JDK, then reopen this file.
  goto failed
)
where npm >nul 2>&1
if errorlevel 1 (
  echo Node.js is missing. Install Node.js 22 or later, then reopen this file.
  goto failed
)
rem Check first: preparing the pages while START-DEMO is running would break it.
powershell -NoProfile -Command "if (Get-NetTCPConnection -State Listen -LocalPort 3000,8081 -ErrorAction SilentlyContinue) { exit 1 }"
if errorlevel 1 (
  echo The demo is already running. Close its two server windows and try again.
  goto failed
)

set "BACKEND_API_URL=http://127.0.0.1:8081"
set "NEXT_PUBLIC_DEMO_MODE=true"
set "CONECTA_MERCADO_MODE=functional"
set "CONECTA_ACTIVITIES_MODE=functional"
cd frontend
set "NEED_INSTALL="
if not exist node_modules\next\package.json set "NEED_INSTALL=1"
if not exist node_modules\leaflet\package.json set "NEED_INSTALL=1"
if not exist node_modules\leaflet.markercluster\package.json set "NEED_INSTALL=1"
if defined NEED_INSTALL (
  call npm ci --no-fund
  if errorlevel 1 goto failed
)
echo Preparing all pages. This usually takes about a minute.
call npm run build
if errorlevel 1 (
  echo The pages could not be prepared. Read the error above, or use START-DEMO.cmd.
  goto failed
)
cd ..

start "konekta.cv - Java API" cmd /k call START-DEMO.cmd backend
start "konekta.cv - Next.js (fast)" cmd /k call START-DEMO-FAST.cmd frontend
echo Waiting for both servers.
powershell -NoProfile -Command "$limit=(Get-Date).AddMinutes(10); while ((Get-Date) -lt $limit) { try { $null=Invoke-WebRequest -Uri 'http://127.0.0.1:8081/api/platform/public' -UseBasicParsing -TimeoutSec 4; $null=Invoke-WebRequest -Uri 'http://127.0.0.1:3000/' -UseBasicParsing -TimeoutSec 8; exit 0 } catch { Start-Sleep -Seconds 3 } }; exit 1"
if errorlevel 1 (
  echo Startup did not complete. Check the two server windows for an error.
  goto failed
)
start "" "http://127.0.0.1:3000"
echo Ready. Keep both server windows open while using the app.
exit /b 0

:frontend
set "CONECTA_MERCADO_MODE=functional"
set "CONECTA_ACTIVITIES_MODE=functional"
set "BACKEND_API_URL=http://127.0.0.1:8081"
set "NEXT_PUBLIC_DEMO_MODE=true"
cd frontend
call npm run start -- --hostname 127.0.0.1 --port 3000
exit /b %errorlevel%

:failed
echo.
pause
exit /b 1
