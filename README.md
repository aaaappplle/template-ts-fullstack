# template-ts-fullstack

A [Copier](https://copier.readthedocs.io/) template for TypeScript full-stack web projects.
Every generated project starts with the same structure, tools and checks, so people and
coding agents build it the same way.

## What a project gets

- A pnpm workspace: `apps/web` (React with Vite), `apps/api` (Fastify), `packages/contracts`
  (Zod schemas shared by both, published as OpenAPI), `packages/db` (Postgres with Drizzle),
  and `packages/ui` (design tokens in the W3C format, components, Storybook).
- One example feature, notes, through every layer, as the pattern to copy.
- `pnpm check`: format, lint, typecheck, architecture rules (dependency-cruiser), token check,
  and unit and integration tests against a real Postgres. `pnpm test:e2e`: Playwright with a
  screenshot and an axe accessibility check.
- CI on GitHub Actions, Dependabot, and `AGENTS.md`, `docs/architecture.md`,
  `docs/decisions.md` and `docs/specs/` for people and agents.

The generated project's [README](template/README.md.jinja) explains how to run it.

## Use

Needs Copier 9.17 or later, Node.js 24, pnpm, and Docker or another Postgres.

```sh
copier copy gh:aaaappplle/template-ts-fullstack my-app
```

Copier uses the newest release tag. Later, inside the project, with a clean working tree:

```sh
copier update
```

It applies the template's changes since the project's version and marks conflicts like a
merge.

## Develop the template

See [AGENTS.md](AGENTS.md).
