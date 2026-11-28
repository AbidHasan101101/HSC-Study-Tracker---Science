Add-Type -AssemblyName System.Drawing

function Create-StudyAppIcon {
    param([int]$targetSize = 256)

    $bmp = New-Object System.Drawing.Bitmap($targetSize, $targetSize, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.Clear([System.Drawing.Color]::Transparent)

    $s = [float]$targetSize / 256.0

    # 1. Outer rounded squircle background
    $rect = New-Object System.Drawing.RectangleF(10.0 * $s, 10.0 * $s, 236.0 * $s, 236.0 * $s)
    $radius = 48.0 * $s
    $d = $radius * 2.0
    $path = New-Object System.Drawing.Drawing2D.GraphicsPath
    $path.AddArc($rect.X, $rect.Y, $d, $d, 180.0, 90.0)
    $path.AddArc($rect.Right - $d, $rect.Y, $d, $d, 270.0, 90.0)
    $path.AddArc($rect.Right - $d, $rect.Bottom - $d, $d, $d, 0.0, 90.0)
    $path.AddArc($rect.X, $rect.Bottom - $d, $d, $d, 90.0, 90.0)
    $path.CloseFigure()

    # Rich oceanic gradient
    $pStart = New-Object System.Drawing.PointF(0.0, 0.0)
    $pEnd = New-Object System.Drawing.PointF([float]$targetSize, [float]$targetSize)
    $cTop = [System.Drawing.Color]::FromArgb(255, 2, 62, 138)    # #023E8A
    $cBottom = [System.Drawing.Color]::FromArgb(255, 0, 119, 182) # #0077B6
    $brush = New-Object System.Drawing.Drawing2D.LinearGradientBrush($pStart, $pEnd, $cTop, $cBottom)
    $g.FillPath($brush, $path)

    # Glowing cyan rim
    $rimPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(200, 144, 224, 239), 5.0 * $s)
    $g.DrawPath($rimPen, $path)

    # 2. Orbital atomic rings (representing Science)
    $orbitPen1 = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(200, 56, 189, 248), 3.5 * $s)
    $state1 = $g.Save()
    $g.TranslateTransform(128.0 * $s, 138.0 * $s)
    $g.RotateTransform(35.0)
    $g.DrawEllipse($orbitPen1, -78.0 * $s, -26.0 * $s, 156.0 * $s, 52.0 * $s)
    $g.Restore($state1)

    $orbitPen2 = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(180, 173, 232, 244), 3.5 * $s)
    $state2 = $g.Save()
    $g.TranslateTransform(128.0 * $s, 138.0 * $s)
    $g.RotateTransform(-35.0)
    $g.DrawEllipse($orbitPen2, -78.0 * $s, -26.0 * $s, 156.0 * $s, 52.0 * $s)
    $g.Restore($state2)

    # 3. Graduation Mortarboard / Academic Cap
    $capBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 255, 255, 255))
    $pt1 = New-Object System.Drawing.PointF(128.0 * $s, 68.0 * $s)
    $pt2 = New-Object System.Drawing.PointF(192.0 * $s, 94.0 * $s)
    $pt3 = New-Object System.Drawing.PointF(128.0 * $s, 120.0 * $s)
    $pt4 = New-Object System.Drawing.PointF(64.0 * $s, 94.0 * $s)
    $g.FillPolygon($capBrush, [System.Drawing.PointF[]]@($pt1, $pt2, $pt3, $pt4))

    # Cap Skull base
    $base1 = New-Object System.Drawing.PointF(92.0 * $s, 108.0 * $s)
    $base2 = New-Object System.Drawing.PointF(164.0 * $s, 108.0 * $s)
    $base3 = New-Object System.Drawing.PointF(154.0 * $s, 130.0 * $s)
    $base4 = New-Object System.Drawing.PointF(102.0 * $s, 130.0 * $s)
    $g.FillPolygon($capBrush, [System.Drawing.PointF[]]@($base1, $base2, $base3, $base4))

    # Golden Tassel
    $tasselPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(255, 251, 191, 36), 3.5 * $s)
    $g.DrawLine($tasselPen, 128.0 * $s, 94.0 * $s, 190.0 * $s, 114.0 * $s)
    $g.DrawLine($tasselPen, 190.0 * $s, 114.0 * $s, 192.0 * $s, 136.0 * $s)
    $tasselBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 251, 191, 36))
    $g.FillEllipse($tasselBrush, 188.0 * $s, 134.0 * $s, 8.0 * $s, 12.0 * $s)

    # 4. Central Glowing Focus Core
    $coreBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 56, 189, 248))
    $g.FillEllipse($coreBrush, 119.0 * $s, 148.0 * $s, 18.0 * $s, 18.0 * $s)
    $innerCore = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 255, 255, 255))
    $g.FillEllipse($innerCore, 123.0 * $s, 152.0 * $s, 10.0 * $s, 10.0 * $s)

    # 5. Open Book base curve
    $bookPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(240, 255, 255, 255), 4.0 * $s)
    $g.DrawBezier(
        $bookPen,
        128.0 * $s, 202.0 * $s,
        110.0 * $s, 192.0 * $s,
        90.0 * $s, 194.0 * $s,
        68.0 * $s, 188.0 * $s
    )
    $g.DrawBezier(
        $bookPen,
        128.0 * $s, 202.0 * $s,
        146.0 * $s, 192.0 * $s,
        166.0 * $s, 194.0 * $s,
        188.0 * $s, 188.0 * $s
    )

    $g.Dispose()
    return $bmp
}

$icon512 = Create-StudyAppIcon 512
$icon512.Save("$PSScriptRoot\icon-512.png", [System.Drawing.Imaging.ImageFormat]::Png)

$icon192 = Create-StudyAppIcon 192
$icon192.Save("$PSScriptRoot\icon-192.png", [System.Drawing.Imaging.ImageFormat]::Png)

$icon = Create-StudyAppIcon 256
$icon.Save("$PSScriptRoot\icon.png", [System.Drawing.Imaging.ImageFormat]::Png)

# Save proper Windows .ICO file
$hIcon = $icon.GetHicon()
$icoObj = [System.Drawing.Icon]::FromHandle($hIcon)
$fs = New-Object System.IO.FileStream("$PSScriptRoot\app-icon.ico", [System.IO.FileMode]::Create)
$icoObj.Save($fs)
$fs.Close()

Write-Output "SUCCESS: Icon files generated in $PSScriptRoot"
