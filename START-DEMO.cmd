@echo off
setlocal
cd /d "%~dp0"
if /i "%~1"=="backend" goto backend
if /i "%~1"=="frontend" goto frontend

echo konekta.cv - local demo
echo.
where java >nul 2>&1
if errorlevel 1 (
  echo Java is missing. Install a Java 21 JDK, then reopen this file.
  goto failed
)
where node >nul 2>&1
if errorlevel 1 (
  echo Node.js is missing. Install Node.js 22 or later, then reopen this file.
  goto failed
)
where npm >nul 2>&1
if errorlevel 1 (
  echo npm is missing. Install Node.js with npm, then reopen this file.
  goto failed
)
java -version
node -v
echo.
echo Make sure you have closed any older konekta.cv terminal windows.
powershell -NoProfile -Command "if (Get-NetTCPConnection -State Listen -LocalPort 3000,8081 -ErrorAction SilentlyContinue) { exit 1 }"
if errorlevel 1 (
  echo Port 3000 or 8081 is already in use. Stop the old server and try again.
  goto failed
)
start "konekta.cv - Java API" cmd /k call START-DEMO.cmd backend
start "konekta.cv - Next.js" cmd /k call START-DEMO.cmd frontend
echo Waiting for the Java API and Next.js. The first installation may take several minutes.
powershell -NoProfile -Command "$limit=(Get-Date).AddMinutes(10); while ((Get-Date) -lt $limit) { try { $null=Invoke-WebRequest -Uri 'http://127.0.0.1:8081/api/platform/public' -UseBasicParsing -TimeoutSec 4; $null=Invoke-WebRequest -Uri 'http://127.0.0.1:3000/' -UseBasicParsing -TimeoutSec 8; exit 0 } catch { Start-Sleep -Seconds 3 } }; exit 1"
if errorlevel 1 (
  echo Startup did not complete. Check the two server windows for an error.
  goto failed
)
start "" "http://127.0.0.1:3000"
echo Ready. Keep both server windows open while using the app.
exit /b 0

:backend
set "CONECTA_MERCADO_MODE=functional"
set "CONECTA_ACTIVITIES_MODE=functional"
set "SPRING_PROFILES_ACTIVE=demo"
set "SPRING_DATASOURCE_URL=jdbc:h2:file:./conecta-demo;MODE=PostgreSQL;DATABASE_TO_LOWER=TRUE;DB_CLOSE_ON_EXIT=FALSE"
set "SPRING_DATASOURCE_DRIVER_CLASS_NAME=org.h2.Driver"
set "SPRING_DATASOURCE_USERNAME=sa"
set "SPRING_DATASOURCE_PASSWORD="
set "SERVER_ADDRESS=127.0.0.1"
set "PORT=8081"
call mvnw.cmd spring-boot:run
exit /b %errorlevel%

:frontend
set "CONECTA_MERCADO_MODE=functional"
set "CONECTA_ACTIVITIES_MODE=functional"
cd /d "%~dp0frontend"
set "BACKEND_API_URL=http://127.0.0.1:8081"
set "NEXT_PUBLIC_DEMO_MODE=true"
set "NEED_INSTALL="
if not exist node_modules\next\package.json set "NEED_INSTALL=1"
if not exist node_modules\leaflet\package.json set "NEED_INSTALL=1"
if not exist node_modules\leaflet.markercluster\package.json set "NEED_INSTALL=1"
if defined NEED_INSTALL (
  call npm ci --no-fund
  if errorlevel 1 exit /b 1
)
if errorlevel 1 exit /b 1
call npm run dev -- --hostname 127.0.0.1 --port 3000
exit /b %errorlevel%

:failed
echo.
pause
exit /b 1

