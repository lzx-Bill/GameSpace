# 启动 Games 服务 - 紧急指南

## ⚠️ 关键问题
**端口 13092 没有服务运行！这就是 CORS 错误的根本原因！**

## 🚀 立即启动步骤

### 方法1：使用 IntelliJ IDEA（推荐）

1. **打开项目**
   ```
   打开 IntelliJ IDEA
   File → Open → 选择 E:\AI\GamesSpace
   ```

2. **配置 JDK**
   ```
   File → Project Structure → Project
   SDK: 选择 JDK 17
   Language Level: 17
   ```

3. **运行 GamesApplication**
   ```
   找到: apps/backend/games/src/main/java/com/gamespace/games/GamesApplication.java
   右键 → Run 'GamesApplication'
   
   或点击类中的绿色运行按钮
   ```

4. **验证启动**
   ```powershell
   # 控制台应该看到:
   Started GamesApplication in X.XXX seconds (process running on 13092)
   
   # 测试端口:
   Test-NetConnection -ComputerName localhost -Port 13092
   # 应该返回: True
   ```

### 方法2：使用 Maven（需要 mvnw）

```powershell
cd E:\AI\GamesSpace\apps\backend
$env:JAVA_HOME="C:\Program Files\Java\jdk-17"
.\mvnw.cmd spring-boot:run -pl games
```

## ✅ 启动成功标志

1. **控制台输出**
   ```
   c.g.games.GamesApplication           : Started GamesApplication
   Tomcat started on port(s): 13092 (http)
   ```

2. **端口检查**
   ```powershell
   netstat -ano | findstr "13092"
   # 应该显示 LISTENING
   ```

3. **健康检查**
   ```powershell
   curl http://localhost:13092/api/games/snake/records
   # 应该返回 401 (需要登录) 而不是连接失败
   ```

## 🔧 启动后操作

1. **刷新前端页面**（端口 5173）
2. **登录游戏账号**
3. **玩一局贪吃蛇死亡后**
4. **打开浏览器控制台 Network 面板**
5. **应该看到 POST http://localhost:13092/api/games/snake/records 返回 201**

## 🐛 如果还是失败

1. **确认 MongoDB 运行**
   ```powershell
   docker ps | findstr mongo
   ```

2. **检查 application.yml**
   ```
   apps/backend/games/src/main/resources/application.yml
   确认 port: 13092
   ```

3. **查看后端日志**
   ```
   查找 "CORS" 或 "Access-Control" 关键字
   ```

---

**现在立即启动 games 服务，这是解决 CORS 问题的前提！**
