# PANaCEa architecture

A student opens a study session in the React app. Cloudflare Pages Functions select cases, accept reviews, and use Prisma to store progress in PostgreSQL. The code locations below trace the default question-based workflow. [Product vision](product/VISION.md) · [Repository state](audits/2026-12-11-state.md)

| Step | Implementation |
| --- | --- |
| Mount the app | [index.tsx](../index.tsx) mounts the React app, router, and providers. [App.tsx](../App.tsx) supplies shared session and navigation state. |
| Choose a session | [AppRoutes](../config/AppRoutes.tsx) handles `/study/main-session`. [Launch parsing](../lib/study/mainSessionLaunch.ts) interprets the default adaptive scope, review intent, and explicitly requested system or condition scope. |
| Assemble a case block | [CoreAdaptiveSession](../components/session/CoreAdaptiveSession.tsx) resolves blueprint and distribution context and requests `POST /api/study/session/generate`. The [handler](../functions/api/study/session/generate.ts) selects eligible inventory and can return fewer questions than requested when the pool is short. |
| Answer and review | [QuizView](../components/session/QuizView.tsx) queues the answer and timing information. The [sync manager](../lib/services/sync/syncManager.ts) sends queued reviews to the [batch review handler](../functions/api/drills/submit-reviews.ts). |
| Record progress and schedule a return | The batch handler and the [single-drill handler](../functions/api/drills/submit-review.ts) use the [review service](../lib/services/drillReviewService.ts). It determines eligibility and applies [FSRS](../lib/fsrs.ts). The [schema](../prisma/schema.prisma) defines the persistent identities and records. |
| Read the result | [Review](../components/session/SrsFlashcardView.tsx), progress, and study-plan views read learner-specific state. The [route map](ROUTES_AND_VIEWS.md) distinguishes these entry points. |

## Runtime boundaries

The browser uses React, TypeScript, Vite, and Tailwind. Cloudflare serves `dist/` and file-based handlers from `functions/api/`. Authentication uses Clerk. Edge handlers receive environment bindings through the request context and use server-side Prisma clients. Background jobs, content tools, and optional services have their own entry points. [Package manifest](../package.json) · [Pages configuration](../wrangler.toml) · [Shared middleware](../functions/api/_shared/middleware.ts) · [Edge database client](../functions/api/_shared/prisma-edge.ts)

A mode can have types, a backend handler, or a design document before its learner-facing screen is ready. To determine what beta users can discover, check the mode contract, mounted implementation, and visibility filter together. [Contracts](../lib/modes/studyModeContracts.ts) · [Mode readiness](../lib/modes/modeReadiness.ts) · [Beta visibility](../lib/modes/privateBetaVisibility.ts)

## Earlier simulation architecture

This path formerly indexed a February 2026 multimodal design. Its proposed patient encounter, clinical imaging, scribe, and simulation modules remain available as design history. [Simulation overview](archive/COMPLETE_SYSTEM_SUMMARY.md) · [Living patient design](archive/MODULE_1_AV_ARCHITECTURE.md) · [Clinical Eye and Sim Lab design](archive/MODULES_2_3_ARCHITECTURE.md) · [Workflow](END_TO_END_WORKFLOW.md)

[Previous version of this document](https://github.com/aaronjullger-lgtm/PANaCEa/blob/08d103d90b243680f7074d03ff437fb0ca6165f4/docs/ARCHITECTURE_README.md)
