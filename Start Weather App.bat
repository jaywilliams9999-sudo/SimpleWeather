@echo off
REM Get the directory of this batch file
set "DIR=%~dp0"
REM Launch the local html file using Microsoft Edge in app mode (no tabs or address bar)
start msedge --app="%DIR%index.html"
