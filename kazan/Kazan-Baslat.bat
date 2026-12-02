@echo off
chcp 65001 >nul
title KAZAN - Bilgisayar Kazansin
cd /d "%~dp0"

rem --- Hiz icin yonetici izni (MSR + Huge Pages: %30-60 hiz) ---
net session >nul 2>&1
if errorlevel 1 (
  echo [Kazan] Hiz icin yonetici izni isteniyor - UAC penceresinde "Evet" de...
  powershell -NoProfile -Command "Start-Process -FilePath '%~f0' -ArgumentList '%*' -Verb RunAs"
  exit /b
)

where python >nul 2>nul
if errorlevel 1 (
  echo Python bulunamadi!
  echo Python 3 kurun: https://www.python.org/downloads/
  echo Kurulumda "Add Python to PATH" isaretli olsun.
  pause
  exit /b 1
)
python kazan.py %*
pause
