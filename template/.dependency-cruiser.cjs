// Architecture rules, checked by `pnpm arch`. Each rule's comment says why it exists;
// docs/architecture.md explains the layers.
/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: "no-circular",
      severity: "error",
      comment: "Circular imports hide the real direction of a dependency.",
      from: {},
      to: { circular: true },
    },
    {
      name: "web-talks-to-api-over-http",
      severity: "error",
      comment: "The web app reaches the server only through the HTTP API and the shared contracts.",
      from: { path: "^apps/web/" },
      to: { path: "^(apps/api|packages/db)/" },
    },
    {
      name: "api-has-no-ui",
      severity: "error",
      comment: "The API never imports browser code.",
      from: { path: "^apps/api/" },
      to: { path: "^(apps/web|packages/ui)/" },
    },
    {
      name: "packages-do-not-import-apps",
      severity: "error",
      comment: "Packages are shared by apps, so they must not depend on one.",
      from: { path: "^packages/" },
      to: { path: "^apps/" },
    },
    {
      name: "contracts-and-ui-stand-alone",
      severity: "error",
      comment:
        "Contracts and UI are used on both sides, so they import no other workspace package.",
      from: { path: "^packages/(contracts|ui)/" },
      to: { path: "^packages/", pathNot: "^packages/$1/" },
    },
    {
      name: "features-stay-separate",
      severity: "error",
      comment: "A feature does not reach into another feature. Move what both need to src/shared/.",
      from: { path: "^apps/([^/]+)/src/features/([^/]+)/" },
      to: { path: "^apps/$1/src/features/", pathNot: "^apps/$1/src/features/$2/" },
    },
    {
      name: "only-repositories-touch-the-database",
      severity: "error",
      comment:
        "In a feature, only *.repository.ts uses the database at runtime; routes and services go through it.",
      from: {
        path: "^apps/api/src/features/",
        pathNot: "\\.(repository|test)\\.ts$",
      },
      to: { path: "^packages/db/|/drizzle-orm/", dependencyTypesNot: ["type-only"] },
    },
    {
      name: "no-dev-dependencies-in-app-code",
      severity: "error",
      comment: "Code that ships must not need a development-only package.",
      from: {
        path: "^(apps|packages)/[^/]+/src/",
        pathNot: "\\.(test|stories)\\.tsx?$|/src/test/",
      },
      to: { dependencyTypes: ["npm-dev"], dependencyTypesNot: ["type-only"] },
    },
  ],
  options: {
    doNotFollow: { path: "node_modules" },
    // Build output is not source code.
    exclude: { path: "(^|/)(dist|storybook-static|playwright-report|test-results)/" },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: "tsconfig.base.json" },
    enhancedResolveOptions: {
      exportsFields: ["exports"],
      conditionNames: ["import", "require", "node", "default", "types"],
      extensions: [".ts", ".tsx", ".js", ".cjs", ".json"],
    },
  },
};
