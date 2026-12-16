# Template Project Instructions

This repository is a Copier template. `copier.yml` holds the questions; `template/` is what a
generated project contains. Files ending in `.jinja` are rendered; all others are copied
as they are. Keep Jinja to the few files that need the project's name, so `template/` stays a
working pnpm workspace that Dependabot and the tools can read.

## Verify

- `scripts/test-render.sh` renders the working tree (uncommitted changes included) and runs the
  generated project's `pnpm check`, Storybook build and `pnpm test:e2e`, then checks that a
  forbidden import fails `pnpm arch`. It needs `TEST_DATABASE_URL` naming a Postgres
  database whose name ends in `_test` and Playwright's Chromium with its system libraries. CI runs it on every pull request.
- After changing a `package.json`, `tokens.json` or `schema.ts`, run
  `scripts/refresh-generated.sh` to regenerate `pnpm-lock.yaml`, `tokens.css` and the
  migrations with their own tools. Never edit those files by hand.
- Screenshot baselines in `template/e2e/*-snapshots/` come from CI, whose fonts differ from a
  local machine. When the screenshot changes deliberately, download the `playwright` artifact
  of the failing run and commit its `*-actual.png` as the new baseline.

## Rules

- Pin exact versions. Use versions at least a day old (`minimumReleaseAge` in
  `template/pnpm-workspace.yaml`); never add exclusions.
- A change to the generated project's structure or rules updates `template/AGENTS.md.jinja`
  and `template/docs/architecture.md` in the same pull request.
- Record decisions, with reasons and rejected options, in `docs/decisions.md`.
- Release with an annotated tag `vMAJOR.MINOR.PATCH` on `main` after merging. Projects update
  with `copier update`, so a breaking change to the generated structure needs a major version
  and a note in the tag message on how to migrate.
