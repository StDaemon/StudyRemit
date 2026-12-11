@echo off
cd /d "%~dp0"
where py >nul 2>nul && (py -3 -B server.py) || python -B server.py
pause
