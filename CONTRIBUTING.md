# Contributing to PANaCEa

PANaCEa helps PA students practice clinical reasoning for the PANCE. [Product vision](docs/product/VISION.md)

Maintainer rules and decision authority are in [AGENTS.md](AGENTS.md) and [CLAUDE.md](CLAUDE.md).

## Development and verification

Follow [local development](LOCAL_DEVELOPMENT.md) for Node 22, npm, test credentials, and the Pages runtime. Keep secrets in an ignored local environment or the configured secret manager.

Verify the affected behavior with focused tests and the [CI checks](docs/CI-GATES.md). CI validates and generates Prisma, runs `typecheck:ci`, lints, builds, checks bundle size, and runs both critical and full unit tests. The workflow also checks accessibility and scans for secrets. [Workflow](.github/workflows/ci.yml)

## Branch & Commit Conventions

- Branch names: `feat/description`, `fix/description`, `chore/description`
- Conventional commits: `feat:`, `fix:`, `chore:`, `refactor:`, `test:`, `docs:`
- One logical change per commit; stage specific files, never `git add .`

## Architecture Rules (non-negotiable)

- Add maintained API handlers under [functions/api](functions/api/).
- Edge handlers: use `context.env.*`, never `process.env`. Auth via
  `authenticatedEndpoint` ([shared middleware](functions/api/_shared/middleware.ts)).
- Prisma is server-only — never import `@prisma/client` in frontend code
  (Vite stubs it). Always `await safePrismaDisconnect(prisma)` in `finally`
  for handler-created clients.
- **FSRS ratings are implicit and binary** — Again/Good only, derived from
  behavioral telemetry. Never introduce self-rated difficulty buttons or any
  wider rating scale; the FSRS pipeline and `drillReviewService` own all
  scheduling writes.
- No auth/RLS bypasses "to make tests pass".
- No medical diagnosis claims in AI tutor/OSCE/content output.

## Code Style

- TypeScript strict; no `as any` / `@ts-ignore`.
- File naming: PascalCase components (`DrillShell.tsx`), camelCase services
  (`drillReviewService.ts`), kebab-case API routes (`submit-review.ts`).
- Import order: React → third-party → `@/lib` → `@/hooks` → `@/components` →
  relative.
- API errors: structured `{ error: string }` responses; Sentry capture for
  unexpected errors.
- UI: Tailwind + semantic tokens from `tailwind.config.js` (see
  `.claude/skills/panacea-style-system`); keep components small and composable;
  loading/empty/error states where relevant; keyboard accessibility.

## Tests

- Vitest (jsdom); tests live in `tests/`, also colocated with `lib/`,
  `functions/`, `components/`.
- Never assert on insertion order; use deterministic IDs in fixtures.
- FSRS math assertions must account for floating-point precision.
- New services and bug fixes should carry regression tests
  (`npx vitest run <path>` for a single file).

## Pull Requests

1. Pull latest `main`; keep the PR focused on one change.
2. Run the verification gates above locally before opening.
3. Describe the change, testing performed, and any known limitations.
4. Check the CI result for the PR. Its TypeScript job covers the selected critical paths.

## Questions

Unclear ownership or routing? See `docs/skills-usage.md` / `panacea-navigator`,
or ask in the issue thread.
