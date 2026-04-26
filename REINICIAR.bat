@echo off
setlocal enabledelayedexpansion
title El Chapaco - Reiniciando servicios...

echo.
echo  +--------------------------------------------------+
echo  ^|        EL CHAPACO - Reinicio de Servicios       ^|
echo  ^|  Los datos NO seran borrados                    ^|
echo  +--------------------------------------------------+
echo.

set /p confirmar="  Confirma reiniciar los servicios? (S/N): "
if /i not "!confirmar!"=="S" (
    echo  Operacion cancelada.
    pause
    exit /b 0
)

echo.
echo  [1/3] Deteniendo servicios...
docker compose stop
echo  OK - Servicios detenidos.

echo.
echo  [2/3] Reiniciando servicios...
docker compose up -d
echo  OK - Servicios iniciados.

echo.
echo  [3/3] Esperando que el backend este listo...
set intentos=0
:wait_backend
set /a intentos=!intentos!+1
if !intentos! gtr 20 (
    echo  ERROR: El backend no respondio.
    echo  Revise los logs: docker compose logs backend
    pause
    exit /b 1
)
curl -s http://localhost:3001/health 2>nul | findstr "ok" >nul
if %errorLevel% neq 0 (
    timeout /t 4 /nobreak >nul
    goto :wait_backend
)

echo  OK - Sistema listo en http://localhost
echo..
start "" "http://localhost:8080"

echo.
echo  +--------------------------------------------------+
echo  ^|  OK - Reinicio completado                       ^|
echo  +--------------------------------------------------+
echo.
pause
