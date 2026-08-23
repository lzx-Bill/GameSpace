# Architecture Overview

GameSpace is a lightweight, extensible full-stack web arcade built with an isomorphic TypeScript stack.

- **Backend**: Node.js 20+ + TypeScript + Hono + better-sqlite3 (Port: 13091)
- **Frontend**: React 18 + Vite + TypeScript + Tailwind CSS + Zustand (Port: 3091)
- **Database**: SQLite (Shared `data/gamespace.db` with WAL mode)
- **Game Engine**: Plugin-Registry Architecture with unified `GameContainer` and dynamic routing
