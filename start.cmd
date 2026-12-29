@echo off
rem Double-click to open Plainday on this computer.
where node >nul 2>nul || (echo Plainday needs Node.js 20 or later. Get it from https://nodejs.org & pause & exit /b 1)
node "%~dp0server.js" --open %*
pause
