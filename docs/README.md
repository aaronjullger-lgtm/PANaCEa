# PANaCEa documentation

| What do you need? | Read this |
| --- | --- |
| Who is PANaCEa for, and how should the main session work? | [Product vision](product/VISION.md) |
| What can we substantiate at the reviewed revision? | [December 11, 2026 repository state](audits/2026-12-11-state.md) |
| How do I run the app or check a contribution? | [Local development](../LOCAL_DEVELOPMENT.md), [contributing](../CONTRIBUTING.md), [CI checks](CI-GATES.md) |
| Where do session generation, answer submission, and scheduling live? | [Architecture](ARCHITECTURE_README.md), [study routes](ROUTES_AND_VIEWS.md), [selected API endpoints](api/API_OVERVIEW.md), [FSRS data handling](FSRS_DATA_ISOLATION.md) |
| Which release instructions apply? | [Deployment checklist](../DEPLOYMENT_CHECKLIST.md), [deployment workflow](../.github/workflows/deploy.yml), [private-beta rollback](ROLLBACK-RUNBOOK.md) |
| Where did an older document go? | [Documentation inventory](DOCUMENTATION_INVENTORY.md), [archive](archive/) |

The [project overview](../README.md) gives the short introduction. Use the [topic reference directory](DOCUMENTATION_INVENTORY.md#topic-references-from-the-earlier-indexes) to locate a named subsystem guide.

## Reading other collections

| Collection | How to use it |
| --- | --- |
| [Architecture notes](architecture/), [database](database/), [features](features/), [guides](guides/), [security](security/) | Topic references from different implementation periods. Use the referenced handler, migration, component, or test to check behavior at your revision. |
| [Implementation records](implementation/), [audits](audits/), [sprints](sprints/), [incidents](incidents/), [debug notes](debug/) | Dated evidence. A completed checklist describes its particular branch, environment, and date. |
| [Research notes](research/), [proposals under docs](plans/), [top-level plans](../plans/), [design sessions](superpowers/) | Background, hypotheses, and possible work. Use the product vision for approved direction. |
| [Deployment notes](deployment/), [automation](automation/), [operator templates](../sops/) | Procedures vary by operator, component, and environment. Follow the root checklist for the Pages application and the committed workflow for a scheduled job. |
| [Agent workflows](agents/), [agent environment](agent-env/), [coordination records](autoclaw/), [skill routing](skills-usage.md) | Contributor tooling. [Repository instructions](../AGENTS.md) give the active conventions. |
| [Miscellaneous notes](misc/), [archive](archive/), [visual references](../design-md/) | Historical decisions, supporting material, and design references. |

When a decision changes, update its entry above. Date a point-in-time result and identify the revision and verification environment. Keep older reports accessible under their original links or provide a forwarding page.

[Previous version of this document](https://github.com/aaronjullger-lgtm/PANaCEa/blob/08d103d90b243680f7074d03ff437fb0ca6165f4/docs/README.md)
