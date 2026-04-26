@echo off
cd /d "%~dp0"
setlocal enabledelayedexpansion
title El Chapaco - Iniciando sistema...

echo.
echo  +--------------------------------------------------+
echo  ^|        EL CHAPACO - Control de Gastos           ^|
echo  +--------------------------------------------------+
echo.

:: Verificar Docker
echo  [1/4] Verificando Docker...
docker --version >nul 2>&1
if !errorLevel! neq 0 (
    echo.
    echo  ERROR: Docker no esta instalado.
    pause
    goto :fin
)

:: Verificar Docker corriendo
docker info >nul 2>&1
if !errorLevel! neq 0 (
    echo  Docker Desktop no esta corriendo. Iniciando...
    start "" "C:\Program Files\Docker\Docker\Docker Desktop.exe"
    echo  Esperando Docker...
    :wait_docker
    timeout /t 5 >nul
    docker info >nul 2>&1
    if !errorLevel! neq 0 goto :wait_docker
)
echo  OK - Docker listo.

:: Crear .env
if not exist ".env" (
    if exist ".env.example" (
        copy ".env.example" ".env" >nul
        echo  OK - Configuracion creada.
    )
)

:: Levantar contenedores
echo.
echo  [2/4] Iniciando contenedores...
docker compose up -d --build
if !errorLevel! neq 0 (
    echo ERROR al iniciar contenedores
    pause
    goto :fin
)
echo  OK - Contenedores iniciados.

:: Esperar backend
echo.
echo  [3/4] Esperando sistema...
set intentos=0

:wait_backend
set /a intentos+=1
if !intentos! gtr 30 (
    echo ERROR: Backend no responde
    pause
    goto :fin
)

curl.exe -s http://localhost:3001/health >nul 2>&1
if !errorLevel! neq 0 (
    echo Intento !intentos!/30...
    timeout /t 3 >nul
    goto :wait_backend
)

echo  OK - Sistema listo.

:: Abrir navegador
echo.
echo  [4/4] Abriendo navegador...
start "" "http://localhost:8080"

echo.
echo  Sistema funcionando.
pause

:fin
pause 