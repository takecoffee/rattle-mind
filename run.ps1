# Builds the server if needed, starts it in WSL, and opens the browser. Ctrl+C stops it.
param([int]$Port = 4870, [string]$Distro = 'Ubuntu-24.04', [switch]$NoBrowser)
Set-Location $PSScriptRoot
wsl.exe -d $Distro -- bash ./build.sh
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
if (-not $NoBrowser) {
    Start-Job { param($Port) for ($i = 0; $i -lt 50; $i++) { try { (New-Object Net.Sockets.TcpClient('127.0.0.1', $Port)).Close(); Start-Process "http://localhost:$Port"; break } catch { Start-Sleep -Milliseconds 200 } } } -ArgumentList $Port | Out-Null
}
wsl.exe -d $Distro -- ./build/rattle-mind $Port data web
