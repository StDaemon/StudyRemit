@echo off
cd /d "%~dp0"
if not exist node_modules call npm ci || exit /b 1
call npm run build || exit /b 1
where py >nul 2>nul && (py -3 -B -m backend.server) || python -B -m backend.server
pause
