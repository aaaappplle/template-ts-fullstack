#!/usr/bin/env bash
# Renders the template, including uncommitted changes, into a new folder and runs every check
# of the generated project there.
#
# Usage: scripts/test-render.sh [DEST]
# Needs: copier, pnpm, Node.js 24, and TEST_DATABASE_URL naming a Postgres database whose name
# ends in _test (the tests create it if missing, and empty it).
# The end-to-end step needs Playwright's Chromium and its system libraries
# (`pnpm exec playwright install --with-deps chromium`).
set -euo pipefail

root=$(cd "$(dirname "$0")/.." && pwd)
dest=${1:-$(mktemp -d)/demo}

if [[ -z "${TEST_DATABASE_URL:-}" ]]; then
  echo "TEST_DATABASE_URL is not set; see the template's .env.example." >&2
  exit 1
fi

copier copy --defaults --vcs-ref HEAD --data project_name=demo "$root" "$dest"
cd "$dest"

pnpm install --frozen-lockfile
pnpm check

# The architecture rules must catch a forbidden import: the web app may not use the database.
app=apps/web/src/App.tsx
cp "$app" "$app.orig"
printf 'import "@app/db";\n' >>"$app"
if arch_output=$(pnpm arch 2>&1); then
  echo "pnpm arch accepted a forbidden import from apps/web into packages/db." >&2
  exit 1
fi
mv "$app.orig" "$app"
if ! grep -q "web-talks-to-api-over-http" <<<"$arch_output"; then
  echo "pnpm arch failed, but not on the web-talks-to-api-over-http rule:" >&2
  echo "$arch_output" >&2
  exit 1
fi

pnpm --filter @app/ui build-storybook
# Build output must not trip the architecture rules.
pnpm arch
pnpm test:e2e

echo "All checks passed in $dest"
