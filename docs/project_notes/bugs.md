# Bug Log

Bugs encountered and their solutions. Keep entries brief. Add new entries at the top.

## Format

```
### YYYY-MM-DD - Brief Description
- **Issue**: What went wrong
- **Root Cause**: Why it happened
- **Solution**: How it was fixed
- **Prevention**: How to avoid it in the future (optional)
```

---

### 2026-12-29 - Playwright CI Red on Every Push (missing build step, missing env vars)
- **Issue**: Every push to `main` failed the Playwright suite in ~17s–2m. Because Railway's `source.checkSuites` had also regressed to `true`, the failed CI made Railway mark deploys `SKIPPED` — so the site silently stayed on the old build.
- **Root Cause**: Three stacked problems. (1) `package-lock.json` was deliberately untracked, so `npm ci` failed instantly. (2) After the lockfile was re-tracked, `playwright.config.ts` `webServer` runs `npm run start`, but the workflow never built — `[WebServer] Error: Could not find a production build in the '.next' directory.` (3) `.env*` is gitignored and the workflow set no env, while `sanity/env.ts` throws at import when `NEXT_PUBLIC_SANITY_PROJECT_ID` / `NEXT_PUBLIC_SANITY_DATASET` are absent — so a build step alone would only have moved the failure earlier. `launchOptions.slowMo: 5000` also paused every action 5s in CI.
- **Solution**: Committed the regenerated lockfile (pins sanity 7.1.0 / next 16.5.3), added job-level `env:` with the public non-secret Sanity vars, added an `npm run build` step, pinned Node 22, removed `slowMo`, made the reporter CI-safe, and restored `source.checkSuites=false` via `railway environment edit`. Verified locally: `npm run build` then `next start` served `/` and `/studio` with HTTP 200.
- **Prevention**: Any Playwright/webServer setup needs build-before-start plus the env the app asserts on at import. After changing Railway service config, re-read it later — `checkSuites` silently reverted once. Prefer `checkSuites=false` plus a green CI signal until the suite is trusted.

---

### 2026-12-29 - Two Unsynced Laptops Diverged; ADR Numbers Collided
- **Issue**: The same repo was worked on from two laptops with no syncing. Laptop A (this machine) sat at the clone commit `d3dc2fd` with ~3,400 lines of uncommitted Dec 28-29 work, while laptop B pushed 5 commits to `origin/main` (Dec 21). Neither side could see the other's changes.
- **Root Cause**: No commit discipline (a full day of work never committed) plus `package-lock.json` being gitignored, which let each machine resolve `^` ranges independently. Laptop B's `sanity/lib/live.ts` still had the pre-ADR-012 `NEXT_PUBLIC_SANITY_API_READ_TOKEN`; laptop B's build fixes used `| null`, which laptop A's ESLint rule forbids. Both laptops independently authored "ADR-005" and "ADR-006" for different decisions.
- **Solution**: Safety-committed laptop A to `wip/laptop-a-dec29` + `git bundle` backup, fast-forwarded `main` to `origin/main`, then merged. Kept origin's `live.ts` security fix and the `*_QUERY_RESULT` casts; kept laptop A's dependency upgrade, TypeGen config, and new blocks. Renumbered laptop A's ADRs to ADR-013/ADR-014 (ADR-012 is referenced in code so origin's numbering was preserved) and updated all doc references. Changed the three `| null` casts to `| undefined` to satisfy ADR-013. Verified: eslint 0, `tsc --noEmit` 0, `next build` 6/6 routes.
- **Prevention**: Commit at least daily and push a `wip/*` branch at the end of every session so GitHub is the backup. `git pull --rebase` before starting work on either machine. Added `.gitattributes` (`text=auto eol=lf`, explicit `binary`) to stop the cross-machine CRLF/UTF-16 corruption. Never assign an ADR number without checking the current max on `main`.

---

