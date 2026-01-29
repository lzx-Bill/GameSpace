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

$env:JAVA_HOME="C:\Program Files\Eclipse Adoptium\jdk-17.0.17.10-hotspot"
$env:Path="$env:JAVA_HOME\bin;$env:Path"
$env:MONGO_URI="mongodb://ciap_admin:ciap2026@192.168.31.233:27017/?authSource=admin"
$env:MONGO_DATABASE="gamespace"
$env:JWT_SECRET="f3Aqzqv1k5cGdV2YxNw8u4rHj9mQv7T0Zp1s2Xy3b4c="
$env:JWT_EXPIRES_MINUTES="120"
Set-Location "e:\AI\GamesSpace\apps\backend"
mvn spring-boot:run -pl games
