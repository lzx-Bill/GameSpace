<div align="center">
  <img src="apps/frontend/public/favicon.svg" width="72" alt="GameSpace logo" />

  # GameSpace

  **A playable, extensible open-source web arcade.**

  [Live demo](https://lzx-bill.github.io/GameSpace/) · [简体中文](README.zh-CN.md) · [Contributing](CONTRIBUTING.md)

  [![CI](https://github.com/lzx-Bill/GameSpace/actions/workflows/ci.yml/badge.svg)](https://github.com/lzx-Bill/GameSpace/actions/workflows/ci.yml)
  [![Demo](https://github.com/lzx-Bill/GameSpace/actions/workflows/pages.yml/badge.svg)](https://lzx-bill.github.io/GameSpace/)
  [![License: MIT](https://img.shields.io/badge/license-MIT-22d3ee.svg)](LICENSE)
</div>

![GameSpace arcade lobby](docs/assets/game-lobby.png)

## Why GameSpace?

- Play Snake, Tetris, and 2048 immediately—no account required.
- Sign in to automatically sync scores and gameplay history to the SQLite database.
- **Modular Game Plugin Architecture**: Add new browser games in minutes using `GameContainer` and `GameManifest`.
- **AI Agent Harness**: Built-in scaffolding tool (`npm run game:new`) and comprehensive doctor suite (`npm run doctor`).
- Run a typed React frontend and two Spring Boot services from one repository.

The GitHub Pages demo is guest-only. Account sync requires the backend services.

## Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, TypeScript, Vite, Zustand, Tailwind CSS |
| API | Java 17, Spring Boot 3.2, JWT, Spring Data JPA |
| Data | SQLite |
| Tooling & Harness | Scaffolding CLI, Project Doctor, Agent Rules & Skills |
| Quality | TypeScript build gate, Maven tests, GitHub Actions |

## Run locally

Requirements: Node.js 22+, Java 17+, Maven, and PowerShell.

```powershell
Copy-Item .env.example .env
[Convert]::ToBase64String([Security.Cryptography.RandomNumberGenerator]::GetBytes(32))
# Paste the output into JWT_SECRET in .env
./start-all.ps1
```

Open [http://localhost:3091](http://localhost:3091).
- Scaffold a new game: `npm run game:new -- --id <id> --name "<Game Name>"`
- Run health check & doctor: `npm run doctor`
- AI Agent guide: [AGENTS.md](AGENTS.md)

## Architecture

```text
Browser :3091
├── /auth, /api/projects, /api/users → API service :13091
└── /api/games                       → Games service :13092
                                             └── SQLite (data/gamespace.db)
```

The API service owns authentication, users, and projects. The Games service owns game records and validates the same JWT without trusting client-provided user IDs.

## Add a game

Start with [`docs/development/adding-new-game.md`](docs/development/adding-new-game.md) and the existing Snake/Tetris modules. Keep the first version playable as a guest; add backend persistence only when the game has data worth saving.

## Roadmap

- [x] Guest-playable Snake and Tetris
- [x] JWT-backed score history
- [x] CI and static live demo
- [ ] Public leaderboards
- [ ] Touch-first game controls
- [ ] A third community-built game

Contributions are welcome. Pick a [`good first issue`](https://github.com/lzx-Bill/GameSpace/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22) or read [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)
