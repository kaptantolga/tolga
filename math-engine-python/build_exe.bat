@echo off
setlocal
cd /d "%~dp0"

where py >nul 2>nul
if errorlevel 1 (
  echo Python Launcher bulunamadi. Python 3.10+ kurup tekrar deneyin.
  echo Kurulumda "Add Python to PATH" secenegini isaretleyin.
  pause
  exit /b 1
)

py -m pip install --upgrade pyinstaller
if errorlevel 1 goto :failed

py -m PyInstaller --noconfirm --clean --onefile --windowed --name IlkelMatematik main.py
if errorlevel 1 goto :failed

echo.
echo EXE hazir: %~dp0dist\IlkelMatematik.exe
pause
exit /b 0

:failed
echo.
echo Derleme basarisiz oldu. Hata mesajlarini kontrol edin.
pause
exit /b 1
