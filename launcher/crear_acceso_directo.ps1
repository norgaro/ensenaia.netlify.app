# Crea (o recrea) el acceso directo «EnseñaIA» en el escritorio del usuario actual. No pide permisos de administrador.
# Uso: powershell -File launcher\crear_acceso_directo.ps1 [-Destino <carpeta>]   (o doble clic en crear_acceso_directo.bat)
param([string]$Destino = '')
$ErrorActionPreference = 'Stop'
$Raiz = Split-Path -Parent $PSScriptRoot
$T = [System.IO.File]::ReadAllText((Join-Path $PSScriptRoot 'textos.json'), [System.Text.Encoding]::UTF8) | ConvertFrom-Json
if (-not $Destino) { $Destino = [Environment]::GetFolderPath('Desktop') }
if (-not (Test-Path (Join-Path $PSScriptRoot 'ensenaia.ico'))) {
    & powershell.exe -NoProfile -ExecutionPolicy Bypass -File (Join-Path $PSScriptRoot 'crear_icono.ps1') | Out-Null
}
$ruta = Join-Path $Destino ($T.'launcher.shortcut.name' + '.lnk')
$sh = New-Object -ComObject WScript.Shell
$lnk = $sh.CreateShortcut($ruta)
$lnk.TargetPath = Join-Path $env:SystemRoot 'System32\wscript.exe'
$lnk.Arguments = '"' + (Join-Path $PSScriptRoot 'abrir_ensenaia.vbs') + '"'
$lnk.WorkingDirectory = $Raiz
$lnk.IconLocation = (Join-Path $PSScriptRoot 'ensenaia.ico') + ',0'
$lnk.Description = $T.'launcher.shortcut.description'
$lnk.WindowStyle = 7
$lnk.Save()
Write-Output $ruta
