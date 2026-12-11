# Deploying Lingua Audio

How to run Lingua Audio on your own Linux server (Node 22, PostgreSQL, nginx).
Set environment variables in your host's environment settings; never commit a
filled-in `.env` file. Only variable names are listed below, no values.

## Requirements

- Node.js 22 (see `.nvmrc`).
- Yarn 4.14.1 (pinned by `packageManager` in `package.json`).
- A PostgreSQL database.

## Install, build, start

From the project root:

```bash
yarn install
cd apps/web && yarn build
cd apps/web && yarn start -p "${PORT:-4000}"
```

The app serves on `PORT` when set, otherwise 4000. Put nginx in front of it and
point `APP_URL` at the public URL.

## Database

Restore the schema into an empty database (it is not created at app startup):

```bash
psql -v ON_ERROR_STOP=1 "$DATABASE_URL" -f apps/web/db/schema.sql
```

## Environment variables

**Required**

- `DATABASE_URL` — PostgreSQL connection string.
- `APP_URL` — public URL the app is served from (no trailing slash).
- `BETTER_AUTH_SECRET` — keep this value stable after setup.

**Optional**

- `BETTER_AUTH_URL`
- `BETTER_AUTH_TRUSTED_ORIGINS` — comma-separated extra origins.
- `SITE_URL` — canonical URL fallback used when `APP_URL` is unset.
- `NEXT_PUBLIC_AUTH_PROVIDERS` — leave unset to keep social sign-in off.
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `APPLE_CLIENT_ID`
- `APPLE_CLIENT_SECRET`
- `APPLE_APP_BUNDLE_IDENTIFIER`
- `ADMIN_SETUP_SECRET`
- `CRON_SECRET` — protects the `/api/admin/cron-*` import endpoints.
- `S3_BUCKET`
- `S3_ACCESS_KEY_ID`
- `S3_SECRET_ACCESS_KEY`
- `S3_REGION`
- `S3_ENDPOINT`
- `S3_PUBLIC_URL`

`NEXT_PUBLIC_*` values are baked in at build time, so set them before
`yarn build`.

## Scheduled imports

Protect these with `CRON_SECRET` and schedule them on the server
(`Authorization: Bearer $CRON_SECRET`, or `?token=$CRON_SECRET`):

- `POST /api/admin/cron-import` — import radio stations.
- `POST /api/admin/cron-podcasts` — import podcasts.
- `POST /api/admin/cron-health` — check station health.

The routes live in `apps/web/src/app/api/admin/`.
