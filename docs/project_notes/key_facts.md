# Key Facts

Non-sensitive project configuration and frequently-needed reference information.
**Never store passwords, API keys, tokens, or secrets here.**

## Project Overview

- **Stack**: Next.js 16.5 + Sanity v7 (embedded Studio), React 19.3.1, next-sanity 13.6
- **Studio**: Embedded inside the Next.js app at `/studio` (not a separate process)
- **Sanity Studio Route**: `app/studio/[[...tool]]/page.tsx`
- **Deployment target**: **Railway** (was incorrectly noted as Vercel — corrected 2026-12-21)

## Railway (Production)

- **Project**: `sanity-chipsxp` (workspace `ChipsXP_Studio`, id `d7765732-6071-468b-af95-def6a1982f96`)
- **Service**: `sanity-chipsxp` (id `bc509b62-dbd5-4031-9781-01bf384e6e86`)
- **Environment**: `production`
- **Repo/branch**: GitHub `chipsxp/sanity-chipsxp` @ `main` (auto-deploys on push)
- **GitHub is the deploy source**: `source.checkSuites: false`. First set 2026-12-21, found **regressed to `true`** on 2026-12-29 (which `SKIPPED` deploy `b92ce75b`); restored to `false` the same day. Deploys are triggered by pushes to `main`. Do NOT rely on local `railway up` for normal deploys.
- **Public domain**: `https://chipsxp.com` (RAILWAY_PUBLIC_DOMAIN)
- **Builder**: Railpack, Node 22, `next start`, app listens on port 8080
- **Note**: `sleepApplication: true` on the service (idle sleep). Consider disabling for always-on availability.

## GitHub Actions (Playwright CI)

- Workflow: `.github/workflows/playwright.yml`, triggered on push/PR to `main`/`master`.
- **`package-lock.json` is tracked in git** (decision reversed 2026-12-29; it was removed in commit `083e348`). This is what makes `npm ci` work in CI and makes Railway's dependency install deterministic. Never re-add it to `.gitignore`.
- The job **must** set the public Sanity env vars (`NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET`) and **must** run `npm run build` before `npx playwright test`:
  - `sanity/env.ts` throws at import without those vars, which breaks prerendering.
  - `playwright.config.ts` `webServer` runs `npm run start`, which fails without a `.next` build.
- CI is currently a **signal, not a gate** (`checkSuites: false`). Do not assume a red run blocks the deploy.
- Node pinned to `22` to match the Railway runtime.


## Domains / DNS (Cloudflare)

- `chipsxp.com` — **LIVE and working**; registered at NameSilo, delegated to Cloudflare (`andy.ns.cloudflare.com`, `rita.ns.cloudflare.com`), proxied to Railway. Serves the real home page.
- `chipsxp.co` — **NOT REGISTERED** (RDAP 404, NXDOMAIN at the .co TLD). This is why "chipsxp.co" is unreachable; it is not a DNS-record problem — the domain does not exist. Register it and point nameservers to Cloudflare if the .co is required.

## Sanity Project

- **Project ID**: `21eemdwz` (org `oEgEuuPP4`, name `AI-Enterprise-Tools`)
- **Dataset**: `production` (public ACL)
- **Deployed schema**: deployed via `npx sanity schema deploy` (workspace `default`, schemaId `_.schemas.default`) on 2026-12-21
- **CORS origins**: `http://localhost:3000`, `http://localhost:3333`, `https://chipsxp.co`, `https://chipsxp.com`
- **Existing content**: home `page` (slug `home`, id `f2581e6e-...`), `home-holiday` page, siteHeader/siteFooter — all pre-existing and published.

## Local Development

**Ports:**
- Next.js dev server: `3000`
- Sanity Studio: served from same Next.js process at `http://localhost:3000/studio`

**Commands:**
- `npm run dev` — start dev server on :3000
- `npm run build` — production build
- `npm run lint` — ESLint

## Environment Variables

Required in `.env.local` (never commit) and in Railway (production):

**Public (safe to expose — inlined into browser bundle):**
```
NEXT_PUBLIC_SANITY_PROJECT_ID=21eemdwz
NEXT_PUBLIC_SANITY_DATASET=production
NEXT_PUBLIC_SANITY_API_VERSION=   # optional, defaults to 2026-06-19
NEXT_PUBLIC_SITE_URL=             # e.g. https://chipsxp.com (used by robots/sitemap)
```

**Server-only (NEVER prefix with NEXT_PUBLIC_):**
```
SANITY_API_READ_TOKEN=            # viewer token for draft/preview reads only
SANITY_API_WRITE_TOKEN=           # editor token for server-only writes (server actions / uploads)
DATABASE_URL=                     # Railway PostgreSQL (Phase 1)
BETTER_AUTH_SECRET=               # Better Auth (Phase 1)
GITHUB_CLIENT_ID / GITHUB_CLIENT_SECRET   # GitHub OAuth (Phase 1)
```

**Security rule (ADR-012):** `NEXT_PUBLIC_SANITY_API_READ_TOKEN` was removed on 2026-12-21.
`NEXT_PUBLIC_*` vars are inlined into the browser bundle → any token with that prefix leaks.
`sanity/lib/live.ts` now passes the server-only `SANITY_API_READ_TOKEN` to `defineLive`
(next-sanity shares it with the browser securely only when Draft Mode is active).

## Image Upload Limits (ADR-010)

- Max size: **10 MB** per image
- Allowed types: JPEG, PNG, WebP, **SVG allowed** (must sanitize SVG server-side)
- Validate actual file signature and dimensions server-side, not just extension/MIME

## Key Source Files

| File | Purpose |
|------|---------|
| `sanity/env.ts` | Validates and exports env vars. Throws at startup if required vars are missing. |
| `sanity/schemaTypes/index.ts` | Schema registry — add new document/object types here |
| `sanity/structure.ts` | Controls Studio sidebar structure |
| `sanity.config.ts` | Studio config: basePath, projectId, dataset, plugins, schema |
| `sanity.cli.ts` | Sanity CLI config — reads same env vars as the app |
| `sanity/lib/live.ts` | Exports `sanityFetch` and `SanityLive` for live content |
| `sanity/lib/client.ts` | Raw Sanity client (use `sanityFetch` in Server Components instead) |
| `sanity/lib/image.ts` | Exports `urlFor` for building image URLs from Sanity image refs |

## Path Aliases

- `@/*` → repo root (e.g. `@/sanity/lib/client`)

## Data Fetching Conventions

- Server Components: use `sanityFetch` from `sanity/lib/live.ts`
- Add `<SanityLive />` to root layout for live content updates
- Raw `client` from `sanity/lib/client.ts` only for non-Next.js contexts (e.g. scripts)
- Images: use `urlFor(imageRef)` from `sanity/lib/image.ts`

## Important Notes

- **Next.js 16 has breaking changes** — read `node_modules/next/dist/docs/` before writing Next.js code
- **Strict typing rules (ADR-013)**: no `null` and no `any` in hand-written code — use `undefined`/`<></>`; enforced by eslint `no-restricted-syntax`
- **Images (ADR-014)**: render via `{ Image } from "next-sanity/image"` (named import); no raw `<img>`; `priority` is deprecated in Next 16 → `preload`
- Sanity v7 API — check the sanity-best-practices skill or Sanity docs before writing Sanity-specific code
- Sanity has NO default admin login — Studio sign-in uses sanity.io accounts; admin = project owner/membership (see docs/project_notes/bugs.md for the 2026-12-28 upgrade history: next 16.5.3, sanity 7.1.0, single @sanity/client 8.18.0)
