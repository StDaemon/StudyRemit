@echo off
cd /d "%~dp0"
where py >nul 2>nul && (py -3 -B -m backend.server) || python -B -m backend.server
pause
