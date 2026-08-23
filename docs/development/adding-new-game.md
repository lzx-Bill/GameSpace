# Adding a New Game

GameSpace uses a **Plugin-Registry Architecture** with automated scaffolding.

## 1. Automated Scaffolding (Recommended)

Run the scaffolding command:
```bash
npm run game:new -- --id flappy-bird --name "Flappy Bird" --category "街机"
```

This automatically:
- Creates `apps/frontend/src/features/games/{id}/`
- Generates `manifest.ts`, stores, and game component integrated with `GameContainer`
- Automatically registers the game into `apps/frontend/src/features/games/registry.ts` and routes (no manual route editing needed!)

## 2. Core Implementation

Implement your canvas/grid game logic inside `components/{PascalName}Game.tsx`.
When `isGameOver` is true, scores are automatically synced to SQLite via `useGameScoreSync` without writing any backend code.

If your game requires custom replay data or specialized tables, add a module under `apps/backend/src/modules/{gameName}/` and specify `customScoreSaver` in `manifest.ts`.

## 3. Verify

Run the Project Doctor verification:
```bash
npm run doctor
```
