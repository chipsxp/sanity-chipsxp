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
- **Status**: Completed (pending deploy of security fix)
- **Description**: Diagnosed "CMS deleted / site down" incident. Root causes: (1) Sanity schema was never deployed → deployed it via CLI; (2) chipsxp.co is not registered — the live site is chipsxp.com and is healthy; (3) NEXT_PUBLIC_SANITY_API_READ_TOKEN leaked to browser → removed. Added chipsxp.co/.com CORS origins. Verified pre-existing content (home page, header, footer) is intact and published.
- **Notes**: Committed ADRs 005–011, updated key_facts, bugs, issues. Pending: push `sanity/lib/live.ts` fix + docs to `main` to trigger Railway redeploy. GitHub OAuth provisioning deferred to next session.
- **URL**: https://chipsxp.com

<!-- Add entries here as work is completed or started -->
