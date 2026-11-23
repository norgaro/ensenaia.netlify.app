@echo off
chcp 65001 >nul
setlocal
title EnseñaIA - Armar archivo para compartir
cd /d "%~dp0"

echo ============================================
echo   EnseñaIA - Armando el archivo para compartir
echo ============================================
echo.

powershell -NoProfile -ExecutionPolicy Bypass -File "scripts\armar_zip.ps1"
if errorlevel 1 (
  echo.
  echo Qué hacer: sacá una captura de esta ventana y mostrásela a la persona que mantiene el proyecto.
  echo.
  pause
  exit /b 1
)

rem Abre la carpeta con el zip (se puede evitar con ARMAR_ZIP_SIN_ABRIR=1)
if not defined ARMAR_ZIP_SIN_ABRIR (
  start "" explorer "%~dp0compartir"
  echo.
  pause
)
