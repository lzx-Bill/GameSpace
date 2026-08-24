<div align="center">
  <img src="apps/frontend/public/favicon.svg" width="72" alt="GameSpace logo" />

  # GameSpace

  **打开浏览器即可玩的可扩展开源游戏大厅。**

  [在线试玩](https://lzx-bill.github.io/GameSpace/) · [English](README.md) · [贡献指南](CONTRIBUTING.md)
</div>

![GameSpace 游戏大厅](docs/assets/game-lobby.png)

## 项目特点

- 无需账号即可畅玩**贪吃蛇**、**俄罗斯方块**、**2048**、**Flappy Bird**、**数独**、**别踩白块**、**推箱子**与**吃豆人**等 8 款经典街机游戏。
- 登录后通过高性能 TypeScript API 自动将战绩与历史记录同步至 SQLite 档案。
- **模块化游戏插件体系 (Plugin Architecture)**：通过统一的 `GameContainer` 与 `GameManifest` 极速接入新游戏。
- **全栈 TypeScript 极速架构**：Hono + better-sqlite3 模块化单体，内存占用极低，毫秒级启动。
- **AI Agent 开发 Harness**：内置自动化脚手架 (`npm run game:new`) 与一键体检门禁 (`npm run doctor`)。
- React + TypeScript + Tailwind 前端，SQLite 高性能数据库。

GitHub Pages 仅提供游客试玩；账号和成绩同步需要本地后端服务。

## 本地启动

只需 Node.js 20+（无需额外安装 Java、Maven 或外部数据库服务）。

```powershell
Copy-Item .env.example .env
./start-all.ps1
```

浏览器打开 [http://localhost:3091](http://localhost:3091)。
- 新增游戏命令：`npm run game:new -- --id <id> --name "<游戏名称>"`
- 项目体检诊断：`npm run doctor`
- Agent 工作指南：阅读 [AGENTS.md](AGENTS.md)
- 参与贡献请阅读 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 路线图

- [x] 游客可玩的贪吃蛇和俄罗斯方块
- [x] JWT 成绩记录
- [x] CI 与在线静态 Demo
- [ ] 公共排行榜
- [ ] 移动端触控优化
- [ ] 第一款社区贡献游戏

## 许可证

[MIT](LICENSE)
