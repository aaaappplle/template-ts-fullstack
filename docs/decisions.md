# Decisions

Each decision, why it was made, what was rejected, and when to revisit it.

## 2026-12-16: Copier, in its own repository

- Decision: the golden path for TypeScript web projects is this Copier template, released
  with Git tags. Projects take later versions with `copier update`.
- Why: Copier can update existing projects, which keeps them on the golden path after the
  first render.
- Rejected: cookiecutter (no updates); a template folder inside the dotfiles repository
  (mixes product code with workstation configuration).

## 2026-12-16: Stack

- Decision: pnpm workspaces; React with Vite; Fastify; Zod contracts in a shared package,
  published as OpenAPI; Postgres with Drizzle and SQL migrations in Git; Vitest; Playwright
  with axe; Storybook; dependency-cruiser; ESLint with typescript-eslint; Prettier.
- Why: a separate API with shared contracts keeps the front end and back end apart while
  typing both from one schema. Features are vertical slices; dependency-cruiser enforces the
  layers, so agents cannot drift from them unnoticed.
- Rejected: Next.js for the whole app (ties the API to the UI framework); Prisma (its own
  schema language, where Drizzle keeps the schema in TypeScript).

## 2026-12-16: TypeScript 6.0, not 7

- Decision: TypeScript 6.0.3.
- Why: typescript-eslint 8.76 supports TypeScript below 6.1, and type-aware linting is part
  of `pnpm check`.
- Revisit: when typescript-eslint supports TypeScript 7.

## 2026-12-16: Day-old versions, no exclusions

- Decision: keep pnpm's `minimumReleaseAge` of one day, stated in
  `template/pnpm-workspace.yaml`, and pin versions old enough for it. Only esbuild may run an
  install script (`allowBuilds`).
- Why: a day's delay lets the registry pull a compromised release before a project installs
  it. pnpm itself added exclusions for too-new versions on the first install; they would
  have switched the protection off for exactly the newest packages.

## 2026-12-16: Fixed workspace names

- Decision: workspace packages are named `@app/*` and the root `workspace-root`, the same in
  every project; only the README, `AGENTS.md`, the page title and the answers file use the
  project's name.
- Why: `template/` stays a working pnpm workspace, so Dependabot updates it and its lockfile
  directly, and `copier update` conflicts stay small.

## 2026-12-16: Screenshot baselines from CI

- Decision: screenshot baselines are made by CI (`ubuntu-24.04` with Playwright's system
  libraries) and committed from the failing run's artifact.
- Why: fonts and rendering differ between a local machine and CI, so a local baseline fails
  in CI.
- Screenshots are compared only on Linux. Windows and macOS have no baseline and draw text
  differently, so they skip the comparison and run the other end-to-end checks; CI still
  compares on every pull request. WSL matched CI's baseline pixel for pixel.
- Rejected: running end-to-end tests in Playwright's Docker image locally (needs Docker on
  every machine); a second baseline per operating system (needs a CI job per system and
  doubles every visual update).
