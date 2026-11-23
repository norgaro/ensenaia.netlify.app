@echo off
chcp 65001 >nul
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "launcher\crear_acceso_directo.ps1" >nul
if errorlevel 1 (
  echo No se pudo crear el acceso directo.
  pause
  exit /b 1
)
echo Listo: ya tenés el acceso directo EnseñaIA en el escritorio.
timeout /t 4 >nul
