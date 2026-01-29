# Frontend Startup Script
# Port: 3091

$port = 3091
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

Write-Host "Starting Frontend (Port 3091)..." -ForegroundColor Cyan
Write-Host ""

Set-Location "e:\AI\GamesSpace\apps\frontend"
npm install
npm run dev
