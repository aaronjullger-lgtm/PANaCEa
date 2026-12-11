# Selected Pages API endpoints

Paths are relative to the Pages origin. The handlers and their request schemas define the wire contract. This map covers the core study path and the admin and OSCE endpoints previously indexed here. [Full handler tree](../../functions/api/) · [Shared middleware](../../functions/api/_shared/middleware.ts)

| Method and path | Responsibility | Contract or handler |
| --- | --- | --- |
| `GET /api/health` | Public liveness response. A successful response contains `status: "ok"` and `checks.functionDeployed.status: "pass"`. | [Health](../../functions/api/health.ts) |
| `GET /api/study/resolve-blueprint` | Resolve the learner's blueprint and exam context. | [Resolve blueprint](../../functions/api/study/resolve-blueprint.ts) |
| `POST /api/study/check-distribution` | Return study distribution information used when building a block. | [Distribution](../../functions/api/study/check-distribution.ts) |
| `POST /api/study/session/generate` | Request an adaptive or focused block with the launch scope and size. The handler selects from eligible question inventory. | [Generation handler](../../functions/api/study/session/generate.ts) |
| `POST /api/drills/submit-reviews` | Submit queued reviews from a main session in a batch. | [Batch review](../../functions/api/drills/submit-reviews.ts), [sync client](../../lib/services/sync/syncManager.ts) |
| `POST /api/drills/submit-review` | Submit one drill review using the shared grading and scheduling service. | [Single review](../../functions/api/drills/submit-review.ts), [request schema](../../lib/api/schemas/drills.ts) |
| `POST /api/questions/attempt` | Record compatibility attempt statistics. | [Attempt](../../functions/api/questions/attempt.ts) |
| `POST /api/study/session-summary` | Return the block’s outcome and distribution summary and update the session record. | [Summary](../../functions/api/study/session-summary.ts) |
| `GET /api/admin/check-access` | Report `hasAccess` and role for the signed-in user. | [Access check](../../functions/api/admin/check-access.ts) |
| `GET /api/admin/stats` | Return aggregate platform metrics for administrators. | [Admin stats](../../functions/api/admin/stats.ts) |
| `POST /api/osce/complete` | Mark an owned encounter complete and optionally store `osceTelemetry` on the encounter. | [Completion](../../functions/api/osce/complete.ts) |
| `GET /api/osce/stats` | Summarize completed, scored encounters, including scores and trends. | [OSCE stats](../../functions/api/osce/stats.ts) |

For actual request and response examples, see the [production-smoke specification](../../e2e/production-smoke/core-launch.spec.ts) and the [single-review](../../functions/api/drills/submit-review.test.ts) and [batch-review](../../functions/api/drills/submit-reviews.test.ts) tests. API implementation and learner-facing availability are tracked separately. [Mode readiness](../../lib/modes/modeReadiness.ts)

[Previous version of this document](https://github.com/aaronjullger-lgtm/PANaCEa/blob/08d103d90b243680f7074d03ff437fb0ca6165f4/docs/api/API_OVERVIEW.md)
