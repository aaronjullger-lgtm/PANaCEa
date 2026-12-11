# Browser tests

| Check | How to run | What it exercises |
| --- | --- | --- |
| Pages liveness | `BASE_URL=http://127.0.0.1:8788 npm run verify:health` | `GET /api/health` through an already running Pages instance. |
| Authenticated core study loop | `BASE_URL=http://127.0.0.1:8788 E2E_REQUIRE_AUTH=1 npm run test:e2e:production-smoke` | Dedicated test user signs in, studies, submits an answer, checks persistence, launches a plan task, and searches content. |
| Static accessibility | `npm run build` followed by `npm run test:e2e:a11y` | Playwright starts Vite preview for the axe checks. |
| General browser suite | `npm run test:e2e` | The default configuration starts or reuses Vite on port 3000. Individual specs define mocks, saved-auth, or service prerequisites. |

Install the browsers required by the configuration. `npx playwright install chromium` suffices for the Pages smoke. Start the application and local services using [local development](../LOCAL_DEVELOPMENT.md). The [Wrangler config](../playwright.wrangler.config.ts) and [production-smoke config](../playwright.production-smoke.config.ts) expect a separately started Pages server.

## Authentication

The authenticated production-smoke suite checks `E2E_CLERK_TEST_EMAIL` and a matching `CLERK_SECRET_KEY` before it runs. `E2E_REQUIRE_AUTH=1` makes a missing authenticated fixture fail the run. With this flag unset, public tests can run while authenticated coverage is skipped. Use a dedicated development test user and database. [Core smoke specification](production-smoke/core-launch.spec.ts) · [Clerk test helper](helpers/clerkAuth.ts)

For specs using saved storage state, `npm run test:auth` runs the [auth setup](auth.setup.ts). It writes the test session to ignored `playwright/.auth/user.json`. The setup supports backend sign-in, a browser sign-in fallback with `E2E_CLERK_TEST_PASSWORD`, and interactive sign-in when credentials are absent.

The [default Playwright config](../playwright.config.ts) covers the broader spec collection. Use the [CI checks](../docs/CI-GATES.md) to see which suites run on pull requests and the [mode readiness registry](../lib/modes/modeReadiness.ts) for current practice discovery.

[Previous version of this document](https://github.com/aaronjullger-lgtm/PANaCEa/blob/08d103d90b243680f7074d03ff437fb0ca6165f4/e2e/README.md)
