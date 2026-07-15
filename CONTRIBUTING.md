# Contributing to GameSpace

Thanks for helping build a small, friendly web arcade.

## Start locally

1. Copy `.env.example` to `.env` and replace `JWT_SECRET`.
2. Start MongoDB.
3. Run `./start-all.ps1`, or start the two Spring Boot services and Vite separately.

## Before opening a pull request

```bash
cd apps/frontend && npm ci && npm run build
cd ../backend && mvn test
```

Keep pull requests focused. New games should follow [`docs/development/adding-new-game.md`](docs/development/adding-new-game.md), work without login, and avoid new dependencies unless the browser platform cannot cover the need.

Look for issues labelled `good first issue` if this is your first contribution.
