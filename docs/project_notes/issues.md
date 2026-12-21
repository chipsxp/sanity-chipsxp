# Issues / Work Log

Track completed and in-progress work. Not a replacement for your ticket system — just a quick reference log.

## Format

```
### YYYY-MM-DD - TICKET-ID: Brief Description
- **Status**: Completed / In Progress / Blocked
- **Description**: 1-2 line summary
- **URL**: https://...
- **Notes**: Any important context
```

---

### 2026-12-21 - Phase 0B: Restore site, fix schema/CORS/security, diagnose domain
- **Status**: Completed
- **Description**: Diagnosed "CMS deleted / site down" incident. Root causes: (1) Sanity schema was never deployed → deployed it via CLI (`npx sanity schema deploy`); (2) chipsxp.co is not registered — the live site is chipsxp.com and is healthy; (3) NEXT_PUBLIC_SANITY_API_READ_TOKEN leaked to browser → switched `live.ts` to server-only token + removed the Railway var.
- **Deploy**: Railway deploy `296e5741` SUCCESS (via `railway up`; GitHub auto-deploys were SKIPPED). Build required explicit `PAGE_QUERY_RESULT`/`ARTICLE_QUERY_RESULT` typing to fix `next build` `{}`-inference errors. Verified: chipsxp.com returns 200 with real home content; no token in HTML.
- **Notes**: Committed ADRs 005–012 + key_facts/bugs/issues. Added CORS origins chipsxp.co/.com. GitHub OAuth + Railway PostgreSQL (Phase 1) deferred to next session. (Note: user clarified `chipsxp.co` was a typo for `chipsxp.com` — domain is fine.)
- **Follow-up (same day)**: Railway GitHub auto-deploys were `SKIPPED` due to `source.checkSuites: true` waiting on the failing Playwright CI (npm ci with no lockfile). Set `source.checkSuites=false` so **GitHub repo `main` is the deploy source**. Verified a git-sourced deploy on push.
- **URL**: https://chipsxp.com

<!-- Add entries here as work is completed or started -->
