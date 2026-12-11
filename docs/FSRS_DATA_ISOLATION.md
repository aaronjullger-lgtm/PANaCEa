# FSRS review data and scheduling

PANaCEa uses a local implementation of the Free Spaced Repetition Scheduler (FSRS) to decide when eligible material should return. The student answers a clinical question. The review service uses the outcome and interaction signals to infer a rating. The discrete grades used for new practice are Again and Good. The service also carries continuous grades for scheduling. The local forgetting curve and intervals differ from reference FSRS-6. [FSRS implementation](../lib/fsrs.ts) · [Implicit grading](../lib/implicit-metrics.ts) · [Review service](../lib/services/drillReviewService.ts) · [Repository review](audits/2026-12-11-state.md)

## Which path records an answer?

| Origin | Transport and responsibility |
| --- | --- |
| Main question session | [QuizView](../components/session/QuizView.tsx) calls `queueReview`. The [sync manager](../lib/services/sync/syncManager.ts) posts to [the batch handler](../functions/api/drills/submit-reviews.ts), which passes reviews to `submitDrillReview`. |
| Drill using the FSRS hook | [useDrillFSRS](../hooks/useDrillFSRS.ts) sends a review to [the single-review handler](../functions/api/drills/submit-review.ts) or queues it for retry. |
| Older queued attempts | [The attempt handler](../functions/api/questions/attempt.ts) records attempt statistics. Scheduling belongs to the review service above. |
| Patient encounter | [Completion](../functions/api/osce/complete.ts) records the encounter. [OSCE stats](../functions/api/osce/stats.ts) reads completed, scored encounters. |

## Eligibility and analysis

The [input contract](../lib/api/schemas/drills.ts) distinguishes `main`, `drill`, `targeted`, `cram`, and `rapid_recall`. The service treats main, drill, and targeted submissions as eligible for scheduling when review requirements are met. Targeted practice uses the `TARGETED` progress context. Cram and rapid recall are excluded. A rapid guess can be logged separately without advancing the card.

A question attempt identifies the individual item. Review history and learner progress can additionally carry a condition or medical-content identity and a progress context. These distinctions matter when asking whether a learner can solve a new case about the same concept. [Question selection](../lib/services/conceptQuestionSelector.ts) · [Schema](../prisma/schema.prisma)

Name the population when reporting a metric. For example, the [batch optimizer job](../scripts/automation/jobs/fsrsOptimization.ts) selects `review_type = 'real'` and `sessionType = 'MAIN'`. A count from this job describes its main-session sample. A count of all attempts includes other forms of practice.

For implementation work, follow the [single-writer checks](../tests/fsrsSingleWriter.test.ts), [service tests](../tests/drillReviewService.test.ts), and [review handlers](../functions/api/drills/). For product intent, see the [vision](product/VISION.md).

[Previous version of this document](https://github.com/aaronjullger-lgtm/PANaCEa/blob/08d103d90b243680f7074d03ff437fb0ca6165f4/docs/FSRS_DATA_ISOLATION.md)
