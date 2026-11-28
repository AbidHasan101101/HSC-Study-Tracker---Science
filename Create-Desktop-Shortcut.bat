@echo off
setlocal
title Installing Desktop Shortcut for HSC Science Study Tracker
echo ==========================================================
echo Creating Desktop Shortcut with Official App Icon...
echo ==========================================================
echo.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0install.ps1"
echo.
echo Press any key to exit...
pause >nul
