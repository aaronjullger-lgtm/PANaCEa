# Documentation inventory

The baseline for this inventory is [commit `08d103d9`](https://github.com/aaronjullger-lgtm/PANaCEa/tree/08d103d90b243680f7074d03ff437fb0ca6165f4). It contains **1,130 tracked documentation and contributor-instruction files**, including 1,122 Markdown files. The collection counts below describe that revision, before this index, the product vision, and the December state review were added. [Maintained documentation index](README.md)

## Where the material lives

| Collection at the baseline | Files | Read it as |
| --- | ---: | --- |
| Repository root | 14 | Public overview, engineering entry points, contributor rules, agent context, recovery plans, and dated scorecards. Start with [product direction](product/VISION.md), [repository state](audits/2026-12-11-state.md), or [local setup](../LOCAL_DEVELOPMENT.md). |
| [docs](./) | 556 | Product and technical references, design history, audits, and proposals. The table below covers every collection. |
| Contributor tooling and editor guidance | 336 | `.agents` 164, `.amazonq` 5, `.autoclaw` 34, `.claude` 49, `.cline` 7, `.cursor` 31, `.github` 6, `.kiro` 6, `.opencode` 34. Scaffolds, prompts, and workflow mirrors have separate consumers. [Contributor rules](../AGENTS.md) · [Skill routing](skills-usage.md) |
| [Design reference collection](../design-md/) | 117 | Reference design notes; adjacent HTML files are visual previews. |
| Top-level [plans](../plans/) and [procedure templates](../sops/) | 68 | 34 design and implementation plans and 34 procedures/templates. A scenario, proposed technology, or compliance template requires independent confirmation before use. |
| Documentation beside components, services, and tools | 39 | `_trash` 1, `components` 4, `deployment` 6, `e2e` 1, `gcp-fsrs-optimizer` 1, `lib` 2, `podcast-service` 1, `prisma` 7, `scripts` 12, `services` 1, `src` 2, `tests` 1. Start at the component or service you are changing. |

| Collections under `docs/` | Files at baseline | Scope |
| --- | ---: | --- |
| Files directly under `docs/` | 70 | Cross-cutting references, some historical and some current. Includes the extensionless [PLAN_I](PLAN_I). |
| [Archive](archive/) | 244 | Prior architecture, design, audits, and completion records, including [integration reports](archive/reports/), [strategy](archive/strategy/), and [UI redesign](archive/ui-redesign/). |
| [Audits](audits/), [sprints](sprints/), [debug](debug/), [incidents](incidents/) | 44 + 11 + 2 + 1 | Branch- and date-specific evidence. Preserve the revision, environment, and date when citing a result. |
| [Guides](guides/), [deployment](deployment/), [security](security/) | 36 + 19 + 5 | How-to and subsystem material from multiple periods. The [root deployment checklist](../DEPLOYMENT_CHECKLIST.md) is the entry point for a release. |
| [Implementation](implementation/), [architecture](architecture/), [features](features/), [database](database/), [API](api/) | 33 + 4 + 2 + 1 + 1 | Subsystem details and implementation records. [Current study architecture](ARCHITECTURE_README.md) names the runtime entry points. |
| [Plans](plans/), [research](research/), [design sessions](superpowers/) | 18 + 16 + 2 | Proposals, technical explorations, and supporting material. Includes the extensionless [notebook plan](plans/notebook_opensourcerepo_plans). |
| [Automation](automation/), [coordination](autoclaw/), [agent environment](agent-env/), [agents](agents/), [miscellaneous](misc/) | 16 + 11 + 6 + 3 + 11 | Scheduled jobs, contributor tooling, project notes, and reference material. |

## Which document wins when titles overlap?

| Question | Use today | Earlier or adjacent material |
| --- | --- | --- |
| What should a learner experience? | [Product vision](product/VISION.md) | [AI roadmap](AI_INTEGRATION_ROADMAP.md), [OSCE design](OSCE_ENHANCEMENT_SYSTEM.md), and [product ideas](HIGH_LEVERAGE_PRODUCT_IDEAS.md) retain options explored. |
| What worked, on which revision? | [December state review](audits/2026-12-11-state.md) | The [May scorecard](../UPDATED_PRODUCTION_READINESS_SCORECARD.md), [May recovery plan](../APP_FUNCTIONALITY_PLAN.md), and [prior implementation plan](../NEXT_IMPLEMENTATION_PLAN.md) describe earlier work. |
| Which setup and release commands apply? | [Local setup](../LOCAL_DEVELOPMENT.md), [CI checks](CI-GATES.md), [release checklist](../DEPLOYMENT_CHECKLIST.md) | [Quick Start](guides/QUICK_START.md) and [Cloudflare deployment](deployment/CLOUDFLARE_DEPLOYMENT.md) lead to the maintained instructions. The [multimodal deployment procedure](deployment/DEPLOYMENT_GUIDE.md) is historical. |
| What does a mode or route actually serve? | [Route map](ROUTES_AND_VIEWS.md), [mounted-mode readiness](../lib/modes/modeReadiness.ts), [beta visibility](../lib/modes/privateBetaVisibility.ts) | A [mode contract](../lib/modes/studyModeContracts.ts), a registered URL, and an earlier feature completion report answer different questions. |
| How does a learner review reach the scheduler? | [Review data and scheduling](FSRS_DATA_ISOLATION.md), [API map](api/API_OVERVIEW.md) | [Schema design history](FSRS_V6_SCHEMA_IMPROVEMENTS.md), [optimizer proposal](FSRS_STATISTICAL_OPTIMIZATION.md), and legacy examples have narrower populations or older input contracts. |
| Where are the contributor skill definitions? | [Routing guide](skills-usage.md), [repo-local definitions](../.agents/skills/) | The [earlier consolidation proposal](skills-index.md) records suggested merges. |

## Topic references from the earlier indexes

These links preserve direct access to subsystem material. The source and date in each document determine its scope. Use the entry points above for current learner behavior and release decisions.

| Topic | Documents |
| --- | --- |
| Repo and project tooling | [Project overview](../README.md) · [Copilot conventions](../.github/copilot-instructions.md) · [Script reference](SCRIPTS_REFERENCE.md) · [Automation runbook](AUTOMATION_RUNBOOK.md) · [Manual study smoke](SMOKE_TEST_CHECKLIST.md) |
| Study content and spacing | [Blueprint notes](PANCE_BLUEPRINT.md) · [FSRS quick reference](FSRS_V6_QUICK_REFERENCE.md) · [Enrichment](CONTENT_ENRICHMENT_SYSTEM.md) · [Media](MEDIA_INTEGRATION.md) · [Optional AI modules](INTELLIGENCE_LAYER.md) |
| Design and accessibility | [Design system](DESIGN_SYSTEM.md) · [Loading states](LOADING_PATTERNS.md) · [UI spacing](SPACING_SYSTEM_GUIDE.md) · [Responsive layout](guides/MOBILE_RESPONSIVE_SYSTEM.md) |
| API and database | [Edge runtime](EDGE_RUNTIME_PATTERNS.md) · [Indexing](DATABASE_INDEXING_STRATEGY.md) · [Query optimization](QUERY_OPTIMIZATION_GUIDE.md) · [Row-level security](RLS_IMPLEMENTATION.md) |
| Previous architecture | [Product pillars](architecture/PILLAR_ARCHITECTURE.md) · [Database-first design](architecture/DATABASE_FIRST_ARCHITECTURE.md) · [Content engine](architecture/HYBRID_CONTENT_ENGINE.md) |
| Hosting and environment notes | [Pages environment](deployment/CLOUDFLARE_ENV_SETUP.md) · [Functions](deployment/CLOUDFLARE_FUNCTIONS_GUIDE.md) · [Secrets and variables](deployment/CLOUDFLARE_SECRETS_VS_ENV_VARS.md) · [Pages setup](deployment/CLOUDFLARE_SETUP.md) · [Database backend](deployment/DATABASE_BACKEND_DEPLOYMENT.md) |
| Earlier deployment procedures | [Cloud sync rollout](deployment/CLOUD_SYNC_README.md) · [Pages conversion](deployment/DEPLOYMENT_CHECKLIST.md) · [Media release](deployment/DEPLOYMENT_CHECKLIST_MEDIA.md) · [Production proposals](deployment/PRODUCTION_CHECKLIST.md) · [Historical deployment checklist](deployment/PRODUCTION_DEPLOYMENT_CHECKLIST.md) |
| Feature and navigation designs | [Phase 3.5 setup](guides/DEVELOPER_QUICK_START_PHASE_3_5.md) · [Diagnostic drills](guides/DIAGNOSTIC_DRILL_HUB_GUIDE.md) · [Gamification](guides/GAMIFICATION_GUIDE.md) · [Navigation](guides/LIFELONG_NAVIGATION_SYSTEM.md) · [Site organization](guides/SITE_ORGANIZATION_IMPROVEMENTS.md) |
| Library and search | [Cross-system conditions](guides/MULTI_SYSTEM_CONDITIONS.md) · [Search upgrade](guides/SEARCH_ENGINE_UPGRADE.md) · [Search reference](guides/SEARCH_QUICK_REFERENCE.md) |
| Drill implementation records | [Drill enhancements](implementation/DRILL_ENHANCEMENTS_IMPLEMENTATION.md) · [Drill setup](implementation/DRILL_SETUP_QUICK_START.md) · [Drill setup refactor](implementation/DRILL_SETUP_REFACTOR_GUIDE.md) · [DrillShell migration](guides/DRILLSHELL_MIGRATION.md) |
| Additional implementation records | [Grand Rounds](implementation/GRAND_ROUNDS_IMPLEMENTATION.md) · [Patient encounters](implementation/PATIENT_ENCOUNTER_ENHANCEMENTS.md) · [Socratic coaching](implementation/SOCRATIC_COACHING_IMPLEMENTATION.md) |
| Security and setup references | [Security reporting](../SECURITY.md) · [Headers](security/SECURITY_HEADERS.md) · [Historical checklist](security/SECURITY_TODO.md) · [Supabase and Clerk](security/SUPABASE_CLERK_INTEGRATION.md) |

Six groups at the baseline shared identical file contents across 13 paths. Three groups are contributor-tool mirrors of the frontend design assistant and its references. Another mirrors `.qrules`. The remaining pairs are [an audit plan](audits/UIauditPLAN.md) and [its plan copy](plans/PLANapr15.md), and [UI library notes](misc/UILibraries.md) and [the second copy](misc/medicalUI.md). The copies retain their original paths.

## Reproduce the inventory

From the repository root, use Git's tracked tree to list the exact files. Change the revision argument to compare another point in history.

```bash
git ls-tree -r --name-only 08d103d90b243680f7074d03ff437fb0ca6165f4 |
  rg '(^\.qrules$|^llms\.txt$|^docs/PLAN_I$|^docs/plans/notebook_opensourcerepo_plans$|\.(md|mdx|mdc|rst|adoc)$)'
```

Besides Markdown this includes four editor rule files (`.mdc`), two extensionless plans, `.qrules`, and `llms.txt`. The other tracked `.txt` files are a dependency list and crawler instructions. Fixtures, machine configuration, code, downloadable media, screenshots, and visual previews sit outside the prose count.

## Link-check coverage

The check parsed Markdown using the lockfile's `mdast-util-from-markdown`, resolved inline links, images and references relative to their document, and compared the decoded path against tracked files and directories. It excluded external URLs, site-root paths, anchors, code examples, and raw HTML. An unlinked document means no other Markdown document links directly to its path by this measure. Directory listings, code spans, agent discovery, and references in source can still lead to it.

| Source scope | Baseline paths checked | Baseline missing | Paths checked after cleanup | Missing after cleanup |
| --- | ---: | ---: | ---: | ---: |
| Project documentation outside the collections below | 245 | 92 | 548 | 0 |
| `docs/archive/` | 49 | 23 | 49 | 23 |
| Historical `.cursor/plans/` | 657 | 657 | 657 | 657 |
| Tool or imported documentation in `.agents/`, `.claude/`, and `design-md/` | 33 | 5 | 33 | 5 |
| **Total link instances** | **984** | **777** | **1,287** | **685** |

The 685 remaining link instances occur in 27 files. Of the 657 editor-plan link instances, 562 match a tracked path exactly when interpreted from the repository root. Ten archive files retain a total of 23 missing targets. The five other instances occur in imported design and tool references. When quoting a historical finding, locate its evidence at the original revision before relying on its link.

There were 992 baseline Markdown files with no inbound Markdown file link and 962 after cleanup. Every previously linked Markdown document still has a direct incoming link under this measure. A low number of incoming links is expected for component-local readmes and tool instructions discovered by directory convention.

To repeat the path check, run the following from a checkout of the revision in question with the lockfile dependencies installed. It checks tracked files together with any unignored new documents in the working tree.

```sh
node --input-type=module <<'JS'
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { posix as path } from 'node:path';
import { fromMarkdown } from 'mdast-util-from-markdown';

const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'])
  .toString().split('\0').filter(file => file && existsSync(file));
const targets = new Set(['.', ...files]);
for (const file of files) {
  for (let dir = path.dirname(file); dir !== '.'; dir = path.dirname(dir)) targets.add(dir);
}
const documents = files.filter(file => file.endsWith('.md'));
const incoming = new Set();
let checked = 0;
let missing = 0;
for (const file of documents) {
  const tree = fromMarkdown(readFileSync(file, 'utf8'));
  const definitions = new Map(tree.children.filter(n => n.type === 'definition').map(n => [n.identifier, n.url]));
  function visit(node) {
    const url = ['link', 'image'].includes(node.type) ? node.url :
      ['linkReference', 'imageReference'].includes(node.type) ? definitions.get(node.identifier) : undefined;
    if (url && !/^(?:[a-z][\w+.-]*:|\/|#|\?)/i.test(url)) {
      let name = url.split(/[?#]/, 1)[0];
      try { name = decodeURIComponent(name); } catch {}
      const target = path.normalize(path.join(path.dirname(file), name)).replace(/\/$/, '');
      checked++;
      if (!targets.has(target)) {
        missing++;
        console.log(file, node.position.start.line, url);
      } else if (target !== file) {
        incoming.add(target);
      }
    }
    node.children?.forEach(visit);
  }
  visit(tree);
}
console.log({ checked, missing, withoutInbound: documents.filter(file => !incoming.has(file)).length });
JS
```
