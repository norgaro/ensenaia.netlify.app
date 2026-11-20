@echo off
chcp 65001 >nul
setlocal
title EnseñaIA
cd /d "%~dp0"

set "PUERTO=4173"
set "DIRECCION=http://localhost:%PUERTO%"

echo ============================================
echo   EnseñaIA - Iniciando la aplicación
echo ============================================
echo.

echo [1/4] Revisando que Node.js esté instalado...
where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo NO SE ENCONTRÓ Node.js en esta computadora.
  echo Qué hacer: instalá Node.js desde https://nodejs.org ^(versión LTS^),
  echo reiniciá la computadora y volvé a hacer doble clic en este archivo.
  echo.
  pause
  exit /b 1
)
echo       Node.js encontrado.
echo.

echo [2/4] Revisando los componentes de la aplicación...
if not exist "node_modules\vite" (
  echo       Es la primera vez: se van a instalar. Puede tardar unos minutos y necesita internet.
  call npm install
  if errorlevel 1 (
    echo.
    echo NO SE PUDIERON INSTALAR los componentes.
    echo Qué hacer: revisá que tengas internet y volvé a intentar.
    echo.
    pause
    exit /b 1
  )
) else (
  echo       Ya están instalados.
)
echo.

echo [3/4] Preparando la aplicación ^(puede tardar un momento^)...
call npm run build
if errorlevel 1 (
  echo.
  echo LA APLICACIÓN NO SE PUDO PREPARAR.
  echo Qué hacer: sacá una foto o captura de los mensajes de arriba
  echo y mostrásela a la persona que mantiene el proyecto.
  echo.
  pause
  exit /b 1
)
echo.

echo [4/4] Abriendo la aplicación...
netstat -ano | findstr /R /C:":%PUERTO% .*LISTENING" >nul
if not errorlevel 1 (
  echo.
  echo EL PUERTO %PUERTO% YA ESTÁ EN USO.
  echo Probablemente la aplicación ya está abierta en otra ventana negra.
  echo Qué hacer: cerrá esa otra ventana, o abrí %DIRECCION% en tu navegador.
  echo.
  pause
  exit /b 1
)

rem Abre el navegador apenas el servidor responde (se puede evitar con ENSENAIA_SIN_NAVEGADOR=1)
if not defined ENSENAIA_SIN_NAVEGADOR (
  start "" /min powershell -NoProfile -Command "for($i=0;$i -lt 60;$i++){try{Invoke-WebRequest -UseBasicParsing '%DIRECCION%' -TimeoutSec 2 | Out-Null; Start-Process '%DIRECCION%'; break}catch{Start-Sleep -Seconds 1}}"
)

echo.
echo ============================================
echo   La aplicación está lista en: %DIRECCION%
echo   Se abrirá sola en tu navegador.
echo.
echo   Aviso: para ver los videos hace falta internet.
echo   Sin internet la app funciona, pero los videos no se ven.
echo.
echo   PARA CERRARLA: cerrá esta ventana negra.
echo ============================================
echo.
call npm run preview -- --port %PUERTO% --strictPort

echo.
echo La aplicación se detuvo. Si no fue a propósito, volvé a hacer doble clic.
pause
