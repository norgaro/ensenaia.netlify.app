# Arma compartir\EnsenaIA.zip con lo necesario para usar la app (lo llama armar_zip.bat).
# Parte de la lista de archivos de Git (sin lo ignorado) y se queda solo con una lista permitida.
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$raiz = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $raiz

function Fallar($texto) {
  Write-Host ''
  Write-Host "NO SE PUDO ARMAR EL ZIP: $texto" -ForegroundColor Red
  exit 1
}

if (-not (Get-Command git -ErrorAction SilentlyContinue)) { Fallar 'no se encontró Git en esta computadora.' }

Write-Host '[1/4] Eligiendo los archivos...'
$todos = & git -c core.quotepath=false ls-files --cached --others --exclude-standard
if ($LASTEXITCODE -ne 0) { Fallar 'Git no pudo listar los archivos.' }

# Lista permitida: solo lo que hace falta para instalar, compilar y abrir la app
$permitidos = @(
  '^(package\.json|package-lock\.json|index\.html|vite\.config\.ts|vitest\.config\.ts|eslint\.config\.js|iniciar_app\.bat|crear_acceso_directo\.bat)$',
  '^tsconfig[^/]*\.json$',
  '^(launcher|src|scripts|public)/',
  '^content/(?!borradores/)'
)
# Nunca entra: secretos, instalaciones, compilados, registros, pruebas y herramientas
$prohibidos = '(^|/)\.env(\.|$)|(^|/)(node_modules|dist|\.git|\.claude|\.launcher|e2e|test-results|playwright-report|compartir|docs)/'

$archivos = $todos | Where-Object {
  $ruta = $_
  (Test-Path -LiteralPath $ruta -PathType Leaf) -and
  ($ruta -notmatch $prohibidos) -and
  (($permitidos | Where-Object { $ruta -match $_ }).Count -gt 0)
}

$temporal = Join-Path ([System.IO.Path]::GetTempPath()) ('EnsenaIA_zip_' + [guid]::NewGuid().ToString('N'))
$prep = Join-Path $temporal 'contenido'
New-Item -ItemType Directory -Path $prep | Out-Null

try {
  foreach ($ruta in $archivos) {
    $destino = Join-Path $prep $ruta
    New-Item -ItemType Directory -Force -Path (Split-Path -Parent $destino) | Out-Null
    Copy-Item -LiteralPath $ruta -Destination $destino
  }
  Write-Host "      $(@($archivos).Count) archivos de la aplicación."

  Write-Host '[2/4] Preparando el manual de uso...'
  $origenManual = Join-Path $raiz 'docs\sprints\sprint-05\04-capacitacion-y-uso.md'
  if (-not (Test-Path -LiteralPath $origenManual)) { Fallar 'no se encontró el manual de uso.' }
  $carpetaManual = Split-Path -Parent $origenManual
  $dirImagenes = Join-Path $prep 'manual'
  New-Item -ItemType Directory -Force -Path $dirImagenes | Out-Null
  $texto = [System.IO.File]::ReadAllText($origenManual, [System.Text.Encoding]::UTF8)
  $faltan = @()
  $texto = [regex]::Replace($texto, '\]\(((?:\.\./sprint-\d+/)?capturas/[^)\s]+)\)', {
    param($m)
    $relativa = $m.Groups[1].Value
    $completa = [System.IO.Path]::GetFullPath((Join-Path $carpetaManual $relativa))
    if (-not (Test-Path -LiteralPath $completa)) { $script:faltan += $relativa; return $m.Value }
    $sprint = Split-Path -Leaf (Split-Path -Parent (Split-Path -Parent $completa))
    $nombre = "$sprint-" + (Split-Path -Leaf $completa)
    Copy-Item -LiteralPath $completa -Destination (Join-Path $dirImagenes $nombre) -Force
    return "](manual/$nombre)"
  })
  if ($faltan.Count -gt 0) { Fallar ('faltan imágenes del manual: ' + ($faltan -join ', ')) }
  [System.IO.File]::WriteAllText((Join-Path $prep 'MANUAL.md'), $texto, (New-Object System.Text.UTF8Encoding($true)))

  $leeme = @'
EnseñaIA - Cómo abrirla en tu computadora
=========================================

Lo que necesitás
- Una computadora con Windows.
- Node.js (es gratis). Si no lo tenés, bajalo de https://nodejs.org
  y elegí el botón de la versión "LTS". Instalalo con "Siguiente, siguiente".
  Después reiniciá la computadora.

Pasos
1. Descomprimí este archivo: clic derecho en EnsenaIA.zip y "Extraer todo...".
   No la uses desde adentro del zip: primero hay que extraerla.
2. Abrí la carpeta que se creó y hacé doble clic en "crear_acceso_directo.bat".
   Aparece un ícono "EnseñaIA" en tu escritorio.
3. Hacé doble clic en ese ícono. Se abre la aplicación en tu navegador.

Importante
- La primera vez tarda unos minutos y necesita internet (se instala sola).
- Para ver los videos también hace falta internet.
- Para cerrarla: clic derecho en el ícono de EnseñaIA junto al reloj
  y "Cerrar EnseñaIA".
- Si Windows o el antivirus avisa algo la primera vez, permití que siga.
  Si no se puede, usá "iniciar_app.bat" (abre una ventana negra: no la cierres
  mientras uses la app).

Más ayuda: abrí el archivo MANUAL.md con el Bloc de notas.
'@
  $leeme = ($leeme -replace "`r?`n", "`r`n")
  [System.IO.File]::WriteAllText((Join-Path $prep 'LEEME.txt'), $leeme, (New-Object System.Text.UTF8Encoding($true)))

  Write-Host '[3/4] Comprimiendo...'
  $salidaDir = Join-Path $raiz 'compartir'
  New-Item -ItemType Directory -Force -Path $salidaDir | Out-Null
  $zip = Join-Path $salidaDir 'EnsenaIA.zip'
  if (Test-Path -LiteralPath $zip) { Remove-Item -LiteralPath $zip -Force }
  # Se arma a mano para que las rutas dentro del zip usen '/' (estándar) y funcione en cualquier programa
  Add-Type -AssemblyName System.IO.Compression.FileSystem
  $archivoZip = [System.IO.Compression.ZipFile]::Open($zip, 'Create')
  try {
    Get-ChildItem -LiteralPath $prep -Recurse -File | ForEach-Object {
      $rel = $_.FullName.Substring($prep.Length + 1).Replace([string][char]92, '/')
      [void][System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archivoZip, $_.FullName, $rel, 'Optimal')
    }
  }
  finally { $archivoZip.Dispose() }

  Write-Host '[4/4] Listo.'
  $mb = [math]::Round((Get-Item -LiteralPath $zip).Length / 1MB, 2)
  Write-Host ''
  Write-Host '============================================'
  Write-Host "  Se creó: $zip"
  Write-Host "  Tamaño: $mb MB"
  Write-Host '  Mandá ese archivo a la otra persona.'
  Write-Host '============================================'
}
catch {
  Fallar $_.Exception.Message
}
finally {
  if (Test-Path -LiteralPath $temporal) { Remove-Item -LiteralPath $temporal -Recurse -Force -ErrorAction SilentlyContinue }
}
