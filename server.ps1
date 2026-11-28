# Lightweight Local PWA Web Server for HSC Science Study Tracker
# Serves the app locally on http://localhost:8080 so Chrome and Edge show the native 'Install App' icon

$port = 8080
$appDir = $PSScriptRoot
if (-not $appDir) { $appDir = (Get-Location).Path }

$mimeTypes = @{
    '.html' = 'text/html; charset=utf-8'
    '.css'  = 'text/css; charset=utf-8'
    '.js'   = 'application/javascript; charset=utf-8'
    '.json' = 'application/json; charset=utf-8'
    '.png'  = 'image/png'
    '.ico'  = 'image/x-icon'
    '.svg'  = 'image/svg+xml'
}

$listener = New-Object System.Net.HttpListener
$prefix = "http://localhost:$port/"
$listener.Prefixes.Add($prefix)

try {
    $listener.Start()
} catch {
    $port = 8088
    $listener = New-Object System.Net.HttpListener
    $prefix = "http://localhost:$port/"
    $listener.Prefixes.Add($prefix)
    $listener.Start()
}

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host " HSC Science Study Tracker - Offline PWA Server Running! " -ForegroundColor Green
Write-Host " Serving at: $prefix" -ForegroundColor Yellow
Write-Host " Open this URL in Chrome or Edge to see the 'Install' icon!" -ForegroundColor Cyan
Write-Host " Press Ctrl+C in this window anytime to stop the server.   " -ForegroundColor Gray
Write-Host "==========================================================" -ForegroundColor Cyan

# Launch browser to localhost
Start-Process $prefix

while ($listener.IsListening) {
    try {
        $context = $listener.GetContext()
        $request = $context.Request
        $response = $context.Response

        $relPath = $request.Url.LocalPath.TrimStart('/')
        if (-not $relPath -or $relPath -eq '') {
            $relPath = 'index.html'
        }

        $filePath = Join-Path $appDir $relPath

        if (Test-Path $filePath -PathType Leaf) {
            $ext = [System.IO.Path]::GetExtension($filePath).ToLower()
            $mime = $mimeTypes[$ext]
            if (-not $mime) { $mime = 'application/octet-stream' }

            $bytes = [System.IO.File]::ReadAllBytes($filePath)
            $response.ContentType = $mime
            $response.ContentLength64 = $bytes.Length
            $response.StatusCode = 200
            $response.OutputStream.Write($bytes, 0, $bytes.Length)
        } else {
            $response.StatusCode = 404
            $errBytes = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found")
            $response.OutputStream.Write($errBytes, 0, $errBytes.Length)
        }
        $response.Close()
    } catch {
        # Listener stopped or interrupted
        break
    }
}
