# C-LAB CREATORS

Next.js 16 (App Router, JavaScript, Tailwind CSS) site. Content comes from the backend GraphQL API at `/api/graphql`, authenticated with an `X-API-Key` header. All API calls run on the server.

## Requirements

- Node.js 22 (see `.nvmrc`; minimum 20.9). `.npmrc` sets `engine-strict`, so installs fail on an older Node.
- npm (commit `package-lock.json`; install with `npm ci`)

## Local development

```bash
nvm use
npm ci
cp .env.example .env.local   # then fill in the values
npm run dev                  # http://localhost:3000
```

## Environment variables

| Name | Used at | Purpose |
| --- | --- | --- |
| `GRAPHQL_ENDPOINT` | build + runtime | Backend GraphQL URL |
| `GRAPHQL_API_KEY` | build + runtime | Sent as `X-API-Key`; server-only |
| `MEDIA_HOSTNAME` | build | Allowed host for `next/image` remote images |
| `SITE_URL` | build + runtime | Public site URL for canonical links |
| `REVALIDATE_SECRET` | runtime | Secret for `POST /api/revalidate` |

Pages are prerendered during `next build`, so the API must be reachable and the env file present on the machine that runs the build.

## GraphQL

- Schema: `graphql/schema.graphql` (replace it when the backend schema changes).
- Queries: `lib/graphql/queries/*.js`, written as `/* GraphQL */` template strings and wrapped in `"use cache"` functions with `cacheLife`.
- Client: `lib/graphql/client.js` (`server-only`).
- `npm run codegen` validates every query against the schema and writes types to `lib/graphql/__generated__/types.d.ts`; use them through JSDoc.
- Normalizers in `lib/normalize.js` handle Odoo quirks (see `docs/data-mapping.md`).
- Cached data refreshes hourly in production. `next dev` expires CMS reads after a couple of seconds, so a browser refresh picks up backend publish/draft changes. To refresh a production cache now: `curl -X POST -H "x-revalidate-secret: $REVALIDATE_SECRET" <site>/api/revalidate` (optional JSON body `{"tags":["project-47"]}`).

## Routes

- `/` redirects to the newest year that has projects (currently `/2024`).
- `/[year]`: projects, artists, observers and recent events of that year.
- `/[year]/projects/[id]`: project detail.

## Deploying to a server (DigitalOcean droplet / AWS EC2)

Same steps on every host, behind Nginx with PM2:

```bash
git pull
nvm install && nvm use
npm ci
# .env.production must exist with the values for this host
npm run build
pm2 start ecosystem.config.cjs   # first time; later: pm2 reload creators
```

- The app listens on `PORT` (default 3030). Nginx proxies to `http://127.0.0.1:3030`.
- `next.config.mjs` sends `X-Accel-Buffering: no` so Nginx streams responses.
- Health check: `GET /api/health` returns `{ "ok": true }`.
