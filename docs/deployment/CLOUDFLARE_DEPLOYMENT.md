# Cloudflare Pages deployment

The maintained [deployment checklist](../../DEPLOYMENT_CHECKLIST.md) covers the Pages build, bindings, operator checks, and learner smoke. The [deployment workflow](../../.github/workflows/deploy.yml) defines the steps that run after successful CI on `main` or a manual dispatch.

PANaCEa builds the browser bundle to `dist/` with Node 22 and `npm run build`. Cloudflare serves the API from [functions/api](../../functions/api/). Read the application's [Wrangler configuration](../../wrangler.toml) for the actual project and binding names. For local Pages testing, see [local development](../../LOCAL_DEVELOPMENT.md).

[Previous version of this document](https://github.com/aaronjullger-lgtm/PANaCEa/blob/08d103d90b243680f7074d03ff437fb0ca6165f4/docs/deployment/CLOUDFLARE_DEPLOYMENT.md)
