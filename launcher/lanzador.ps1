# Lanzador de EnseñaIA sin consola (HU-19). Solo usa herramientas de Windows (PowerShell 5.1, WinForms).
# Se ejecuta oculto desde launcher\abrir_ensenaia.vbs. Los textos salen de launcher\textos.json (UTF-8).
# Parámetros solo para pruebas:
#   -SinNavegador              no abre el navegador
#   -SinDialogos               en vez de mostrar ventanitas, escribe el aviso en el registro
#   -PruebaCierreEnSegundos N  simula elegir «Cerrar EnseñaIA» a los N segundos
#   -Simular X                 nodeMissing | noInternet | setupFailed | startFailed
param(
    [switch]$SinNavegador,
    [switch]$SinDialogos,
    [int]$PruebaCierreEnSegundos = 0,
    [string]$Simular = ''
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
[System.Windows.Forms.Application]::EnableVisualStyles()

$Raiz = Split-Path -Parent $PSScriptRoot
$Puerto = 4173   # Fijo: el avance de la persona se guarda por dirección en el navegador
$Url = "http://localhost:$Puerto"
$CarpetaRegistro = Join-Path $Raiz '.launcher'
$Registro = Join-Path $CarpetaRegistro 'lanzador.log'
$Icono = Join-Path $PSScriptRoot 'ensenaia.ico'
$script:Servidor = $null
$script:Ventana = $null

New-Item -ItemType Directory -Force -Path $CarpetaRegistro | Out-Null
if ((Test-Path $Registro) -and ((Get-Item $Registro).Length -gt 524288)) { Remove-Item $Registro -Force }

function Escribir-Registro([string]$Mensaje) {
    $linea = '[{0}] {1}' -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $Mensaje
    Add-Content -Path $Registro -Value $linea -Encoding UTF8
}

$T = [System.IO.File]::ReadAllText((Join-Path $PSScriptRoot 'textos.json'), [System.Text.Encoding]::UTF8) | ConvertFrom-Json
function Texto([string]$Clave) { return $T.$Clave }

# ---------- Avisos ----------
function Mostrar-Error([string]$Caso) {
    $base = "launcher.error.$Caso"
    $titulo = Texto "$base.title"
    $cuerpo = (Texto "$base.message") + "`r`n`r`n" + (Texto "$base.action")
    Escribir-Registro "AVISO ($Caso): $titulo"
    Cerrar-Preparando
    if ($SinDialogos) { Escribir-Registro "AVISO (sin ventanita) texto: $cuerpo"; return 'No' }
    $botones = 'OK'; $icono = 'Error'; $defecto = 'Button1'
    if ($Caso -eq 'nodeMissing') { $botones = 'YesNo'; $icono = 'Question'; $defecto = 'Button2' }
    $r = [System.Windows.Forms.MessageBox]::Show($cuerpo, $titulo, $botones, $icono, $defecto)
    return [string]$r
}

# ---------- Ventana «Preparando EnseñaIA…» ----------
function Mostrar-Preparando {
    if ($script:Ventana) { return }
    $f = New-Object System.Windows.Forms.Form
    $f.Text = Texto 'launcher.preparing.windowTitle'
    $f.StartPosition = 'CenterScreen'
    $f.FormBorderStyle = 'FixedDialog'
    $f.ControlBox = $false; $f.MinimizeBox = $false; $f.MaximizeBox = $false
    $f.TopMost = $true; $f.ShowInTaskbar = $true
    $f.BackColor = [System.Drawing.Color]::White
    $f.ClientSize = New-Object System.Drawing.Size(480, 210)
    if (Test-Path $Icono) { $f.Icon = New-Object System.Drawing.Icon($Icono) }
    $oscuro = [System.Drawing.Color]::FromArgb(0x1F, 0x29, 0x37)

    $pic = New-Object System.Windows.Forms.PictureBox
    $pic.Location = New-Object System.Drawing.Point(20, 20); $pic.Size = New-Object System.Drawing.Size(40, 40)
    $pic.SizeMode = 'StretchImage'
    if (Test-Path $Icono) { $pic.Image = (New-Object System.Drawing.Icon($Icono, 48, 48)).ToBitmap() }
    $f.Controls.Add($pic)

    $t1 = New-Object System.Windows.Forms.Label
    $t1.Text = Texto 'launcher.preparing.heading'
    $t1.Font = New-Object System.Drawing.Font('Segoe UI', 14, [System.Drawing.FontStyle]::Bold)
    $t1.ForeColor = $oscuro
    $t1.Location = New-Object System.Drawing.Point(72, 24); $t1.Size = New-Object System.Drawing.Size(390, 34)
    $f.Controls.Add($t1)

    $t2 = New-Object System.Windows.Forms.Label
    $t2.Text = Texto 'launcher.preparing.detail'
    $t2.Font = New-Object System.Drawing.Font('Segoe UI', 12)
    $t2.ForeColor = $oscuro
    $t2.Location = New-Object System.Drawing.Point(20, 74); $t2.Size = New-Object System.Drawing.Size(440, 78)
    $f.Controls.Add($t2)

    $barra = New-Object System.Windows.Forms.ProgressBar
    $barra.Style = 'Marquee'; $barra.MarqueeAnimationSpeed = 30
    $barra.Location = New-Object System.Drawing.Point(20, 168); $barra.Size = New-Object System.Drawing.Size(440, 18)
    $f.Controls.Add($barra)

    $f.Tag = @{ Detalle = $t2; Barra = $barra; Cancelado = $false; Lento = $false }
    $f.Show(); $f.Activate()
    [System.Windows.Forms.Application]::DoEvents()
    $script:Ventana = $f
}

function Cerrar-Preparando {
    if ($script:Ventana) { $script:Ventana.Close(); $script:Ventana.Dispose(); $script:Ventana = $null }
}

# Pasados 10 minutos: agrega la línea de aviso y el botón «Cerrar»
function Agregar-AvisoLento {
    $f = $script:Ventana
    if (-not $f -or $f.Tag.Lento) { return }
    $f.Tag.Lento = $true
    $f.Tag.Detalle.Text = $f.Tag.Detalle.Text + "`r`n`r`n" + (Texto 'launcher.preparing.slow')
    $f.Tag.Detalle.Size = New-Object System.Drawing.Size(440, 130)
    $f.Tag.Barra.Top = 214
    $f.ClientSize = New-Object System.Drawing.Size(480, 296)
    $b = New-Object System.Windows.Forms.Button
    $b.Text = Texto 'launcher.preparing.closeButton'
    $b.Font = New-Object System.Drawing.Font('Segoe UI', 12)
    $b.Size = New-Object System.Drawing.Size(110, 34); $b.Location = New-Object System.Drawing.Point(350, 246)
    $b.Add_Click({ $script:Ventana.Tag.Cancelado = $true })
    $f.Controls.Add($b)
}

# ---------- Utilidades ----------
function Puerto-Escuchando {
    $esc = [System.Net.NetworkInformation.IPGlobalProperties]::GetIPGlobalProperties().GetActiveTcpListeners()
    return [bool]($esc | Where-Object { $_.Port -eq $Puerto })
}

# Devuelve el texto de la página si responde, o $null
function Leer-Pagina {
    try {
        $req = [System.Net.HttpWebRequest]::Create($Url)
        $req.Timeout = 2000; $req.ReadWriteTimeout = 2000
        $resp = $req.GetResponse()
        $lector = New-Object System.IO.StreamReader($resp.GetResponseStream())
        $txt = $lector.ReadToEnd(); $lector.Close(); $resp.Close()
        return $txt
    } catch { return $null }
}

function Es-EnsenaIA([string]$Pagina) { return [bool]($Pagina -and $Pagina -match 'id="root"') }

function Hay-Internet {
    try {
        $req = [System.Net.HttpWebRequest]::Create('https://registry.npmjs.org/')
        $req.Timeout = 6000; $req.Method = 'HEAD'
        $r = $req.GetResponse(); $r.Close(); return $true
    } catch [System.Net.WebException] {
        # Si hubo respuesta del servidor (aunque sea un error HTTP), hay conexión
        return ($null -ne $_.Exception.Response)
    } catch { return $false }
}

function Abrir-Navegador {
    if ($SinNavegador) { Escribir-Registro 'Navegador no abierto (-SinNavegador).'; return }
    Start-Process $Url
}

function Detener-Arbol([int]$ProcesoId) {
    # Termina el proceso y todos sus descendientes (node lanza hijos)
    & taskkill.exe /PID $ProcesoId /T /F 2>&1 | Out-Null
}

# Ejecuta un comando de npm sin consola, mientras mantiene viva la ventana «Preparando». Devuelve el código de salida.
function Ejecutar-Paso([string]$Argumentos) {
    Mostrar-Preparando
    Escribir-Registro "Ejecutando: $Argumentos"
    $psi = New-Object System.Diagnostics.ProcessStartInfo
    $psi.FileName = $env:ComSpec
    $psi.Arguments = '/d /c ' + $Argumentos + ' >> ".launcher\paso.log" 2>&1'
    $psi.WorkingDirectory = $Raiz
    $psi.CreateNoWindow = $true; $psi.UseShellExecute = $false
    $p = [System.Diagnostics.Process]::Start($psi)
    $reloj = [System.Diagnostics.Stopwatch]::StartNew()
    while (-not $p.HasExited) {
        [System.Windows.Forms.Application]::DoEvents()
        Start-Sleep -Milliseconds 100
        if ($reloj.Elapsed.TotalMinutes -gt 10) { Agregar-AvisoLento }
        if ($script:Ventana -and $script:Ventana.Tag.Cancelado) {
            Escribir-Registro 'La persona cerró la ventana de preparación.'
            Detener-Arbol $p.Id
            throw 'CANCELADO'
        }
    }
    Escribir-Registro "Terminó con código $($p.ExitCode)"
    return $p.ExitCode
}

function Hace-Falta-Instalar {
    $pj = Get-Content (Join-Path $Raiz 'package.json') -Raw -Encoding UTF8 | ConvertFrom-Json
    $nombres = @()
    foreach ($seccion in 'dependencies', 'devDependencies') {
        if ($pj.$seccion) { $nombres += $pj.$seccion.PSObject.Properties.Name }
    }
    foreach ($n in $nombres) {
        if (-not (Test-Path (Join-Path $Raiz "node_modules\$n"))) { Escribir-Registro "Falta el componente: $n"; return $true }
    }
    return (-not (Test-Path (Join-Path $Raiz 'node_modules\vite\bin\vite.js')))
}

function Hace-Falta-Compilar {
    $indice = Join-Path $Raiz 'dist\index.html'
    if (-not (Test-Path $indice)) { return $true }
    $hora = (Get-Item $indice).LastWriteTime
    $fuentes = @()
    foreach ($c in 'src', 'content', 'public') {
        $ruta = Join-Path $Raiz $c
        # Los archivos de prueba (*.test.*, *.spec.*) no entran en el build: no obligan a recompilar
        if (Test-Path $ruta) { $fuentes += Get-ChildItem $ruta -Recurse -File | Where-Object { $_.Name -notmatch '\.(test|spec)\.' } }
    }
    foreach ($a in 'index.html', 'package.json', 'package-lock.json', 'vite.config.ts', 'tsconfig.json', 'tsconfig.app.json', 'tsconfig.node.json') {
        $ruta = Join-Path $Raiz $a
        if (Test-Path $ruta) { $fuentes += Get-Item $ruta }
    }
    $masNuevo = $fuentes | Where-Object { $_.LastWriteTime -gt $hora } | Select-Object -First 1
    if ($masNuevo) { Escribir-Registro "Hay cambios más nuevos que el build: $($masNuevo.FullName)"; return $true }
    return $false
}

# ---------- Programa principal ----------
$creado = $false
$mutex = New-Object System.Threading.Mutex($true, 'Local\EnsenaIA_Lanzador', [ref]$creado)
if (-not $creado) {
    # Ya hay un lanzador en marcha: solo se abre el navegador (sin segunda copia ni segundo ícono)
    Escribir-Registro 'Ya hay otro lanzador en marcha: solo se abre el navegador.'
    if (Es-EnsenaIA (Leer-Pagina)) { Abrir-Navegador }
    exit 0
}

$salida = 0
try {
    Escribir-Registro "---- Inicio (raíz: $Raiz) ----"

    # 1. Node.js
    $node = Get-Command node.exe -ErrorAction SilentlyContinue
    if ($Simular -eq 'nodeMissing') { $node = $null }
    if (-not $node) {
        $r = Mostrar-Error 'nodeMissing'
        if ($r -eq 'Yes') { Start-Process 'https://nodejs.org/es/download' }
        exit 1
    }
    $rutaNode = $node.Source
    Escribir-Registro "Node.js: $rutaNode"

    # 2. Puerto: ¿ya está EnseñaIA (p. ej. iniciar_app.bat) o lo ocupa otro programa?
    if (Puerto-Escuchando) {
        if (Es-EnsenaIA (Leer-Pagina)) {
            Escribir-Registro 'EnseñaIA ya responde en el puerto (otra ventana o iniciar_app.bat): solo se abre el navegador.'
            Abrir-Navegador
            exit 0
        }
        Mostrar-Error 'portBusy' | Out-Null
        exit 1
    }

    # 3. Componentes
    if ((Hace-Falta-Instalar) -or $Simular -eq 'noInternet') {
        $codigo = if ($Simular -eq 'noInternet') { 1 } else { Ejecutar-Paso 'npm install --no-audit --no-fund' }
        if ($codigo -ne 0) {
            if ($Simular -eq 'noInternet' -or -not (Hay-Internet)) { Mostrar-Error 'noInternet' | Out-Null }
            else { Mostrar-Error 'setupFailed' | Out-Null }
            exit 1
        }
    }

    # 4. Compilar solo si hace falta
    if ((Hace-Falta-Compilar) -or $Simular -eq 'setupFailed') {
        $codigo = if ($Simular -eq 'setupFailed') { 1 } else { Ejecutar-Paso 'npm run build' }
        if ($codigo -ne 0) { Mostrar-Error 'setupFailed' | Out-Null; exit 1 }
    } else {
        Escribir-Registro 'El build está al día: no se vuelve a compilar.'
    }

    # 5. Servidor oculto en el puerto fijo
    $psi = New-Object System.Diagnostics.ProcessStartInfo
    $psi.FileName = $rutaNode
    $psi.Arguments = '"node_modules\vite\bin\vite.js" preview --port ' + $Puerto + ' --strictPort'
    $psi.WorkingDirectory = $Raiz
    $psi.CreateNoWindow = $true; $psi.UseShellExecute = $false
    $script:Servidor = [System.Diagnostics.Process]::Start($psi)
    Escribir-Registro "Servidor iniciado (PID $($script:Servidor.Id))"

    $listo = $false
    $reloj = [System.Diagnostics.Stopwatch]::StartNew()
    while ($reloj.Elapsed.TotalSeconds -lt 60 -and -not $script:Servidor.HasExited -and $Simular -ne 'startFailed') {
        [System.Windows.Forms.Application]::DoEvents()
        if (Es-EnsenaIA (Leer-Pagina)) { $listo = $true; break }
        Start-Sleep -Milliseconds 300
    }
    if (-not $listo) {
        Escribir-Registro 'El servidor no respondió.'
        Detener-Arbol $script:Servidor.Id
        Mostrar-Error 'startFailed' | Out-Null
        exit 1
    }

    # 6. Navegador + ícono junto al reloj
    Cerrar-Preparando
    Abrir-Navegador
    Escribir-Registro "Listo en $Url"

    $notif = New-Object System.Windows.Forms.NotifyIcon
    if (Test-Path $Icono) {
        $tam = [System.Windows.Forms.SystemInformation]::SmallIconSize
        $notif.Icon = New-Object System.Drawing.Icon($Icono, $tam.Width, $tam.Height)
    } else { $notif.Icon = [System.Drawing.SystemIcons]::Application }
    $notif.Text = Texto 'launcher.tray.tooltip'

    $menu = New-Object System.Windows.Forms.ContextMenuStrip
    $menu.Font = New-Object System.Drawing.Font('Segoe UI', 12)
    $miAbrir = $menu.Items.Add((Texto 'launcher.tray.open'))
    $miAbrir.Font = New-Object System.Drawing.Font('Segoe UI', 12, [System.Drawing.FontStyle]::Bold)
    $menu.Items.Add('-') | Out-Null
    $miCerrar = $menu.Items.Add((Texto 'launcher.tray.close'))
    $notif.ContextMenuStrip = $menu

    $contexto = New-Object System.Windows.Forms.ApplicationContext
    $script:Cerrando = $false

    $cerrarApp = {
        if ($script:Cerrando) { return }
        $script:Cerrando = $true
        Escribir-Registro 'Cerrar EnseñaIA elegido.'
        if ($script:Servidor -and -not $script:Servidor.HasExited) { Detener-Arbol $script:Servidor.Id }
        $notif.BalloonTipTitle = Texto 'launcher.balloon.closed.title'
        $notif.BalloonTipText = Texto 'launcher.balloon.closed.message'
        $notif.BalloonTipIcon = 'Info'
        $notif.ShowBalloonTip(5000)
        # El ícono queda unos segundos para que se vea el globo, y luego desaparece
        $script:Espera = New-Object System.Windows.Forms.Timer
        $script:Espera.Interval = 5000
        $script:Espera.Add_Tick({ $script:Espera.Stop(); $contexto.ExitThread() })
        $script:Espera.Start()
    }
    $miAbrir.Add_Click({ Abrir-Navegador })
    $miCerrar.Add_Click($cerrarApp)
    $notif.Add_DoubleClick({ Abrir-Navegador })

    # Vigilante: si el servidor se cae solo, avisar y salir
    $script:Vigia = New-Object System.Windows.Forms.Timer
    $script:Vigia.Interval = 2000
    $script:Vigia.Add_Tick({
        if (-not $script:Cerrando -and $script:Servidor.HasExited) {
            $script:Vigia.Stop(); $script:Cerrando = $true
            Escribir-Registro "El servidor se detuvo solo (código $($script:Servidor.ExitCode))."
            $notif.Visible = $false
            Mostrar-Error 'startFailed' | Out-Null
            $contexto.ExitThread()
        }
    })
    $script:Vigia.Start()

    if ($PruebaCierreEnSegundos -gt 0) {
        $script:Prueba = New-Object System.Windows.Forms.Timer
        $script:Prueba.Interval = $PruebaCierreEnSegundos * 1000
        $script:Prueba.Add_Tick({ $script:Prueba.Stop(); Escribir-Registro 'PRUEBA: se simula elegir Cerrar EnseñaIA.'; & $cerrarApp })
        $script:Prueba.Start()
    }

    $notif.Visible = $true
    $notif.BalloonTipTitle = Texto 'launcher.balloon.ready.title'
    $notif.BalloonTipText = Texto 'launcher.balloon.ready.message'
    $notif.BalloonTipIcon = 'Info'
    $notif.ShowBalloonTip(6000)

    [System.Windows.Forms.Application]::Run($contexto)
    $script:Vigia.Stop()
    $notif.Visible = $false
    $notif.Dispose()
    Escribir-Registro 'Lanzador terminado.'
}
catch {
    if ($_.Exception.Message -ne 'CANCELADO') {
        Escribir-Registro "ERROR inesperado: $($_ | Out-String)"
        Mostrar-Error 'setupFailed' | Out-Null
    }
    $salida = 1
}
finally {
    Cerrar-Preparando
    if ($script:Servidor -and -not $script:Servidor.HasExited) { Detener-Arbol $script:Servidor.Id }
    try { $mutex.ReleaseMutex() } catch { }
    $mutex.Dispose()
}
exit $salida
