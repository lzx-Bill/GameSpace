# Games Service Startup Script
# Port: 13092

$port = 13092
Write-Host "Checking port $port..." -ForegroundColor Yellow

$connections = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
if ($connections) {
    Write-Host "Port $port is occupied, stopping process..." -ForegroundColor Yellow
    foreach ($conn in $connections) {
        $process = Get-Process -Id $conn.OwningProcess -ErrorAction SilentlyContinue
        if ($process) {
            Write-Host "  Stopping: $($process.ProcessName) (PID: $($process.Id))" -ForegroundColor Gray
            Stop-Process -Id $process.Id -Force -ErrorAction SilentlyContinue
        }
    }
    Start-Sleep -Seconds 2
    Write-Host "Port cleared" -ForegroundColor Green
}

Write-Host "Starting Games Service (Port 13092)..." -ForegroundColor Cyan
Write-Host ""

. "$PSScriptRoot\scripts\load-env.ps1"
Set-Location "$PSScriptRoot\apps\backend"
mvn spring-boot:run -pl games
