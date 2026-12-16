#!/usr/bin/env bash
# Regenerates the template's generated files with their own tools, in a rendered project,
# and copies them back: pnpm-lock.yaml, packages/ui/src/tokens.css and packages/db/migrations/.
# Screenshot baselines come from CI instead (see AGENTS.md).
#
# Run it after changing a package.json, tokens.json or schema.ts. Needs copier and pnpm.
set -euo pipefail

root=$(cd "$(dirname "$0")/.." && pwd)
dest=$(mktemp -d)/demo

copier copy --defaults --vcs-ref HEAD --data project_name=demo "$root" "$dest"
cd "$dest"

pnpm install
pnpm --filter @app/ui tokens:build
pnpm db:generate

cp pnpm-lock.yaml "$root/template/pnpm-lock.yaml"
cp packages/ui/src/tokens.css "$root/template/packages/ui/src/tokens.css"
rm -rf "$root/template/packages/db/migrations"
cp -r packages/db/migrations "$root/template/packages/db/migrations"

echo "Generated files refreshed from $dest. Review the diff, then run scripts/test-render.sh."
