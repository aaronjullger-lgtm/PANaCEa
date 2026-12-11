# PANaCEa

PANaCEa helps physician assistant students practice clinical reasoning for end-of-rotation exams and the PANCE. In the main study session, a learner works through a mix of clinical vignettes, commits to an answer, and reviews the reasoning. The intended session withholds the organ-system label until the student commits. Its goal is to bring a concept back when it is due in a different case, so the learner has to apply what they remember. A student can also choose a focused system or condition drill. [Product vision](docs/product/VISION.md)

The private-beta mode registry exposes the core adaptive session, system drill, and condition drill. Live patient encounters, deeper imaging practice, and games are longer-term directions with implementation work at different stages. The December review records what the repository supports and what still needs verification. [Mode readiness](lib/modes/modeReadiness.ts) · [Repository state, December 11, 2026](docs/audits/2026-12-11-state.md)

## Run locally

Use Node 22 and npm from the repository root. Configure development credentials and a local API origin before starting the signed-in study flow. [Local development](LOCAL_DEVELOPMENT.md)

```bash
npm ci
npm run dev:wrangler
```

Wrangler builds the app and serves the Cloudflare Pages Functions with it, normally at `http://localhost:8788`. For UI work, `npm run dev` starts Vite on port 3000. [Package scripts](package.json) · [Vite configuration](vite.config.ts)

## Where to work

| Task | Start here |
| --- | --- |
| Understand the audience, study loop, and product priorities | [Product vision](docs/product/VISION.md) |
| Find the current implementation and verification limits | [Repository state](docs/audits/2026-12-11-state.md) |
| Trace an adaptive session from launch to review scheduling | [Architecture](docs/ARCHITECTURE_README.md) |
| Set up, test, or contribute | [Local development](LOCAL_DEVELOPMENT.md) · [Contributing](CONTRIBUTING.md) |
| Prepare a release | [CI checks](docs/CI-GATES.md) · [Deployment checklist](DEPLOYMENT_CHECKLIST.md) |
| Find a guide, proposal, or historical report | [Documentation index](docs/README.md) |

The browser app uses React 19, TypeScript, Vite 6, and Tailwind CSS 3. Cloudflare Pages serves the app and its API. Clerk handles authentication, Prisma connects to PostgreSQL, and server-side services can call Gemini. [Package manifest](package.json) · [Pages configuration](wrangler.toml) · [Database schema](prisma/schema.prisma)

## License

The project declares the MIT License for its code. Clinical datasets, publications, terminology, media and model weights have source-specific terms. Record those terms before reuse.

[Previous version of this document](https://github.com/aaronjullger-lgtm/PANaCEa/blob/08d103d90b243680f7074d03ff437fb0ca6165f4/README.md)
