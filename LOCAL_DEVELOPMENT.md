# Run PANaCEa locally

Use Node 22 and npm from the repository root. `npm ci` installs the lockfile and runs Prisma client generation through `postinstall`. [Node pin](.nvmrc) · [Package scripts](package.json)

```bash
npm ci
cp -n .env.example .env
```

## Configure an isolated development environment

The example file lists the available settings. Choose development values for the flows you intend to exercise. [Environment template](.env.example)

| Flow | Configuration |
| --- | --- |
| Render the browser app and sign in | `VITE_CLERK_PUBLISHABLE_KEY` for a development Clerk application. Use its matching `CLERK_SECRET_KEY` for authenticated API calls. |
| Run a database-backed study session | `DATABASE_URL` for a development database compatible with the Pages runtime, with schema and study content available. Prisma CLI operations use `DIRECT_DATABASE_URL` when set. |
| Use provider-backed generation or media services | Configure the Gemini or Supabase settings the specific handler requires. |
| Exercise optional integrations | Configure tracing, email, cron, and upload credentials only for the corresponding feature. |

The Pages script makes a production-mode browser build locally. It writes `.env.production.local` from exported `VITE_*` variables and the defaults in `wrangler.toml`. For a local Pages session, put the development Clerk publishable key, a local `VITE_API_URL` such as `http://127.0.0.1:8788`, and the public settings for any services you use in your ignored `.env`. Export those settings to the build process. Keep private keys in server-only variables. A secrets manager can supply the same environment. [Build environment script](scripts/inject-wrangler-env.js) · [Prisma configuration](prisma.config.ts)

## Using 1Password

For a machine-managed development environment, mount 1Password’s local environment file at the ignored project-root `.env` path and use the environment-loading Pages command below. If your existing mount is named `.env.1password`, configure both consumers explicitly. The browser build reads public values from its process environment, and Wrangler needs the file for the Functions runtime.

```bash
node --env-file=.env.1password --run build
npm run pages:serve -- --env-file .env.1password
```

The mount belongs to the local machine. Leave its contents out of logs and commits. Recreate the mount after a machine transfer. [Machine transfer](MACHINE_TRANSFER.md)

## Choose a server

| Command | Use |
| --- | --- |
| `node --env-file=.env --run dev:wrangler` | Loads your configured environment, builds `dist/`, then runs the Pages app and Functions together. Wrangler prints the local address, usually port 8788. |
| `npm run dev:wrangler` | The same Pages workflow when the development build variables are already exported. |
| `npm run pages:serve` | Serves an existing `dist/` with Functions. Rebuild after changing browser code or build variables. |
| `npm run dev` | Vite hot reload for UI work on port 3000. Its `/api` and `/geminiProxy` proxy targets port 3001. |
| `npm run preview` | Static preview of the built app. Use Pages for API behavior. |

The legacy Express scripts `dev:all` and `dev:server` invoke `server.ts`, whose `./routes` dependency is absent from this revision. Use Wrangler for end-to-end work. [Vite proxy](vite.config.ts) · [Express entry](server.ts)

## Check a change

```bash
npm run typecheck:ci
npm run lint
npm run build
npm run build:check-size
npm run test:critical
npm test
```

`typecheck:ci` covers selected critical paths. `typecheck` uses the production TypeScript configuration and `typecheck:all` uses the root configuration. See the [CI checks](docs/CI-GATES.md).

For a local Pages smoke test, leave Wrangler running and use a second terminal.

```bash
npx playwright install chromium
BASE_URL=http://127.0.0.1:8788 npm run verify:health
```

This checks public liveness. To exercise sign-in, session generation, submission, and persistence, use a dedicated development Clerk user and development study data. Supply `E2E_CLERK_TEST_EMAIL` and the matching application's `CLERK_SECRET_KEY` to the test process. The production-smoke script loads `.env` when present.

```bash
BASE_URL=http://127.0.0.1:8788 E2E_REQUIRE_AUTH=1 npm run test:e2e:production-smoke
```

A public liveness response alone establishes that the Function answered. The authenticated test supplies the evidence for the study flow. [Smoke specification](e2e/production-smoke/core-launch.spec.ts) · [Playwright configuration](playwright.production-smoke.config.ts)

## Troubleshooting

| Symptom | Check |
| --- | --- |
| An API request returns HTML or a proxy connection error | Confirm you are opening the address printed by Wrangler. Vite and static preview have different API behavior. |
| Clerk rejects the local origin or an account cannot sign in | Verify the public and private development keys belong to the same Clerk application and that the local origin is configured. Rebuild after changing public variables. |
| Prisma cannot generate a client or connect | Run `npm run db:generate`. Check that the development database URL is appropriate for its runtime. Confirm the intended schema and question data are available. |
| The shell loads but a study block cannot fill | Test the authenticated session against the same development runtime and a populated pool for that learner’s scope. |

For machine-specific setup, see [machine transfer](MACHINE_TRANSFER.md). For deployment, use the [operator checklist](DEPLOYMENT_CHECKLIST.md).

[Previous version of this document](https://github.com/aaronjullger-lgtm/PANaCEa/blob/08d103d90b243680f7074d03ff437fb0ca6165f4/LOCAL_DEVELOPMENT.md)
