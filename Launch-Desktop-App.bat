@echo off
setlocal
title HSC Science Study Tracker

set APP_DIR=%~dp0
set INDEX_PATH=%APP_DIR%index.html
set USER_DATA=%APP_DIR%.app_data
set ICO_PATH=%APP_DIR%app-icon.ico

:: Look for Microsoft Edge or Chrome in standard paths
set BROWSER_EXE=
if exist "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" (
    set BROWSER_EXE="C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
) else if exist "C:\Program Files\Microsoft\Edge\Application\msedge.exe" (
    set BROWSER_EXE="C:\Program Files\Microsoft\Edge\Application\msedge.exe"
) else if exist "C:\Program Files\Google\Chrome\Application\chrome.exe" (
    set BROWSER_EXE="C:\Program Files\Google\Chrome\Application\chrome.exe"
) else if exist "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe" (
    set BROWSER_EXE="C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"
)

:: If a browser was found, run in dedicated standalone window mode
if defined BROWSER_EXE (
    start "" %BROWSER_EXE% --app="file:///%INDEX_PATH:\=/%" --window-size=1280,820 --user-data-dir="%USER_DATA%"
) else (
    start "" "%INDEX_PATH%"
)

exit
