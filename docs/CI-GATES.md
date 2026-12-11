# CI checks

The [CI workflow](../.github/workflows/ci.yml) defines the jobs below for pushes and pull requests targeting `main` or `master` and for manual runs. The aggregate job is named **All Blocking Gates Pass**. Repository settings determine which status checks a branch requires.

| Job | What contributes to the result |
| --- | --- |
| **Build & Test** | `npm ci`, Prisma validation and generation, `typecheck:ci`, lint, production build, bundle-size check, critical tests, and the full `npm test` command run in sequence. A failed full unit-test step fails this job. The additional coverage run is advisory. |
| **Secret Scan** | Gitleaks uses the committed scan configuration. |
| **A11y Gate (axe-core)** | After the build, Playwright checks the built SPA served by Vite preview. |
| **All Blocking Gates Pass** | Checks the results of all three jobs above. |
| **API Smoke (Wrangler, advisory)** | Exercises Pages liveness after the build. It runs outside the aggregate job. |

The CI TypeScript check uses a selected set of critical paths. `npm run typecheck` uses the production configuration, and `npm run typecheck:all` uses the root configuration. The bundle-size script defines the current budgets. [CI TypeScript scope](../tsconfig.ci.json) · [Production scope](../tsconfig.production.json) · [Bundle budgets](../scripts/check-bundle-size.mjs)

Use the [local runbook](../LOCAL_DEVELOPMENT.md) for the authenticated study smoke. The [deployment workflow](../.github/workflows/deploy.yml) is separate and may apply database migrations as part of a release. The [deployment checklist](../DEPLOYMENT_CHECKLIST.md) covers release verification.

[Previous version of this document](https://github.com/aaronjullger-lgtm/PANaCEa/blob/08d103d90b243680f7074d03ff437fb0ca6165f4/docs/CI-GATES.md)
