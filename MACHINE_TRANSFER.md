# Moving a PANaCEa development setup

Clone the repository on the new machine. Install Node 22, use the committed lockfile, and select the development Clerk application and database before running the signed-in flow. [Node pin](.nvmrc) · [Local development](LOCAL_DEVELOPMENT.md)

## Recreate local settings

- Restore environment variables from your development secret manager. With 1Password, create a local environment mount on the new machine. Use the ignored project-root `.env` path for tools that read the standard file; each machine needs its own mount. If an existing `.env` contains local settings, preserve it before assigning that path.
- With a manually managed file, populate an ignored `.env` from the [template](.env.example). Match the browser Clerk key to the test application and the server Clerk key. Configure your local Pages origin for `VITE_API_URL`.
- Install dependencies with `npm ci` and install Chromium with `npx playwright install chromium` if running the Pages smoke test. Recreate a dedicated test session on the new machine.
- Carry over a local database or approved development snapshot separately if your workflow depends on it. A source checkout includes the schema and migrations. Availability of a populated development database is a separate prerequisite.

## Verify the setup

1. Start the app and Functions together using the [Pages instructions](LOCAL_DEVELOPMENT.md).
2. Run `BASE_URL=http://127.0.0.1:8788 npm run verify:health`.
3. Verify sign-in and persistence with the dedicated development user and the [authenticated study smoke](e2e/production-smoke/core-launch.spec.ts).

Contributor automation has separate setup. The [agent environment](docs/agent-env/README.md) and [orchestrator runbook](docs/agents/RUNBOOK.md) describe those tools. The [July 2026 handoff](docs/handoff-2026-07-28.md) gives the context for the older cross-machine procedure.

[Previous version of this document](https://github.com/aaronjullger-lgtm/PANaCEa/blob/08d103d90b243680f7074d03ff437fb0ca6165f4/MACHINE_TRANSFER.md)
