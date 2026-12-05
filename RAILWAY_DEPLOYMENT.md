# X2-iDoc Railway + Cloudflare deployment

This deployment keeps the existing React site on Cloudflare Pages and R2 for managed files. Railway runs the two server-side applications and their PostgreSQL databases.

## Target architecture

- Cloudflare Pages: `UI_4` React/Vite frontend
- Railway service `x2-idoc-api`: Fastify student API
- Railway service `x2-idoc-directus`: Directus CMS
- Railway PostgreSQL `Student-Postgres`: authentication and learning progress
- Railway PostgreSQL `Directus-Postgres`: Directus schema and content
- Cloudflare R2 bucket: Directus-managed XML, PDF, image, CSV and GLB files

Do not commit real passwords, API keys, database URLs or R2 credentials.

## 1. Create the Railway project

Create one Railway project and add two PostgreSQL services named `Student-Postgres` and `Directus-Postgres`.

## 2. Deploy the Fastify API

1. Add a GitHub service from this repository.
2. Set its Railway root directory to `/backend`.
3. Railway will use `backend/railway.toml` and `backend/Dockerfile`.
4. Add the variables from `backend/.env.railway.example`.
5. Reference `Student-Postgres.DATABASE_URL` for `DATABASE_URL`.
6. Generate a Railway public domain for the service.
7. Verify `https://<api-domain>/health` returns `{ "status": "ok" }`.

The container runs all idempotent SQL migrations before starting Fastify.

## 3. Deploy Directus

1. Add another GitHub service from this repository.
2. Set its Railway root directory to `/directus`.
3. Railway will use `directus/railway.toml` and `directus/Dockerfile`.
4. Add the variables from `directus/.env.railway.example`.
5. Reference `Directus-Postgres.DATABASE_URL` for `DB_CONNECTION_STRING`.
6. Generate a Railway public domain and set it as `PUBLIC_URL`.
7. Verify `https://<directus-domain>/server/health` succeeds, then sign in to `/admin`.

R2 must have an S3 API token with object read/write access to the selected bucket. Directus remains the public asset gateway; the R2 bucket can stay private.

## 4. Bootstrap Module 1 in remote Directus

Run these commands locally from the repository root after remote Directus is healthy. Replace placeholders only in the shell environment; never save the real password in the repository.

```powershell
$env:DIRECTUS_URL = 'https://<directus-domain>'
$env:DIRECTUS_ADMIN_EMAIL = '<admin-email>'
$env:DIRECTUS_ADMIN_PASSWORD = '<admin-password>'

./directus/scripts/setup-module-one.ps1 `
  -BaseUrl $env:DIRECTUS_URL `
  -AdminEmail $env:DIRECTUS_ADMIN_EMAIL `
  -AdminPassword $env:DIRECTUS_ADMIN_PASSWORD

node ./directus/scripts/seed-module-one-experience.mjs
node ./directus/scripts/upload-module-one-assets.mjs
```

The setup script creates the collections and relationships. The seed script loads the seven-stage experience, public read permissions, hotspots, requirements, options and S1000D bicycle assets. The upload script adds the pump model, drawings, BOM, report and procedures. With the R2 storage variables enabled, all uploaded files are stored in R2.

## 5. Configure Cloudflare Pages

Use these Pages build settings:

- Root directory: `UI_4`
- Build command: `npm ci && npm run build`
- Build output directory: `dist`
- Production branch: `main`

Add these production environment variables:

```text
VITE_STUDENT_API_URL=/api
VITE_DIRECTUS_URL=https://<directus-domain>
API_ORIGIN=https://<api-domain>
```

`API_ORIGIN` is a Cloudflare Pages runtime variable used by `UI_4/functions/api/[[path]].js`. The browser calls the same-origin `/api` route and the Pages Function forwards the request to Railway. This keeps the session cookie first-party and avoids cross-site-cookie failures between `pages.dev` and `railway.app`.

Set `FRONTEND_ORIGIN=https://x2-idoc.pages.dev` and `SESSION_COOKIE_SAME_SITE=lax` on Fastify. Set `CORS_ORIGIN=https://x2-idoc.pages.dev` on Directus. If a custom frontend domain is added later, update the relevant origins and redeploy the services.

`UI_4/public/_redirects` provides the SPA fallback required for direct navigation to learning and password-setup routes.

## 6. Configure Resend

In the Fastify Railway service, set:

```text
EMAIL_PROVIDER=resend
RESEND_API_KEY=<secret>
EMAIL_FROM=X2-iDoc <accounts@<verified-domain>>
```

The sender domain must be verified in Resend. Test registration and the set-password link using the public Pages URL.

## 7. Management-demo acceptance check

1. Open the Pages URL in a private browser window.
2. Register or sign in as the demo student.
3. Confirm Stage 1 starts at 0% and later stages are locked.
4. Complete the bicycle hotspots and open all three formatted S1000D readers.
5. Confirm progress survives a refresh.
6. Complete Stages 2 and 3.
7. In Stage 4, open impeller access, select `X2-PMP-003`, confirm serviceability and collect all five requirements.
8. Complete Stages 5–7 and verify the 100% mission debrief.
9. Sign in to Directus and edit one safe text field; confirm the published frontend reflects it after refresh.

## Production follow-up

For the management MVP, the Railway-provided domains are sufficient. Before a real student pilot, use custom domains so the frontend and API are same-site, add database backups/monitoring, rotate bootstrap secrets, restrict CORS to final domains and complete security/load testing.
