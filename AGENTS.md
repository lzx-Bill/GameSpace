# GameSpace AI Agent Guide (AGENTS.md)

Welcome to **GameSpace**, a modular, extensible open-source web arcade. This file provides AI Agents and human developers with essential instructions, architectural guidelines, and automation tools.

---

## 1. Quick Navigation & Commands

| Task | Command | Description |
| :--- | :--- | :--- |
| **System Diagnosis & Doctor** | `npm run doctor` | Run full lint, typecheck, build, test, and DB check |
| **Scaffold New Game** | `npm run game:new -- --id <id> --name "<name>"` | Auto-generate modular game template and register into registry |
| **Frontend Dev Server** | `npm run dev` | Start Vite dev server on `http://localhost:3091` |
| **Full Stack Start** | `powershell ./start-all.ps1` | Start Gateway (13091), Games (13092), and Frontend (3091) |
| **Backend Maven Test** | `mvn test` (in `apps/backend`) | Run Spring Boot & SQLite JPA unit tests |

---

## 2. Project Architecture

```text
GameSpace/
├── .agents/                          # AI Agent Rules & Skills
│   ├── rules/game-architecture.md    # Architectural invariants & plugin specs
│   └── skills/game-creator/SKILL.md  # Step-by-step game implementation workflow
├── apps/
│   ├── frontend/                     # React 18 + TypeScript + Vite + Zustand + Tailwind
│   │   └── src/features/games/
│   │       ├── framework/            # GameContainer, types, useGameScoreSync
│   │       ├── registry.ts           # Central Game Manifest Registry & Dynamic Routes
│   │       └── [game-id]/            # Individual game plugin implementations
│   └── backend/                      # Java 17 + Spring Boot 3.2 + SQLite (JPA)
│       ├── api-gateway/              # Auth, Users, Projects (Port: 13091)
│       └── games/                    # Generic & Game-specific stats and records (Port: 13092)
├── data/gamespace.db                 # Shared SQLite database file
└── scripts/
    ├── scaffold-game.mjs             # Game generator tool
    └── verify-project.mjs            # Agent Doctor Harness verification tool
```

---

## 3. Mandatory Agent Invariants

1. **Never edit `routes.tsx` manually for new games**: All game routes are dynamically generated from `apps/frontend/src/features/games/registry.ts`.
2. **Use `GameContainer`**: Do not write bespoke Headers, Pause modals, Particle backgrounds, or Game Over modals for new games. Use `GameContainer` from `features/games/framework`.
3. **Always Run `npm run doctor`**: Before completing your turn or committing changes, execute `npm run doctor` to ensure 100% clean builds and tests across both frontend and backend.
4. **Database Conventions**: The project uses SQLite (Spring Data JPA). Do not add MongoDB dependencies or external DB service requirements.