### 2026-12-28 - Image Conversion Gotchas (next-sanity/image + strict-null feedback)
- **Issue**: Converting blocks to `next-sanity/image` failed typecheck with TS2613 (no default export); project lint (11 errors) then flagged every `null` I had written.
- **Root Cause**: `next-sanity@13.6.1` exports `Image` as a **named** export only; and this project bans `null` via eslint `no-restricted-syntax` (strict-typing policy since formalized in ADR-013) — I had used `T | null`, `return null`, `useRef<T | null>(null)`, plus a synchronous setState-in-effect pattern in SearchBlock.
- **Solution**: `{ Image } from "next-sanity/image"`; all nulls → `undefined`/`<></>`; SearchBlock: setState only in event handlers and async debounce callbacks (fixes `react-hooks/set-state-in-effect`). Result: typecheck clean, lint 0 errors 0 warnings.
- **Prevention**: In this repo: no `null`, no `any` (ADR-013); images via next-sanity Image (ADR-014); run `npm run lint` alongside `typecheck` after UI work.

### 2026-12-28 - Typegen Dropped PAGE_QUERY Types (over-narrow `path` glob)
- **Issue**: After running `npm run typegen` (post sanity v7 upgrade), `sanity.types.ts` lost `PAGE_QUERY_RESULT` (~785 lines) and its `SanityQueries` augmentation → 7 × TS2305 in components + 15 × TS2339 `{}` errors in `app/page.tsx` returned.
- **Root Cause**: `sanity.cli.ts` typegen config had `path: "./app/**/*.{ts,tsx}"`, which misses `sanity/lib/queries.ts` (where `PAGE_QUERY` lives). TypeGen rewrites the whole file from what it finds — unmatched queries are silently deleted, not just omitted.
- **Solution**: Removed the explicit `path` (CLI default globs scan the project minus node_modules). Re-ran `npx sanity schema extract --force && npx sanity typegen generate` — output confirms "2 queries in 2 files"; full `tsc --incremental false` clean.
- **Prevention**: After any typegen run, verify the "N queries" count matches expectations and re-run `npm run typecheck`. Also beware: a stale root `tsconfig.tsbuildinfo` can make `tsc` falsely PASS (or fail with TS6053) — delete it when `.next` or generated files change underneath it.

### 2026-12-28 - Sanity v7 Upgrade (test -> verified working)
- **Issue**: Upgraded `sanity` 6.25.0 -> 7.1.0, `@sanity/vision` -> 7.1.0, `@sanity/color-input` -> 7.0.3, plus `react`/`react-dom` 19.2.4 -> 19.3.1 (sanity v7 peers require `^19.3.1`).
- **Root Cause**: n/a — planned major upgrade; done as a test with full verification.
- **Solution**: Install order matters: `npm install` rejected sanity@7 while react was still 19.2.4 and while v6 copies of vision/color-input were mid-tree. Fix: bump react/react-dom first, then install `sanity@7.1.0 @sanity/vision@7.1.0 @sanity/color-input@7.0.3` together in one transaction. Verified: single `@sanity/client@8.18.0` everywhere (v7 still targets client v8, so no TypeGen-duplication regression), typecheck clean, full `next build` passes all 6 routes. Audit: 20 (18 moderate, 2 high), 0 critical.
- **Prevention**: Sanity majors must move as a set (sanity + @sanity/vision + color-input + react peers). `npm run typegen` requires interactive/API auth context; local schemaTypes unchanged by v7 so existing sanity.types.ts remained valid.

### 2026-12-28 - Next.js Critical Vulnerabilities Patched (16.2.9 -> 16.5.3)
- **Issue**: `npm audit` reported 2 critical advisories, all in `next` <= 16.4.4 (Server Action RCE/SSRF, Image Optimization RCE/DoS, cache poisoning, middleware bypass).
- **Root Cause**: Project pinned `next@16.2.9`; fixes landed in the 16.5.x line.
- **Solution**: Targeted upgrade `next@16.5.3` + `eslint-config-next@16.5.3` (kept exact pins). Avoided `npm audit fix --force` per request (criticals only) — remaining 17 moderate/2 high (sanity/oclif/minimatch chain) intentionally left. Verified: 0 criticals, `npm run typecheck` clean, full `next build` (Turbopack) succeeded.
- **Prevention**: Run `npm run typecheck` + `npm audit` after dependency bumps. Gotcha: if `tsc` throws `TS6053` for missing `.next/types/*` files after deleting/rebuilding `.next`, delete the stale root `tsconfig.tsbuildinfo` (tsconfig has `incremental: true`).

