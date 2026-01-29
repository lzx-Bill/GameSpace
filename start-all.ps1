# GamesSpace - 启动所有服务
# 此脚本会检查端口占用，启动服务并验证启动状态

$ErrorActionPreference = "Stop"

# 定义服务配置
$services = @(
    @{
        Name = "API Gateway"
        Port = 13091
        Script = "start-backend.ps1"
    },
    @{
        Name = "Games Service"
        Port = 13092
        Script = "start-games.ps1"
    },
    @{
        Name = "Frontend"
        Port = 3091
        Script = "start-frontend.ps1"
    }
)

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "GamesSpace - 启动所有服务" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# 步骤 1: 检查端口占用
Write-Host "[步骤 1/3] 检查端口占用情况..." -ForegroundColor Yellow
Write-Host ""

$occupiedPorts = @()
foreach ($service in $services) {
    $port = $service.Port
    $name = $service.Name
    $connections = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
    
    if ($connections) {
        $process = Get-Process -Id $connections[0].OwningProcess -ErrorAction SilentlyContinue
        if ($process) {
            Write-Host "  X 端口 $port ($name) 已被占用" -ForegroundColor Red
            Write-Host "    进程: $($process.ProcessName) (PID: $($process.Id))" -ForegroundColor Gray
            $occupiedPorts += @{
                Port = $port
                Name = $name
                ProcessName = $process.ProcessName
                ProcessId = $process.Id
            }
        }
    } else {
        Write-Host "  OK 端口 $port ($name) 空闲" -ForegroundColor Green
    }
}

Write-Host ""

# 如果有端口被占用，提示用户并停止
if ($occupiedPorts.Count -gt 0) {
    Write-Host "发现 $($occupiedPorts.Count) 个端口被占用!" -ForegroundColor Red
    Write-Host ""
    Write-Host "请选择操作:" -ForegroundColor Yellow
    Write-Host "  1. 自动停止占用端口的进程并继续" -ForegroundColor Gray
    Write-Host "  2. 取消启动" -ForegroundColor Gray
    Write-Host ""
    
    $choice = Read-Host "请输入选项 (1/2)"
    
    if ($choice -eq "1") {
        Write-Host ""
        Write-Host "正在停止占用端口的进程..." -ForegroundColor Yellow
        foreach ($occupied in $occupiedPorts) {
            try {
                Stop-Process -Id $occupied.ProcessId -Force -ErrorAction Stop
                Write-Host "  OK 已停止: $($occupied.ProcessName) (PID: $($occupied.ProcessId))" -ForegroundColor Green
            } catch {
                Write-Host "  X 无法停止: $($occupied.ProcessName) (PID: $($occupied.ProcessId))" -ForegroundColor Red
                Write-Host "    错误: $_" -ForegroundColor Gray
            }
        }
        Write-Host ""
        Write-Host "等待 3 秒..." -ForegroundColor Gray
        Start-Sleep -Seconds 3
    } else {
        Write-Host ""
        Write-Host "启动已取消。" -ForegroundColor Yellow
        Write-Host "您可以运行 .\stop-all.ps1 来停止所有服务。" -ForegroundColor Gray
        exit 0
    }
}

# 步骤 2: 启动所有服务
Write-Host "[步骤 2/3] 启动服务..." -ForegroundColor Yellow
Write-Host ""

$startedProcesses = @()

foreach ($service in $services) {
    Write-Host "  启动 $($service.Name) (端口 $($service.Port))..." -ForegroundColor Cyan
    
    $scriptPath = Join-Path $PSScriptRoot $service.Script
    try {
        $process = Start-Process powershell -ArgumentList "-NoExit", "-File", "`"$scriptPath`"" -PassThru
        $startedProcesses += @{
            Service = $service
            Process = $process
        }
        Write-Host "    进程 PID: $($process.Id)" -ForegroundColor Gray
    } catch {
        Write-Host "    X 启动失败: $_" -ForegroundColor Red
    }
    
    # 等待一段时间让服务启动
    if ($service.Name -ne "Frontend") {
        Write-Host "    等待 8 秒..." -ForegroundColor Gray
        Start-Sleep -Seconds 8
    }
}

Write-Host ""
Write-Host "  等待 10 秒让 Frontend 完成启动..." -ForegroundColor Gray
Start-Sleep -Seconds 10

# 步骤 3: 验证服务启动状态
Write-Host ""
Write-Host "[步骤 3/3] 验证服务状态..." -ForegroundColor Yellow
Write-Host ""

$successCount = 0
$failCount = 0
$results = @()

foreach ($service in $services) {
    $port = $service.Port
    $name = $service.Name
    
    $connections = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
    
    if ($connections) {
        $process = Get-Process -Id $connections[0].OwningProcess -ErrorAction SilentlyContinue
        Write-Host "  OK $name (端口 $port)" -ForegroundColor Green
        Write-Host "    进程: $($process.ProcessName) (PID: $($process.Id))" -ForegroundColor Gray
        $successCount++
        $results += @{
            Name = $name
            Port = $port
            Status = "成功"
            Success = $true
        }
    } else {
        Write-Host "  X $name (端口 $port) - 未检测到监听" -ForegroundColor Red
        $failCount++
        $results += @{
            Name = $name
            Port = $port
            Status = "失败"
            Success = $false
        }
    }
}

# 显示最终结果
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "启动结果汇总" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

foreach ($result in $results) {
    $status = if ($result.Success) { "OK" } else { "X" }
    $color = if ($result.Success) { "Green" } else { "Red" }
    Write-Host "  ${status} $($result.Name) ($($result.Port)): $($result.Status)" -ForegroundColor $color
}

Write-Host ""
Write-Host "成功: $successCount / $($services.Count)" -ForegroundColor $(if ($successCount -eq $services.Count) { "Green" } else { "Yellow" })

if ($failCount -gt 0) {
    Write-Host ""
    Write-Host "故障排查:" -ForegroundColor Yellow
    Write-Host "  1. 检查各个服务窗口的错误日志" -ForegroundColor Gray
    Write-Host "  2. 确认 MongoDB 正在运行: docker-compose up -d mongo" -ForegroundColor Gray
    Write-Host "  3. 查看详细文档: PORT_CONFLICT_FIX.md" -ForegroundColor Gray
    Write-Host "  4. 运行 .\stop-all.ps1 停止所有服务后重试" -ForegroundColor Gray
}

Write-Host ""
if ($successCount -eq $services.Count) {
    Write-Host "服务地址:" -ForegroundColor Yellow
    Write-Host "  - Frontend:      http://localhost:3091" -ForegroundColor Gray
    Write-Host "  - API Gateway:   http://localhost:13091" -ForegroundColor Gray
    Write-Host "  - Games Service: http://localhost:13092" -ForegroundColor Gray
    Write-Host ""
    Write-Host "所有服务启动成功!" -ForegroundColor Green
} else {
    Write-Host "部分服务启动失败，请查看上面的错误信息。" -ForegroundColor Red
}

Write-Host ""
Write-Host "要停止所有服务，请运行: .\stop-all.ps1" -ForegroundColor Cyan
Write-Host ""
