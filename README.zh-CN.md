<div align="center">
  <img src="apps/frontend/public/favicon.svg" width="72" alt="GameSpace logo" />

  # GameSpace

  **打开浏览器即可玩的可扩展开源游戏大厅。**

  [在线试玩](https://lzx-bill.github.io/GameSpace/) · [English](README.md) · [贡献指南](CONTRIBUTING.md)
</div>

![GameSpace 游戏大厅](docs/assets/game-lobby.png)

## 项目特点

- 无需账号即可试玩贪吃蛇和俄罗斯方块。
- 登录后通过 Spring Boot API 同步贪吃蛇成绩与历史记录。
- 使用清晰的前端功能模块快速接入新游戏。
- React + TypeScript 前端、Java 17 后端、SQLite (JPA) 数据库。

GitHub Pages 仅提供游客试玩；账号和成绩同步需要本地后端服务。

## 本地启动

需要 Node.js 22+、Java 17+、Maven 和 PowerShell（无需额外安装或运行数据库服务）。

```powershell
Copy-Item .env.example .env
[Convert]::ToBase64String([Security.Cryptography.RandomNumberGenerator]::GetBytes(32))
# 将输出填写到 .env 的 JWT_SECRET
./start-all.ps1
```

浏览器打开 [http://localhost:3091](http://localhost:3091)。新增游戏请阅读 [`docs/development/adding-new-game.md`](docs/development/adding-new-game.md)，参与贡献请阅读 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 路线图

- [x] 游客可玩的贪吃蛇和俄罗斯方块
- [x] JWT 成绩记录
- [x] CI 与在线静态 Demo
- [ ] 公共排行榜
- [ ] 移动端触控优化
- [ ] 第一款社区贡献游戏

## 许可证

[MIT](LICENSE)
