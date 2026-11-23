# Genera launcher\ensenaia.ico (estrella blanca de cuatro puntas sobre cuadrado azul #1D4ED8 redondeado).
# Solo usa System.Drawing (ya incluido en Windows). Uso: powershell -File launcher\crear_icono.ps1
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$destino = Join-Path $PSScriptRoot 'ensenaia.ico'
$tamanos = 16, 24, 32, 48, 64, 256
$azul = [System.Drawing.Color]::FromArgb(255, 0x1D, 0x4E, 0xD8)

function Nuevo-Dibujo([int]$s) {
    $bmp = New-Object System.Drawing.Bitmap($s, $s, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = 'AntiAlias'
    $g.Clear([System.Drawing.Color]::Transparent)
    # Cuadrado redondeado (margen 1 px en 16 px, proporcional en los demás)
    $m = [Math]::Max(1.0, $s / 16.0)
    $lado = $s - 2 * $m
    $radio = $lado * 0.22
    $d = $radio * 2
    $ruta = New-Object System.Drawing.Drawing2D.GraphicsPath
    $ruta.AddArc($m, $m, $d, $d, 180, 90)
    $ruta.AddArc($m + $lado - $d, $m, $d, $d, 270, 90)
    $ruta.AddArc($m + $lado - $d, $m + $lado - $d, $d, $d, 0, 90)
    $ruta.AddArc($m, $m + $lado - $d, $d, $d, 90, 90)
    $ruta.CloseFigure()
    $g.FillPath((New-Object System.Drawing.SolidBrush($azul)), $ruta)
    # Estrella ✦ de 4 puntas (misma forma que logoShape.ts; en tamaños chicos se engorda)
    $c = $s / 2.0
    $R = $s * 0.34
    $fr = if ($s -le 24) { 0.52 } elseif ($s -le 48) { 0.42 } else { 0.37 }
    $pts = @()
    for ($i = 0; $i -lt 8; $i++) {
        $ang = [Math]::PI / 4 * $i - [Math]::PI / 2
        $rad = if ($i % 2 -eq 0) { $R } else { $R * $fr }
        $pts += New-Object System.Drawing.PointF([single]($c + $rad * [Math]::Cos($ang)), [single]($c + $rad * [Math]::Sin($ang)))
    }
    $g.FillPolygon([System.Drawing.Brushes]::White, [System.Drawing.PointF[]]$pts)
    $g.Dispose()
    return $bmp
}

$entradas = @()
foreach ($s in $tamanos) {
    $bmp = Nuevo-Dibujo $s
    $ms = New-Object System.IO.MemoryStream
    $bw = New-Object System.IO.BinaryWriter($ms)
    if ($s -ge 256) {
        # 256 px: PNG dentro del .ico (formato estándar desde Windows Vista)
        $bmp.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png)
    } else {
        # Resto: mapa de bits clásico (BGRA de abajo hacia arriba + máscara AND vacía)
        $bw.Write([int]40); $bw.Write([int]$s); $bw.Write([int]($s * 2))
        $bw.Write([int16]1); $bw.Write([int16]32); $bw.Write([int]0)
        $bw.Write([int]0); $bw.Write([int]0); $bw.Write([int]0); $bw.Write([int]0); $bw.Write([int]0)
        for ($y = $s - 1; $y -ge 0; $y--) {
            for ($x = 0; $x -lt $s; $x++) {
                $p = $bmp.GetPixel($x, $y)
                $bw.Write([byte]$p.B); $bw.Write([byte]$p.G); $bw.Write([byte]$p.R); $bw.Write([byte]$p.A)
            }
        }
        $fila = [int]([Math]::Ceiling($s / 32.0) * 4)
        $bw.Write((New-Object byte[] ($fila * $s)))
    }
    $bw.Flush()
    $entradas += , @($s, $ms.ToArray())
    $bmp.Dispose()
}

$out = New-Object System.IO.MemoryStream
$w = New-Object System.IO.BinaryWriter($out)
$w.Write([int16]0); $w.Write([int16]1); $w.Write([int16]$entradas.Count)
$offset = 6 + 16 * $entradas.Count
foreach ($e in $entradas) {
    $s = $e[0]; $datos = $e[1]
    $dim = if ($s -ge 256) { 0 } else { $s }
    $w.Write([byte]$dim); $w.Write([byte]$dim); $w.Write([byte]0); $w.Write([byte]0)
    $w.Write([int16]1); $w.Write([int16]32); $w.Write([int]$datos.Length); $w.Write([int]$offset)
    $offset += $datos.Length
}
foreach ($e in $entradas) { $w.Write([byte[]]$e[1]) }
$w.Flush()
[System.IO.File]::WriteAllBytes($destino, $out.ToArray())
Write-Host "Icono creado: $destino"
