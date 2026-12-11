# Environment setup

For development, use the [environment template](../../.env.example) and [local development runbook](../../LOCAL_DEVELOPMENT.md). They distinguish browser build variables, local Pages runtime values, and optional provider credentials.

For a hosted release, use the [deployment checklist](../../DEPLOYMENT_CHECKLIST.md) and check the target environment against [wrangler.toml](../../wrangler.toml). Browser-facing `VITE_*` settings are compiled into the bundle. Keep database credentials, Clerk secret keys, provider keys, and service-role credentials in server-side settings.

[Previous version of this document](https://github.com/aaronjullger-lgtm/PANaCEa/blob/08d103d90b243680f7074d03ff437fb0ca6165f4/docs/deployment/ENV_SETUP_GUIDE.md)
