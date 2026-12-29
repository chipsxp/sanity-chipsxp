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

### 2026-12-28 - Image Conversion Gotchas (next-sanity/image + strict-null feedback)
- **Issue**: Converting blocks to `next-sanity/image` failed typecheck with TS2613 (no default export); project lint (11 errors) then flagged every `null` I had written.
- **Root Cause**: `next-sanity@13.6.1` exports `Image` as a **named** export only; and this project bans `null` via eslint `no-restricted-syntax` (strict-typing policy since formalized in ADR-005) — I had used `T | null`, `return null`, `useRef<T | null>(null)`, plus a synchronous setState-in-effect pattern in SearchBlock.
- **Solution**: `{ Image } from "next-sanity/image"`; all nulls → `undefined`/`<></>`; SearchBlock: setState only in event handlers and async debounce callbacks (fixes `react-hooks/set-state-in-effect`). Result: typecheck clean, lint 0 errors 0 warnings.
- **Prevention**: In this repo: no `null`, no `any` (ADR-005); images via next-sanity Image (ADR-006); run `npm run lint` alongside `typecheck` after UI work.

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

### 2026-06-19 - Next-Sanity Typegen Naming Mismatch
- **Issue**: TypeScript error `has no exported member named 'PAGE_QUERYResult'` after running Sanity Typegen.
- **Root Cause**: `sanity typegen` uses the exact casing of the query constant (e.g. `const PAGE_QUERY`). If the constant is all caps with an underscore, it generates `PAGE_QUERY_RESULT`, not `PAGE_QUERYResult`.
- **Solution**: Changed type imports in components to explicitly use `PAGE_QUERY_RESULT` instead of assuming camelCase `Result` suffix.
- **Prevention**: Always check the generated `sanity.types.ts` file for the exact name of the generated type, rather than guessing the suffix.

<!-- Add entries here as bugs are encountered and resolved -->
