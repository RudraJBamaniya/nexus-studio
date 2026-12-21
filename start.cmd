@echo off
title Nexus Studio
cd /d "%~dp0"

echo ========================================
echo   Starting Nexus Studio...
echo ========================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js is not installed or not in PATH.
  echo Please install Node.js from https://nodejs.org/ and try again.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo [INFO] Installing dependencies...
  call npm.cmd install --no-audit --no-fund
  if errorlevel 1 (
    echo [ERROR] Failed to install dependencies.
    pause
    exit /b 1
  )
  echo.
)

echo [INFO] Launching dev server at http://localhost:3000/
echo [INFO] Press Ctrl+C to stop the server.
echo.

call npm.cmd run dev -- --open
if errorlevel 1 (
  echo.
  echo [ERROR] Server exited with an error.
  pause
)
