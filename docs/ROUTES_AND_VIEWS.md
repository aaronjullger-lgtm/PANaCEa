# Study routes and views

| Path | What opens |
| --- | --- |
| `/` | Public landing or a signed-in route into the study workspace, depending on the authentication context. |
| `/study` | Study dashboard and session launch actions. |
| `/study/main-session` | Authenticated main-session route. An ordinary launch mounts `CoreAdaptiveSession`. A review launch mounts `SrsFlashcardView`. Launch parameters can also carry a study-plan task or a deliberate practice scope. |
| `/practice` | Practice mode discovery. Visibility depends on the mode contract and the beta filter. |
| `/study/review`, `/study/path` | Review workspace and study plan. |
| `/progress`, `/gap-analysis` | Performance overview and practice gaps. |
| `/study/knowledge`, `/study/utilities` | Knowledge base and toolkit. |
| `/menu`, `/study/reference`, `/study/toolkit` | Compatibility redirects to `/study`, `/study/knowledge`, and `/study/utilities` respectively. |

The [route registry](../config/routeRegistry.ts) defines known paths. [AppRoutes](../config/AppRoutes.tsx) mounts route components. [useAppNavigation](../hooks/useAppNavigation.ts) handles view-state synchronization and the redirects above. [Navigation configuration](../config/navigation.ts) supplies navigation labels and items.

The core adaptive block is the mixed-practice path. Choosing a system or condition is an explicit focused launch. The [launch parser](../lib/study/mainSessionLaunch.ts) defines the supported modes and defaults. The [product vision](product/VISION.md) defines when a main-session learner should see a system label.

Visibility and readiness are separate from URL registration. The [beta filter](../lib/modes/privateBetaVisibility.ts) and [mounted-mode readiness](../lib/modes/modeReadiness.ts) determine which practice modes appear. For implementation and verification evidence, see the [repository review](audits/2026-12-11-state.md).

[Previous version of this document](https://github.com/aaronjullger-lgtm/PANaCEa/blob/08d103d90b243680f7074d03ff437fb0ca6165f4/docs/ROUTES_AND_VIEWS.md)
