# ================================================================
# El Chapaco - Crear acceso directo en el escritorio
# Se llama desde CREAR_ACCESO_DIRECTO.bat
# ================================================================
param(
    [string]$ProjectPath = (Split-Path -Parent $MyInvocation.MyCommand.Path)
)

$ErrorActionPreference = "Stop"

try {
    $targetPath   = Join-Path $ProjectPath "INICIAR.bat"
    $iconPath     = Join-Path $ProjectPath "assets\chapaco.ico"
    $desktopPath  = [Environment]::GetFolderPath("Desktop")
    $shortcutPath = Join-Path $desktopPath "El Chapaco.lnk"

    if (-not (Test-Path $targetPath)) {
        Write-Host "ERROR: No se encontro INICIAR.bat en $ProjectPath" -ForegroundColor Red
        exit 1
    }

    $shell    = New-Object -ComObject WScript.Shell
    $shortcut = $shell.CreateShortcut($shortcutPath)

    $shortcut.TargetPath       = $targetPath
    $shortcut.WorkingDirectory = $ProjectPath
    $shortcut.Description      = "El Chapaco - Control de Gastos"
    $shortcut.WindowStyle      = 1

    if (Test-Path $iconPath) {
        $shortcut.IconLocation = "$iconPath,0"
    } else {
        # Fallback: icono de CMD de Windows
        $shortcut.IconLocation = "%SystemRoot%\system32\cmd.exe,0"
    }

    $shortcut.Save()

    Write-Host ""
    Write-Host "  Acceso directo creado en el escritorio." -ForegroundColor Green
    Write-Host "  Ahora puede hacer doble clic en 'El Chapaco' para iniciar el sistema." -ForegroundColor Green
    Write-Host ""

} catch {
    Write-Host "ERROR al crear el acceso directo: $_" -ForegroundColor Red
    exit 1
}