### 2026-12-28 - sanityFetch Returns `{}` (Duplicate @sanity/client Copies)
- **Issue**: 19 TypeScript errors (`TS2339: Property '...' does not exist on type '{}'`) across `app/page.tsx` and `app/articles/[slug]/page.tsx` even though `sanity.types.ts` contained correct `PAGE_QUERY_RESULT` / `ARTICLE_QUERY_RESULT` types.
- **Root Cause**: `next-sanity@13.5.1` pinned its own nested `@sanity/client@7.28.0` while `sanity@6.25.0` hoisted `@sanity/client@8.17.0`. TypeGen's `declare module "@sanity/client"` augmentation applied only to the hoisted v8 copy, so next-sanity's `ClientReturn` looked up an empty `SanityQueries` map and fell back to `{}`.
- **Solution**: Upgraded to `next-sanity@^13.6.1` (depends on `@sanity/client@^8.18.0`), deduping to a single v8 client. Remaining `TS2322` errors from `StegaBranded` data vs clean component prop types were fixed by passing `stega: false` to the two rendering `sanityFetch` calls (no `stega.studioUrl` is configured, so branding was unused).
- **Prevention**: Keep Sanity package majors aligned (`npm ls @sanity/client` should show ONE version). TypeGen is now enabled in `sanity.cli.ts`; run `npm run typegen` after schema/query changes and `npm run typecheck` before committing.

---
### 2026-12-21 - Railway GitHub Auto-Deploys Being SKIPPED
- **Issue**: Pushing to `main` created deployments with status `SKIPPED` (no build). `railway up` was needed to actually deploy.
- **Root Cause**: Deployment metadata showed `"skippedReason": "CI check suite failed"`. The service had `source.checkSuites: true` ("Wait for CI") enabled, but the repo's only CI is `.github/workflows/playwright.yml`, which fails on every push — it runs `npm ci`, and `package-lock.json` was deliberately removed from git, so `npm ci` hard-fails immediately. Railway therefore skipped every GitHub-sourced deploy.
- **Solution**: Disabled the gate: `railway environment edit --service-config sanity-chipsxp source.checkSuites false` (also settable via `railway environment edit --service-config <service> source.checkSuites false` or the dashboard). GitHub pushes now deploy directly from the repo.
- **Prevention**: Keep Railway's deploy source = GitHub repo (not local `railway up`). If CI gating is desired later, first fix the Playwright workflow: ~~use `npm install` (no lockfile)~~ **(superseded 2026-12-29 — `package-lock.json` is tracked again, so `npm ci` is correct and must stay)**, add a `npm run build` before `npx playwright test` (webServer runs `npm run start`), and remove the `slowMo: 5000` in `playwright.config.ts`. Otherwise leave `source.checkSuites` off. → All three were done on 2026-12-29; see the CI entry above.

---

### 2026-12-21 - `next build` Fails on `article` Typed as `{}` (articles page)
- **Issue**: Railway build failed: `app/articles/[slug]/page.tsx:37 Type error: Property 'title' does not exist on type '{}'`. Local `npx tsc --noEmit` passed (exit 0) — only `next build` failed because Next's generated `.next/types` produces a different/different-wider inference environment for `sanityFetch`.
- **Root Cause**: `sanityFetch`'s generic inference from the inline `defineQuery` resolved `data` to `{}` under `next build`. The generated `ARTICLE_QUERY_RESULT` type existed in `sanity.types.ts` but was not applied to `data`.
- **Solution**: Imported `ARTICLE_QUERY_RESULT` from `@/sanity.types` and typed `const article = data as ARTICLE_QUERY_RESULT | null;`. Verified `npm run build` passes locally.
- **Prevention**: When `sanityFetch` uses an inline query and `next build` type-checks differ from bare `tsc`, explicitly annotate result types from generated `*_RESULT` types. Always validate with a real `next build`, not just `tsc`.

