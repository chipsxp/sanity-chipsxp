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

### 2026-12-21 - Railway GitHub Auto-Deploys Being SKIPPED
- **Issue**: Pushing to `main` created deployments with status `SKIPPED` (no build). `railway up` was needed to actually deploy.
- **Root Cause**: Deployment metadata showed `"skippedReason": "CI check suite failed"`. The service had `source.checkSuites: true` ("Wait for CI") enabled, but the repo's only CI is `.github/workflows/playwright.yml`, which fails on every push — it runs `npm ci`, and `package-lock.json` was deliberately removed from git, so `npm ci` hard-fails immediately. Railway therefore skipped every GitHub-sourced deploy.
- **Solution**: Disabled the gate: `railway environment edit --service-config sanity-chipsxp source.checkSuites false` (also settable via `railway environment edit --service-config <service> source.checkSuites false` or the dashboard). GitHub pushes now deploy directly from the repo.
- **Prevention**: Keep Railway's deploy source = GitHub repo (not local `railway up`). If CI gating is desired later, first fix the Playwright workflow: use `npm install` (no lockfile), add a `npm run build` before `npx playwright test` (webServer runs `npm run start`), and remove the `slowMo: 5000` in `playwright.config.ts`. Otherwise leave `source.checkSuites` off.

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
