# FSRS developer quick reference

| Question | Source |
| --- | --- |
| How are learner answers converted into ratings? | [Implicit metrics](../lib/implicit-metrics.ts), [review service](../lib/services/drillReviewService.ts) |
| Which sessions advance a schedule and who owns those writes? | [Review data and scheduling](FSRS_DATA_ISOLATION.md) |
| Where are the state transition equations, rating enum, and parameter defaults? | [FSRS implementation](../lib/fsrs.ts) |
| Where are question identity, review history, card state, and progress context stored? | [Prisma schema](../prisma/schema.prisma) |
| How does the next block choose a case for a concept? | [Concept question selector](../lib/services/conceptQuestionSelector.ts), [session generator](../functions/api/study/session/generate.ts) |

Use the single-review or batch submission contract when integrating a study surface. This keeps the implicit rating, eligibility decision, and review history together. [Submission schema](../lib/api/schemas/drills.ts) · [Drill hook](../hooks/useDrillFSRS.ts)

`npm run test:critical` runs the critical learning tests listed in the [package manifest](../package.json). The [CI checks](CI-GATES.md) cover the wider verification path.

[Previous version of this document](https://github.com/aaronjullger-lgtm/PANaCEa/blob/08d103d90b243680f7074d03ff437fb0ca6165f4/docs/FSRS_V6_QUICK_REFERENCE.md)
