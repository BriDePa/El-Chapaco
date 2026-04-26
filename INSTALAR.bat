@echo off
setlocal enabledelayedexpansion
title El Chapaco - Instalacion

echo.
echo  +--------------------------------------------------+
echo  ^|        EL CHAPACO - Instalacion Inicial         ^|
echo  +--------------------------------------------------+
echo.

:: Verificar permisos de administrador
net session >nul 2>&1
if %errorLevel% neq 0 (
    echo  ATENCION: Este instalador requiere permisos de Administrador.
    echo  Haga clic derecho en INSTALAR.bat y seleccione
    echo  "Ejecutar como administrador".
    echo.
    pause
    exit /b 1
)

:: Verificar si Docker ya esta instalado
echo  [1/4] Verificando Docker Desktop...
docker --version >nul 2>&1
if %errorLevel% equ 0 (
    echo  OK - Docker Desktop ya esta instalado.
    goto :check_compose
)

echo  Docker Desktop no esta instalado.
echo.
echo  [2/4] Descargando Docker Desktop...
echo  Esto puede tardar varios minutos segun su conexion.
echo.

curl -L -o "%TEMP%\DockerDesktopInstaller.exe" "https://desktop.docker.com/win/main/amd64/Docker%%20Desktop%%20Installer.exe"
if %errorLevel% neq 0 (
    echo.
    echo  ERROR al descargar Docker Desktop.
    echo  Descargarlo manualmente desde:
    echo  https://www.docker.com/products/docker-desktop
    echo.
    pause
    exit /b 1
)

echo.
echo  [3/4] Instalando Docker Desktop...
echo  Siga las instrucciones del instalador.
echo.
"%TEMP%\DockerDesktopInstaller.exe" install --quiet --accept-license
if %errorLevel% neq 0 (
    echo.
    echo  ERROR durante la instalacion.
    echo  Intente instalar Docker Desktop manualmente:
    echo  https://www.docker.com/products/docker-desktop
    echo.
    pause
    exit /b 1
)

echo.
echo  OK - Docker Desktop instalado.
echo.
echo  +--------------------------------------------------+
echo  ^|  IMPORTANTE: Debe REINICIAR su computadora       ^|
echo  ^|  antes de continuar.                             ^|
echo  ^|                                                  ^|
echo  ^|  Despues del reinicio, ejecute:                 ^|
echo  ^|  - INICIAR.bat                                  ^|
echo  +--------------------------------------------------+
echo.
set /p reiniciar="  Desea reiniciar ahora? (S/N): "
if /i "!reiniciar!"=="S" (
    shutdown /r /t 10 /c "Reiniciando para completar instalacion de Docker Desktop"
    echo  Reiniciando en 10 segundos...
)
pause
exit /b 0

:check_compose
echo  [2/4] Verificando Docker Compose...
docker compose version >nul 2>&1
if %errorLevel% neq 0 (
    echo  ERROR: Docker Compose no disponible.
    echo  Actualice Docker Desktop a la version mas reciente.
    pause
    exit /b 1
)
echo  OK - Docker Compose disponible.

:: Crear .env si no existe
echo.
echo  [3/4] Configurando entorno...
if not exist ".env" (
    if exist ".env.example" (
        copy ".env.example" ".env" >nul
        echo  OK - Archivo .env creado.
        echo.
        echo  RECOMENDADO: Abra el archivo .env con el Bloc de notas
        echo  y cambie la contrasena del administrador (ADMIN_PASSWORD)
        echo  antes de iniciar el sistema por primera vez.
        echo.
    )
) else (
    echo  OK - Archivo .env ya existe.
)

:: Verificar archivos del proyecto
echo  [4/4] Verificando archivos del proyecto...
if not exist "%~dp0docker-compose.yml" (
    echo  ERRORC: No se encontro docker-compose.yml
    echo  Ejecute este archivo desde la carpeta raiz del proyecto.
    pause
    exit /b 1
)
echo  OK - Archivos del proyecto verificados.

echo.
echo  +--------------------------------------------------+
echo  ^|  OK - Instalacion completada                    ^|
echo  ^|                                                  ^|
echo  ^|  Para iniciar el sistema ejecute:               ^|
echo  ^|  - INICIAR.bat                                  ^|
echo  +--------------------------------------------------+
echo.
pause
