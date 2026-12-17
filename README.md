# Nexus-Data-Platform-Frontend

Read-only website that shows what the Nexus data platform knows: is it healthy, and what its Gold datasets say.

## Run

```bash
pnpm install
cp .env.example .env.local
pnpm mock          # stand-in data server on http://localhost:8080
pnpm dev           # site on http://localhost:3000
```

## Checks

```bash
pnpm check         # typecheck + lint:rules + lint:eslint + tests
pnpm build
```

## Pages

`/`, `/pipelines`, `/pipelines/[runId]`, `/quality`, `/datasets`, `/datasets/[name]`, `/revenue`, `/claims`, `/overdue`, `/customers/[id]`, `/streaming` (version 2), `/styleguide` (dev only).