---

### 2026-12-21 - Sanity Schema Was Never Deployed (CMS "appears deleted")
- **Issue**: Site/Studio seemed broken; CMS content "appeared deleted." A slug-conflict validation error ("slug.not-unique: home") surfaced when creating content.
- **Root Cause**: The `production` dataset existed with all content intact, but **no schema had ever been deployed** to the Content Lake (`get_schema` returned `schema.not_deployed`). The local Studio files defined types, but the Content Lake had no deployed schema → Studio validation, TypeGen, and publish-time validation were broken. Content was NOT deleted.
- **Solution**: Ran `npx sanity schema deploy --workspace default` from the repo (Sanity CLI v7.2.3). Verified types (page, article, comment, siteHeader, siteFooter) now present via `get_schema`.
- **Prevention**: After any schema change, run `npx sanity schema deploy`. Confirm with `get_schema` before assuming data loss. Never use the MCP `deploy_schema` tool while local Studio files are authoritative.

### 2026-12-21 - chipsxp.co Returns NXDOMAIN (Domain Not Registered)
- **Issue**: `https://chipsxp.co` unreachable ("No such host is known"); assumed a Cloudflare DNS record problem.
- **Root Cause**: `chipsxp.co` is **not registered**. RDAP for `chipsxp.co` returns HTTP 404; NS query via 1.1.1.1 returns NXDOMAIN. Only `chipsxp.com` is registered (NameSilo) and delegated to Cloudflare. The working site is `https://chipsxp.com`.
- **Solution**: None needed for `.com` (already works). To use `.co`: register it, set nameservers to Cloudflare (`andy.ns.cloudflare.com`, `rita.ns.cloudflare.com`), add the zone in Cloudflare, and add a proxied A/CNAME → Railway.
- **Prevention**: Verify domain registration + delegation (`RDAP` / `nslookup -type=NS domain 1.1.1.1`) before debugging Cloudflare records.

### 2026-12-21 - NEXT_PUBLIC_SANITY_API_READ_TOKEN Leaked to Browser
- **Issue**: `sanity/lib/live.ts` referenced `NEXT_PUBLIC_SANITY_API_READ_TOKEN` as the `browserToken`; the Railway env var was set with the NEXT_PUBLIC_ prefix.
- **Root Cause**: NEXT_PUBLIC_* vars are inlined into the client bundle at build time → the read token could be extracted from browser JS.
- **Solution**: Switched `browserToken` to the server-only `SANITY_API_READ_TOKEN`; deleted `NEXT_PUBLIC_SANITY_API_READ_TOKEN` from Railway. (Redeploy required to rebuild without the inlined value.)
- **Prevention**: Never prefix tokens/secrets with `NEXT_PUBLIC_`. Audit client bundles for Sanity tokens after changes.

---

### 2026-06-19 - Next-Sanity Typegen Naming Mismatch
- **Issue**: TypeScript error `has no exported member named 'PAGE_QUERYResult'` after running Sanity Typegen.
- **Root Cause**: `sanity typegen` uses the exact casing of the query constant (e.g. `const PAGE_QUERY`). If the constant is all caps with an underscore, it generates `PAGE_QUERY_RESULT`, not `PAGE_QUERYResult`.
- **Solution**: Changed type imports in components to explicitly use `PAGE_QUERY_RESULT` instead of assuming camelCase `Result` suffix.
- **Prevention**: Always check the generated `sanity.types.ts` file for the exact name of the generated type, rather than guessing the suffix.

<!-- Add entries here as bugs are encountered and resolved -->
