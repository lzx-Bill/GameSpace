# 测试个人中心 API

Write-Host "=== 测试个人中心 API ===" -ForegroundColor Cyan

# 1. 登录获取 token
Write-Host "`n1. 登录获取 token..." -ForegroundColor Yellow
$loginResponse = Invoke-RestMethod -Uri "http://localhost:13091/auth/login" -Method POST -Headers @{"Content-Type"="application/json"} -Body '{"username":"test","password":"123456"}'
$token = $loginResponse.token
Write-Host "✓ 登录成功" -ForegroundColor Green

# 2. 获取用户信息
Write-Host "`n2. 获取用户信息..." -ForegroundColor Yellow
$profile = Invoke-RestMethod -Uri "http://localhost:13092/api/users/profile" -Headers @{"Authorization"="Bearer $token"}
Write-Host "✓ 获取成功: $($profile.username)" -ForegroundColor Green

# 3. 更新用户信息
Write-Host "`n3. 更新用户信息..." -ForegroundColor Yellow
$body = '{"nickname":"测试昵称","bio":"这是测试简介","avatar":"https://example.com/avatar.png"}'
$updated = Invoke-RestMethod -Uri "http://localhost:13092/api/users/profile" -Method PUT -Headers @{"Authorization"="Bearer $token";"Content-Type"="application/json"} -Body $body
Write-Host "✓ 更新成功: $($updated.nickname)" -ForegroundColor Green

# 4. 获取游戏统计
Write-Host "`n4. 获取游戏统计..." -ForegroundColor Yellow
$stats = Invoke-RestMethod -Uri "http://localhost:13092/api/games/stats" -Headers @{"Authorization"="Bearer $token"}
Write-Host "✓ 总游戏次数: $($stats.totalGamesPlayed)" -ForegroundColor Green

# 5. 获取玩过的游戏
Write-Host "`n5. 获取玩过的游戏..." -ForegroundColor Yellow
$games = Invoke-RestMethod -Uri "http://localhost:13092/api/games/played" -Headers @{"Authorization"="Bearer $token"}
Write-Host "✓ 玩过 $($games.Length) 款游戏" -ForegroundColor Green

Write-Host "`n=== 测试完成 ===" -ForegroundColor Cyan
