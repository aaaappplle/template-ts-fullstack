# Architecture

## Containers

```text
Browser ──HTTP──▶ apps/web (React, Vite) ──/api──▶ apps/api (Fastify) ──SQL──▶ Postgres
                         │                                 │
                         └──── packages/contracts ◀────────┘   (shared Zod schemas)
```

- `apps/web` renders the UI with components from `packages/ui` and calls the API through
  each feature's `*.api.ts`, which parses every response with the contract's schema.
- `apps/api` validates requests and responses against the same schemas and publishes them
  as OpenAPI at `/api/openapi.json`.
- `packages/db` owns the Drizzle schema, the client and the migrations.

## Inside a feature

Code is grouped by feature (vertical slices), not by technical layer. In the API:

| File              | Does                                                     | May use                    |
| ----------------- | -------------------------------------------------------- | -------------------------- |
| `*.routes.ts`     | HTTP: paths, status codes, schemas                       | the service                |
| `*.service.ts`    | Business rules; throws `DomainError` (answered with 400) | the repository's interface |
| `*.repository.ts` | Database queries; maps rows to contract types            | `@app/db`, Drizzle         |

Services depend on the repository's interface, so their tests use a fake repository
(`notes.service.test.ts`), while route tests run against a real database
(`notes.routes.test.ts`). Tests use their own database, `TEST_DATABASE_URL`, which
`@app/db/testing` creates, migrates and empties; it refuses a database whose name does not end
in `_test`.

## Enforced rules

`pnpm arch` runs dependency-cruiser with the rules in `.dependency-cruiser.cjs`:

- No circular imports.
- The web app never imports the API or the database package.
- The API never imports browser code.
- Packages never import apps; `contracts` and `ui` import no other workspace package.
- A feature never imports another feature; shared code goes to `src/shared/`.
- In an API feature, only `*.repository.ts` uses the database at runtime.
- Shipped code never imports a development-only package.

## Tests

| Kind                                   | Tool                          | Where                                      |
| -------------------------------------- | ----------------------------- | ------------------------------------------ |
| Unit                                   | Vitest                        | `*.test.ts` beside the code                |
| Integration                            | Vitest, real Postgres         | `apps/api/src/features/*/*.routes.test.ts` |
| End to end, screenshots, accessibility | Playwright, axe               | `e2e/`                                     |
| Component states                       | Storybook with the a11y addon | `packages/ui/src/*.stories.tsx`            |
