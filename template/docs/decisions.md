# Decisions

Each decision, why it was made, and what was rejected. The template's own decisions are in
the template-ts-fullstack repository's `docs/decisions.md`.

## Stack from the template

- Decision: React with Vite, Fastify, Zod contracts, Drizzle with Postgres, pnpm workspaces,
  Vitest, Playwright, Storybook, dependency-cruiser, as set up by the template.
- Why: see the template's decision log. Record changes to the stack here.

## A separate test database

- Decision: tests use `TEST_DATABASE_URL`, whose name must end in `_test`; `@app/db/testing`
  creates it on first use, migrates it and empties it. The end-to-end tests start their own
  API on it and never reuse a running `pnpm dev`.
- Why: tests empty their database, and a required check must never delete development data.
- Rejected: one database with a test-only schema (Drizzle's migrations assume one schema);
  emptying only rows that tests created (every new table would need its own cleanup).

## Fixed local ports

- Decision: the API listens on 127.0.0.1:3000 and the web app on 127.0.0.1:5173, set in
  `apps/api/src/server.ts` and `apps/web/vite.config.ts`.
- Why: the web app's proxy and the end-to-end tests need the same address; one fixed value
  cannot drift.
- Revisit: when the project gets a deployment, which sets its own host and port.
