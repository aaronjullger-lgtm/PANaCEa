# Manual study smoke checklist

Use a dedicated test account in the intended environment. The automated checks and environment requirements are in the [local runbook](../LOCAL_DEVELOPMENT.md) and the [smoke specification](../e2e/production-smoke/core-launch.spec.ts).

## Pre-requisites

- [ ] Production (or staging) URL is live
- [ ] Environment variables set: `DATABASE_URL`, `CLERK_SECRET_KEY`, `GEMINI_API_KEY` (and optional `RATE_LIMIT_KV`)

## Health & Infrastructure

- [ ] `GET /api/health` returns 200, `status: "ok"`, and `checks.functionDeployed.status: "pass"`.
- [ ] Uncaught React errors are caught by GlobalErrorBoundary (no white screen)

## Auth & Core Flow

- [ ] Login → redirect to app (or landing)
- [ ] Logout → redirect to sign-in
- [ ] Session persists on refresh when logged in

## Quiz / Session Flow

- [ ] Start a practice session (e.g. from Practice or Study)
- [ ] Answer at least one question and get feedback
- [ ] Complete or exit session; results or progress visible
- [ ] No console errors during quiz load and submit

## Critical Pages Load

- [ ] Dashboard (or home) loads
- [ ] Condition Library loads and search works
- [ ] Settings (or profile) loads
- [ ] The adaptive block, system drill, and condition drill are discoverable in the beta practice menu.

## Sign-off

- [ ] All critical paths above passed
- [ ] No blocking errors in browser console for happy path
- [ ] Sentry (if configured) receiving events for any caught errors
