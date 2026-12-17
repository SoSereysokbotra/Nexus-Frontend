# Nexus-Data-Platform-Frontend

Before any edit, read [FRONTEND_STANDARDS.md](./FRONTEND_STANDARDS.md) and [docs/PLAN.md](./docs/PLAN.md).

Rules:
- Types come from `contracts/data-api-v1.yaml` via `pnpm generate:api`; never hand-type an API answer.
- Only `src/config/env.ts` reads `process.env`.
- All user-facing text lives in `src/messages/en.json`.
- Sample data comes from `mock-api/`, never from `src/`.
- Run `pnpm typecheck` and `pnpm build` before finishing.
