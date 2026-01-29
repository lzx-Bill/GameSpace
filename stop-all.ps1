# 停止所有 GamesSpace 服务

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "停止 GamesSpace 所有服务" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# 定义需要停止的端口
$ports = @(13091, 13092, 3091)
$portNames = @{
    13091 = "API Gateway"
    13092 = "Games Service"
    3091 = "Frontend"
}

# 停止占用指定端口的进程
function Stop-ProcessOnPort {
    param([int]$Port)
    
    $serviceName = $portNames[$Port]
    Write-Host "检查端口 $Port ($serviceName)..." -ForegroundColor Yellow
    
    $connections = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
    
    if ($connections) {
        foreach ($conn in $connections) {
            $process = Get-Process -Id $conn.OwningProcess -ErrorAction SilentlyContinue
            if ($process) {
                Write-Host "  发现进程: $($process.ProcessName) (PID: $($process.Id))" -ForegroundColor Gray
                try {
                    Stop-Process -Id $process.Id -Force
                    Write-Host "  ✓ 已停止" -ForegroundColor Green
                } catch {
                    Write-Host "  ✗ 停止失败: $_" -ForegroundColor Red
                }
            }
        }
    } else {
        Write-Host "  端口未被占用" -ForegroundColor Gray
    }
    Write-Host ""
}

# 停止所有服务
foreach ($port in $ports) {
    Stop-ProcessOnPort -Port $port
}

# 额外检查并停止 Maven 和 Node 进程
Write-Host "检查其他相关进程..." -ForegroundColor Yellow

# 停止 Maven 进程（可能在后台运行）
$mavenProcesses = Get-Process -Name "java" -ErrorAction SilentlyContinue | Where-Object {
    $_.CommandLine -like "*maven*" -or $_.CommandLine -like "*spring-boot*"
}
if ($mavenProcesses) {
    Write-Host "  发现 Maven/Spring Boot 进程:" -ForegroundColor Gray
    foreach ($proc in $mavenProcesses) {
        Write-Host "    PID: $($proc.Id)" -ForegroundColor Gray
        try {
            Stop-Process -Id $proc.Id -Force
            Write-Host "    ✓ 已停止" -ForegroundColor Green
        } catch {
            Write-Host "    ✗ 停止失败" -ForegroundColor Red
        }
    }
} else {
    Write-Host "  未发现相关进程" -ForegroundColor Gray
}
Write-Host ""

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "所有服务已停止" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
