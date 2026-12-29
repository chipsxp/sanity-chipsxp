# Developer Community Expansion — Implementation Plan

> **Status:** Approved for implementation  
> **Current phase:** Phase 0 — Architecture and policy alignment  
> **Overall progress:** 0% implemented; architecture plan approved  
> **Plan approved:** 2026-12-19  
> **Last updated:** 2026-12-19  
> **Scope:** Developer profiles, completed deployed repositories, ongoing projects, collaboration requests, and authenticated developer dashboards.

This is the durable working copy of the approved plan. Use it as both the implementation guide and the progress record. Update the snapshot, phase checkboxes, and progress log as work advances.

---

## 1. How To Use This Document

### Status markers

- `[ ]` — Not started
- `[~]` — In progress
- `[x]` — Complete and verified
- `[!]` — Blocked; record the reason in the progress log
- `[–]` — Deferred or intentionally skipped; record the reason

### Rules for maintaining progress

1. Check a task only after its code is present and its relevant validation has passed.
2. Do not mark a phase complete until every exit criterion is satisfied.
3. Update **Current Progress Snapshot** whenever the active phase or percentage changes.
4. Add one dated entry to the **Progress Log** for each meaningful work session.
5. Record new architectural decisions in `docs/project_notes/decisions.md`.
6. Record defects and their prevention notes in `docs/project_notes/bugs.md`.
7. Record configuration changes in `docs/project_notes/key_facts.md`.
8. Never store credentials, OAuth secrets, API tokens, or private applicant data in this file.
9. Preserve existing unrelated working-tree changes.
10. The newest verified implementation status overrides assumptions in this original plan.

### Definition of done for every feature

- Server-side validation exists in addition to browser validation.
- Authentication and resource ownership are checked inside every mutation.
- Public and private data are stored in the correct system.
- Loading, empty, error, unauthorized, and success states exist.
- Keyboard and screen-reader behavior has been checked.
- Responsive behavior has been checked on desktop and mobile.
- Unit/integration coverage exists for validation and authorization rules.
- TypeGen, TypeScript, ESLint, production build, and relevant Playwright tests pass.
- Documentation and progress checkboxes have been updated.

---

## 2. Current Progress Snapshot

### Status by phase

- `[x]` **Phase 0A — Plan approved** — 2026-12-19
- `[~]` **Phase 0B — Decisions and policy alignment** (policies/ADRs done; Better Auth + GitHub OAuth verification deferred to next session)
- `[ ]` **Phase 1 — Authentication and ownership foundation**
- `[ ]` **Phase 2 — Schemas, taxonomy, and TypeGen**
- `[ ]` **Phase 3 — Developer profile vertical slice**
- `[ ]` **Phase 4 — Completed repositories vertical slice**
- `[ ]` **Phase 5 — Ongoing projects and collaboration**
- `[ ]` **Phase 6 — Hardening, testing, and launch**

### Current next action

Approve and document the Phase 0 decisions, then install and verify the authentication/database foundation. Do not begin public authoring forms before ownership and privacy boundaries are proven.

### Active blockers

- None recorded.

### Working-tree caution

The repository already has unrelated local changes, including `.gitignore` and `graphify-out/*`. Do not discard, reset, or overwrite them while implementing this plan.

---

## 3. Baseline: What Exists Today

### Verified stack

- Next.js `16.2.9` with the App Router
- React `19.2.4`
- Sanity `6.1.0`
- `next-sanity` `13.1.1`
- `@sanity/image-url` `2.1.1`
- Radix UI Themes and Tailwind CSS
- Playwright
- Embedded Sanity Studio at `/studio`
- Railway deployment target
- Node.js `v24.22.3`, npm `11.19.1`

Package versions are authoritative when project notes are stale.

### Existing Sanity conventions

- Public pages use `sanityFetch` from `sanity/lib/live.ts`.
- `<SanityLive />` is mounted in the root layout.
- Public published reads need no token.
- `urlFor` builds Sanity image URLs.
- `accessibleImage` provides hotspot support, alt text, optional ARIA label, and optional link.
- `portableText` currently includes page-builder blocks that are inappropriate for unrestricted user content.
- Assets are served from `cdn.sanity.io`, already allowed by `next.config.ts`.
- The Studio is embedded and is intended for trusted content administrators.

### Missing capabilities

- Registration and sign-in
- Durable user accounts and sessions
- Developer profile documents
- Developer directory and profile pages
- Completed repository documents and directory
- Ongoing project documents and directory
- Image upload from public users
- Ownership and ownership-based authorization
- Private collaboration applications
- Dashboard routing, forms, and workflows
- Moderation and abuse controls

### Existing security issue to resolve

`sanity/lib/live.ts` currently references `NEXT_PUBLIC_SANITY_API_READ_TOKEN`. Public-prefixed environment variables can be shipped to browsers. During Phase 1:

- Verify whether this variable is configured anywhere.
- Remove browser token use if it is not strictly necessary.
- Prefer anonymous published reads for public content.
- Keep draft reads and all writes server-only.
- Audit client bundles and public environment variables for Sanity tokens.
- Use separate tokens per environment and purpose.

---

## 4. Approved Architectural Direction

### 4.1 Application boundaries

1. **Public community site**
   - Visitors browse public developer profiles, completed deployed work, and ongoing projects.
   - Displays published Sanity content only.

2. **Developer dashboard**
   - Authenticated developers manage only their own profile, projects, images, roles, and applications.
   - Implemented as custom Next.js pages and forms, not unrestricted Sanity Studio access.

3. **Admin/moderation area**
   - Trusted administrators manage skills, publishing policy, reports, takedowns, collaborators, and staff picks.
   - Existing embedded Studio remains available for trusted content staff.

### 4.2 Data stores

**Sanity Content Lake — public content**

- Developer profiles intended for publication
- Completed and ongoing project showcases
- Public help-wanted roles
- Public collaborator credits
- Shared skills/taxonomy
- Profile and project images

**PostgreSQL on Railway — private operational data**

- Better Auth users, accounts, sessions, and verification records
- Auth-user-to-Sanity-profile mapping
- Collaboration applications and private messages
- Route and slug reservations
- Application status transitions
- Roles, moderation records, and audit events where needed

**Why PostgreSQL instead of a private Sanity dataset**

- A private Sanity dataset requires a paid Growth plan.
- Ordinary references do not cross datasets.
- Cross-dataset references are an Enterprise feature.
- Better Auth benefits from durable database-backed accounts and sessions.
- Reusing PostgreSQL for private collaboration data avoids a second privacy boundary and keeps private data out of public Content Lake queries.

### 4.3 Approved authentication recommendation

Use **Better Auth + GitHub OAuth + database-backed sessions**, with final package/adapter verification performed during Phase 0.

Initial user flow:

1. Visitor selects **Continue with GitHub**.
2. Better Auth creates or verifies the account and session.
3. User is redirected to dashboard onboarding.
4. On first profile creation, the server validates the session, creates the Sanity profile, and links the auth user to the generated Sanity document ID in PostgreSQL.
5. The profile remains a draft until published.
6. Every dashboard request resolves the authenticated user to an authorized profile.
7. Ownership is never taken from hidden fields or request payloads.

### 4.4 Authoritative privacy semantics

- **Published + public:** Listed publicly and reachable by URL.
- **Published + unlisted:** Excluded from listings/sitemaps but still publicly reachable by direct URL or API query.
- **Draft/unpublished:** Not visible through a public published-content query.
- **Private data:** Stored in PostgreSQL or server-only systems, never in public Sanity documents.

Do not describe “unlisted” content as private.

### 4.5 Unified project lifecycle

Use one `developerProject` document type for both completed repositories and ongoing projects.

- `/repos` selects completed/archived projects with a deployment URL.
- `/projects` selects planning, active, and paused projects.
- A lifecycle change preserves the same document, images, references, and collaboration history.
- Previous route URLs redirect to the new canonical route after a transition.

---

## 5. System Flow

```text
Visitor
  └─ Public Next.js pages
       ├─ Anonymous Sanity reads (published profile/project content)
       └─ Public assets from cdn.sanity.io

GitHub OAuth
  └─ Better Auth
       ├─ PostgreSQL: auth user, account, session
       └─ PostgreSQL: auth user ↔ Sanity profile mapping

Authenticated developer
  └─ /dashboard
       ├─ Server session verification
       ├─ Resource ownership check
       ├─ Server Action validation with Zod
       ├─ Sanity server client: drafts, publish, upload
       ├─ PostgreSQL: private applications and route reservations
       └─ Revalidation / refreshed dashboard data

Trusted administrator
  ├─ Existing /studio
  ├─ Skills and public taxonomy
  ├─ Publishing policy and takedowns
  └─ PostgreSQL moderation/audit records where applicable
```

### Trust boundaries

- Browser input is always untrusted.
- Server Actions and Route Handlers are public entry points and must independently authorize every call.
- Sanity schema validation is not an authorization mechanism.
- Sanity write tokens exist only in server environment variables.
- PostgreSQL credentials exist only on the server.
- Public Sanity documents must not contain secrets, auth identifiers, emails, phone numbers, or private messages.
- Ownership is determined from the verified session profile mapping, not from request payload fields.


---

## 6. Content Model

All Sanity types must use `defineType`, `defineField`, and `defineArrayMember`, with appropriate icons and validations. Do not deploy a schema through MCP while local Studio files are authoritative.

### 6.1 `developerProfile` — document

One public profile per registered developer.

**Identity and presentation**

- `displayName` — required; 2–80 characters
- `handle` — required URL slug; reserved in PostgreSQL; used by `/devs/[handle]`
- `avatar` — `accessibleImage`; hotspot enabled; meaningful alt text required before publish
- `headline` — short professional summary; approximately 120 characters
- `bio` — multiline text; approximately 2,000 characters
- `pronouns` — optional
- `location` — optional broad public location; never an exact address
- `timeZone` — optional; useful for collaboration expectations

**Professional information**

- `primaryRoles` — maximum three: frontend, backend, full-stack, mobile, DevOps, data/AI, design, QA, other
- `experienceLevel` — optional: beginner, junior, mid, senior, lead
- `skills` — references to `skill`; maximum approximately 20
- `availability` — open to collaboration, open to work, unavailable
- `availabilityNote` — optional short explanation

**Links**

- `socialLinks[]` — embedded objects containing platform, URL, optional label
- Supported examples: website, GitHub, GitLab, LinkedIn, Mastodon, Bluesky, other
- Validate HTTP/HTTPS URLs
- Do not require or expose a private email address or phone number

**Publishing**

- `visibility` — public or unlisted
- `profileCompletedAt` — server-controlled
- `staffPick` — administrator-only; developer dashboard must ignore submitted values
- SEO derived from name, headline, bio, avatar, and explicit canonical URL

**Validation**

- Handle format: lowercase letters, numbers, and hyphens
- Handle must be unique
- At least one primary role before publishing
- At least one skill before publishing
- Avatar and alt text required before publishing
- Server removes or overrides any `staffPick` value from developer submissions

### 6.2 `skill` — document

Shared taxonomy used across profiles, projects, and help-wanted roles.

- `title` — required
- `slug` — required and unique
- `kind` — language, framework, library, platform, tool, discipline
- `description` — optional
- `icon` — optional
- Admin-managed to avoid duplicates such as React, React.js, and reactjs

### 6.3 `socialLink` — object

- `platform` — controlled list
- `url` — required HTTP/HTTPS
- `label` — optional visible label

### 6.4 `developerProject` — document

One type for both ongoing projects and completed repositories.

**Identity and ownership**

- `owner` — required reference to `developerProfile`; server-assigned only
- `title` — required
- `slug` — required; unique per owner
- `tagline` — required for published projects
- `description` — full overview; required for published projects
- `stage` — planning, active, paused, completed, archived
- `startedAt` — required date
- `targetDate` — optional
- `completedAt` — required for completed/archived showcased work

**Technologies and media**

- `technologies` — references to `skill`; maximum approximately 20
- `coverImage` — `accessibleImage`; required before publish
- `gallery[]` — up to approximately eight `projectScreenshot` objects containing image, alt text, and optional caption

**Links and project details**

- `sourceRepositoryUrl` — optional HTTP/HTTPS URL
- `sourceVisibility` — public, private, or not available
- `deploymentUrl` — required for completed/archived showcased work
- `license` — optional
- `visibility` — public or unlisted
- `ownerFeatured` — developer-selected highlight; server enforces a sensible maximum
- `staffPick` — administrator-only

**Completed case study**

- `problem` — what needed solving
- `solution` — what was built
- `contribution` — the developer’s specific role
- `outcome` — measurable or qualitative result and lessons
- `keyFeatures[]` — embedded title/description objects

**Ongoing project**

- `progressSummary` — short current-state explanation
- `currentGoal` — what the owner is working toward
- `collaborationGuidelines` — optional conduct/communication guidance
- `helpWanted[]` — embedded help-role objects

**`helpWanted` object**

- `_key` — stable Sanity array key
- `roleTitle` — required
- `description` — required
- `skills` — references to `skill`
- `commitment` — expected time commitment
- `workStyle` — remote, hybrid, or on-site
- `location` — optional broad location
- `openings` — positive integer
- `status` — open or closed

When a help role is referenced by an application, close it instead of deleting it. Preserve its `_key`.

**Conditional validation**

- Completed and archived projects require `completedAt` and `deploymentUrl`.
- `completedAt` cannot precede `startedAt`.
- `targetDate` cannot precede `startedAt`.
- Help roles require at least a role title and description.
- Project URLs must be `http` or `https`.
- Deployment is self-reported until a later verification feature exists.
- Do not show a “verified live” badge in the initial scope.

### 6.5 `projectScreenshot` — object

- `image` — required `accessibleImage`
- `caption` — optional
- Alt text required before publishing

### 6.6 `projectCollaborator` — document

Public contributor credit, created only with consent after an application is accepted.

- `project` — reference to `developerProject`
- `developer` — reference to `developerProfile`
- `publicRole` — role credited
- `joinedAt` — date
- `status` — active or former
- Prevent duplicate project/developer records
- Owner or administrator authorization required

### 6.7 PostgreSQL schema requirements

**Better Auth-owned tables**

- user
- account
- session
- verification
- Additional auth tables required by configured plugins

**Application tables**

- `developer_account`
  - `auth_user_id` unique
  - `profile_id` unique
  - role: developer, moderator, administrator
  - onboarding status
  - timestamps

- `collaboration_application`
  - UUID primary key
  - Sanity `project_id`
  - help role `_key`
  - project owner profile ID
  - applicant profile ID
  - private message
  - status: pending, accepted, declined, withdrawn
  - created, updated, responded timestamps
  - Unique pending application per applicant/project/role

- `route_reservation`
  - route kind: developer handle or project slug
  - owner profile ID where applicable
  - slug
  - Sanity document ID
  - unique constraint
  - previous slug/redirect history where introduced later

- `moderation_event` — optional in first launch
  - target document
  - action
  - administrator
  - reason
  - timestamp

**Application status rules**

- Pending → accepted, declined, or withdrawn
- Accepted and declined are terminal for the original application
- Withdrawn is terminal
- Only the project owner may accept or decline
- Only the applicant may withdraw
- Closed/completed projects do not accept new applications
- Transition attempts that violate ownership or state return a safe error

---

## 7. Public Experience

### 7.1 Developers

- `/devs` — searchable directory
- `/devs/[handle]` — profile, completed work, and ongoing work

Directory cards:

- Avatar
- Name and headline
- Roles and selected skills
- Broad location
- Availability

Filters:

- Keyword
- Role
- Skill
- Availability
- Cursor-based pagination

Profile page:

- Public profile information
- Completed deployed projects
- Ongoing projects and open help roles
- Links that open safely in appropriate new tabs
- Metadata and canonical URL

### 7.2 Repositories

- `/repos` — completed/archived projects with deployment URLs
- `/repos/[developer]/[project]` — completed project detail

Cards:

- Cover image
- Title and tagline
- Owner
- Technologies
- Completion date
- Deployment and optional source links
- Clear “Completed” status

Detail:

- Case study sections
- Gallery
- Technology stack
- Owner and public collaborators
- Live deployment and source links

Do not display invented stars, forks, commits, language percentages, or contributor graphs.

### 7.3 Ongoing projects

- `/projects` — planning, active, and paused projects
- `/projects/[developer]/[project]` — project detail

Cards:

- Cover image
- Stage
- Progress summary
- Owner
- Needed skills
- “Help wanted” indicator and opening count

Detail:

- Overview and current goal
- Gallery
- Open help roles
- Collaboration guidelines
- Application action for authenticated non-owners
- Closed/unavailable messaging when no roles are open

### 7.4 Lifecycle transitions and redirects

Use owner/project route segments to permit project titles to repeat across owners.

- Active → completed: `/projects/[developer]/[project]` permanently redirects to `/repos/[developer]/[project]`
- Completed → active: reverse redirect
- Previous URL remains functional
- Only canonical public URLs appear in metadata and sitemap
- Handles and project slugs are locked after first publication in the initial release
- Slug history can be added later with a redirect table


---

## 8. Developer Dashboard

### 8.1 `/dashboard`

Overview includes:

- Profile completeness
- Profile draft/published state
- Completed project count
- Ongoing project count
- Open help roles
- Incoming and outgoing application counts
- Quick actions:
  - Complete profile
  - Add deployed project
  - Add ongoing project
  - Review applications

### 8.2 `/dashboard/profile`

Four-section form:

1. **Basics** — name, handle, headline, bio, location, pronouns
2. **Expertise** — roles, experience, skills, availability
3. **Links and image** — avatar and social links
4. **Review and publish** — preview and validation checklist

### 8.3 `/dashboard/repos`

- List owned completed/archived work
- Create completed project
- Edit case study, links, screenshots, and visibility
- Preview before publishing
- Archive before considering permanent deletion

### 8.4 `/dashboard/projects`

- List owned work by stage
- Create planning/active/paused project
- Edit description, progress, goals, images, and help roles
- Add, edit, close, and reorder help roles
- Promote a project to completed using the completed-work requirements
- Review interested developers

### 8.5 `/dashboard/collaborations`

- **Incoming:** applications to owned projects
- **Outgoing:** applications submitted by the signed-in developer

Actions:

- Owner accepts/declines
- Applicant withdraws
- Owner opens public project/role
- Optional public collaborator credit after acceptance

All actions reauthorize server-side. Hiding a button does not secure an action.

### 8.6 `/dashboard/settings`

Initial:

- Account identity from GitHub
- Public profile visibility
- Sign out
- Link to public profile when published
- Data export/deletion request guidance or workflow

Later:

- Additional login providers
- Notification preferences
- Multiple GitHub identities

---

## 9. Form Requirements

### Technical pattern

- Native HTML `<form>`
- React `useActionState`
- Next.js Server Actions
- Zod server validation
- Client Components only for dynamic arrays, file selection, and interactive feedback
- Radix UI Themes components
- No React Hook Form dependency in the first release

### Accessibility and UX

- Visible labels for every field
- Help text tied through `aria-describedby`
- Inline field errors
- Error summary with links to fields
- `aria-live` for asynchronous status
- Character counts for constrained fields
- Keyboard-accessible add/remove/reorder controls
- Preserve entered values after validation failure
- Disable submit while pending without trapping keyboard users
- Warn before leaving with unsaved changes
- Support mobile virtual keyboards and appropriate `autocomplete`
- Separate Save Draft, Preview, and Publish actions
- Confirmation before archive/unpublish actions
- Clear success/error feedback after mutations

### Concurrency

- Pass the expected Sanity revision with update requests.
- Use revision guards to prevent silent overwrite.
- On conflict, explain that the document changed elsewhere and require reload/merge.
- Never trust a browser-supplied document ID as proof of ownership.

### Ownership and server-controlled fields

Ignore submitted values and set from the session/server:

- Project owner
- Profile-to-auth mapping
- Staff picks
- Administrators/moderators
- Application status transitions
- Published timestamps where server-controlled
- Sanity `_id`, `_rev`, `_createdAt`, `_updatedAt`

### Rate limiting

Apply to:

- Image uploads
- Profile and project saves
- Slug/handle checks
- Collaboration applications
- Application responses
- Repeated failed authorization attempts

Rate-limit before expensive validation/upload work where feasible.


---

## 10. Image Upload and Rendering

### Pipeline

1. User selects an image.
2. Browser sends it to an authenticated Route Handler or Server Action.
3. Server verifies session and ownership context.
4. Server validates:
   - File size
   - Allowed MIME type
   - Actual file signature, not just extension
   - Image dimensions
   - Per-user upload rate
5. Server uploads through `client.assets.upload()` with a server-only Editor token.
6. Server returns only the asset ID and safe preview metadata.
7. Saving the form attaches the asset reference.
8. Failed saves clean up newly created orphan assets when safe.
9. A periodic maintenance task can identify orphaned assets later.

### Initial limits

- JPEG, PNG, and WebP
- Approximately 5 MB maximum per image
- No SVG initially
- One avatar
- One cover
- Up to approximately eight gallery images
- Alt text required before publishing

### Next.js request limit

Server Actions default to a 1 MB request body. Use a dedicated upload Route Handler or deliberately configure a modest request limit. Do not raise the global limit without a documented reason.

### Rendering

Use a shared `SanityImage` component that:

- Wraps `next/image`
- Uses `urlFor`
- Respects hotspot and crop
- Requests correct dimensions
- Uses dimensions/LQIP metadata when present
- Preserves meaningful alt text
- Uses appropriate `sizes`
- Uses priority only for genuinely above-the-fold imagery
- Prevents layout shift

Do not reuse the article’s full Portable Text editor for unrestricted project content. Structured descriptions and galleries are sufficient initially. Add restricted rich text only if actual usage justifies it.

---

## 11. Authentication and Authorization

### Authentication

- GitHub OAuth through Better Auth
- Database-backed sessions
- CSRF-safe auth flows provided by the library
- Secure, HTTP-only cookies
- Session revocation on sign-out
- Separate OAuth apps/credentials for local and production where appropriate
- Never place auth secrets in Sanity documents or public environment variables

### Data Access Layer

Create server-only modules for:

- Current session/profile resolution
- Profile reads and mutations
- Project reads and mutations
- Application reads and mutations
- Upload authorization
- Administrator checks

Do not scatter raw queries and ownership checks across page components.

### Server Action security checklist

Every mutation:

- Verifies a valid session.
- Resolves the current developer account/profile.
- Authorizes the specific resource.
- Validates all input with Zod.
- Ignores client-supplied ownership and role fields.
- Limits returned data to a safe DTO.
- Handles expected conflicts without leaking private data.
- Revalidates relevant paths/tags.

### Role policy

- `developer` — own profile, own projects, own applications
- `moderator` — publishing/takedown/report capabilities
- `administrator` — taxonomy, staff picks, role management, destructive operations

Roles live in trusted server data and are not inferred from Sanity content.

### Studio protection

- Do not issue Sanity Studio accounts to every registered developer.
- Keep `/studio` for trusted administrators.
- Confirm its production access policy in Phase 1.
- Studio authentication does not replace dashboard authorization.


---

## 12. Queries, TypeGen, Caching, and SEO

### GROQ

Create focused queries for:

- Developer directory
- Developer profile and owner project lists
- Repository directory and detail
- Ongoing project directory and detail
- Help-wanted listings
- Dashboard-owned profiles/projects/drafts
- Slug/handle uniqueness checks where needed

Rules:

- Wrap queries in `defineQuery`.
- Give every query a unique descriptive constant.
- Project only needed fields.
- Use `_ref` in filters where possible.
- Stack optimizable filters first.
- Order before slicing.
- Use cursor pagination with `_id` as a deterministic tiebreaker.
- Query image alt, crop, hotspot, dimensions, and LQIP explicitly.
- Public pages use published perspective.
- Never trust dynamic query interpolation; use parameters.
- Avoid repeated reference expansion in filters.

### TypeGen and scripts

Add repeatable commands for:

- Schema extraction
- Type generation
- Type checking
- Lint
- Production build

Regenerate types after every schema or query change. Verify exact generated type names.

### Caching

- Public published pages use `sanityFetch` conventions.
- Dashboard reads are server-side and user-specific.
- Do not use `SanityLive` browser tokens for private data.
- Refresh/revalidate after mutations.
- Verify unlisted/draft behavior against caching.
- Consider tag-based revalidation if the Live Content API does not refresh public summaries quickly enough.

### SEO

- Sitemap includes published public profiles and canonical project pages.
- Exclude dashboards, auth routes, drafts, and unlisted documents.
- Metadata fetches use `stega: false`.
- Canonical URLs reflect lifecycle redirects.
- Open Graph images use avatar/cover where available.
- Add `Person` and `CreativeWork` structured data in a later SEO refinement.
- Do not index private or operational pages.
- Robots continues to exclude `/api/` and `/studio/`; add `/dashboard/` and authentication routes.

### Studio organization

Add administrator-friendly groups:

- Developer community
- Projects
- Skills and taxonomy
- Moderation/reported content

Administrators can manage taxonomy, staff picks, and takedowns without developer accounts.


---

## 13. Phased Implementation Checklist

### Phase 0 — Architecture and policy alignment

**Tasks**

- `[x]` Review current Next.js, Sanity, auth, forms, image, and security guidance.
- `[x]` Approve public Sanity + private PostgreSQL architecture.
- `[x]` Approve custom dashboard separate from Studio.
- `[x]` Approve unified project lifecycle.
- `[x]` Create this implementation guide.
- `[ ]` Confirm Better Auth package version and PostgreSQL adapter. *(deferred — next session)*
- `[ ]` Confirm GitHub OAuth app ownership and callback URLs. *(deferred — next session per 2026-12-21 decision)*
- `[x]` Confirm initial publishing policy: **Owner self-publishing with moderation/takedown** (no pre-approval gate) — decided 2026-12-21 (ADR-010).
- `[x]` Confirm image size/type limits: **10 MB max; SVG allowed** in addition to JPEG/PNG/WebP — decided 2026-12-21 (ADR-010).
- `[x]` Confirm handle and slug lock policy: **locked after first publication** (no renaming) — decided 2026-12-21 (ADR-010).
- `[x]` Record architecture decisions in `docs/project_notes/decisions.md` (ADRs 005–011, 2026-12-21).
- `[x]` Record required environment variables in `docs/project_notes/key_facts.md` without secrets.
- `[~]` Document data classification and retention expectations (env inventory + security rule recorded; retention policy pending).

**Deliverables**

- Documented decisions
- Environment-variable inventory
- Threat model covering account takeover, IDOR, spam, abusive uploads, token leakage, and private-data exposure
- Rollback approach for auth/database configuration

**Exit criteria**

- No unresolved privacy, ownership, or publishing-policy assumptions.
- Required Railway PostgreSQL access and Sanity token permissions are confirmed.
- No credential is present in the repository.

---

### Phase 1 — Authentication and ownership foundation

**Tasks**

- `[ ]` Provision Railway PostgreSQL for local/staging/production as appropriate.
- `[ ]` Install and configure Better Auth.
- `[ ]` Configure GitHub OAuth credentials per environment.
- `[ ]` Add auth database schema and migrations.
- `[ ]` Add `developer_account` mapping and role data.
- `[ ]` Add sign-in, callback, sign-out, and session handling.
- `[ ]` Add `/dashboard` protection and safe return paths.
- `[ ]` Add authentication error/denied states.
- `[ ]` Add Data Access Layer session/profile resolution.
- `[ ]` Add administrator authorization helpers.
- `[ ]` Add server-only Sanity write client.
- `[ ]` Add server-only Sanity draft/read client if needed.
- `[ ]` Validate all required server environment variables at startup.
- `[ ]` Remove or justify `NEXT_PUBLIC_SANITY_API_READ_TOKEN`.
- `[ ]` Audit client bundles for Sanity secrets.
- `[ ]` Confirm `/studio` production access policy.
- `[ ]` Add auth rate limiting and safe logging.
- `[ ]` Add tests for session, role, and resource ownership failures.

**Exit criteria**

- A GitHub user can sign in and sign out.
- Repeated sign-in maps to the same account.
- An authenticated user without a profile reaches onboarding.
- Unauthenticated dashboard access redirects safely.
- Two users cannot impersonate or mutate each other, including through direct action requests.
- No server secret reaches the browser.
- Auth/database failure modes show safe errors.

---

### Phase 2 — Schemas, taxonomy, and TypeGen

**Tasks**

- `[ ]` Add `developerProfile`.
- `[ ]` Add `skill`.
- `[ ]` Add `socialLink`.
- `[ ]` Add `developerProject`.
- `[ ]` Add `helpWanted`.
- `[ ]` Add `projectScreenshot`.
- `[ ]` Add `projectCollaborator`.
- `[ ]` Register all types in the schema registry.
- `[ ]` Add Studio organization/groups.
- `[ ]` Add conditional and cross-field validation.
- `[ ]` Add route/slug reservation tables and server helpers.
- `[ ]` Add shared query modules and TypeGen commands.
- `[ ]` Generate `sanity.types.ts` and `schema.json`.
- `[ ]` Add shared safe DTOs and Zod schemas.
- `[ ]` Add reusable `SanityImage` component.
- `[ ]` Add shared form primitives and dynamic array controls.
- `[ ]` Verify existing homepage/article/Studio behavior remains intact.

**Exit criteria**

- All schema types appear correctly in Studio.
- TypeGen succeeds without duplicate query names.
- TypeScript and ESLint pass.
- Required field, date, URL, and stage-specific validations are covered by tests.
- Existing public pages and Playwright baseline still pass.


---

### Phase 3 — Developer profile vertical slice

**Tasks**

- `[ ]` Build onboarding/profile form.
- `[ ]` Add create/update draft Server Actions.
- `[ ]` Add avatar upload and validation.
- `[ ]` Add social links and skill selection.
- `[ ]` Add preview, publish, and unpublish actions.
- `[ ]` Add public-safe preview access.
- `[ ]` Add completeness and publish validation summary.
- `[ ]` Build `/devs` directory.
- `[ ]` Add keyword, role, skill, and availability filters.
- `[ ]` Add cursor pagination.
- `[ ]` Build `/devs/[handle]`.
- `[ ]` Add owner projects sections.
- `[ ]` Add metadata, JSON-LD readiness, and sitemap inclusion.
- `[ ]` Add unauthorized, not-found, draft, and unlisted behaviors.
- `[ ]` Add end-to-end profile tests.

**Exit criteria**

- A developer can complete and publish a profile with an accessible avatar.
- A profile cannot publish while required information is missing.
- User A cannot view or modify User B’s draft.
- The profile appears correctly in directory, detail, browse filters, and sitemap.
- Unlisted profiles are not listed or indexed, and direct URL behavior matches documented semantics.
- The form is usable by keyboard and on mobile.

---

### Phase 4 — Completed repositories vertical slice

**Tasks**

- `[ ]` Build completed-project form using shared project form.
- `[ ]` Add tagline, overview, case study, technology, completion, deployment, source, and image fields.
- `[ ]` Add cover upload and gallery management.
- `[ ]` Add stage-specific validation.
- `[ ]` Add preview, publish, unpublish, and archive.
- `[ ]` Build `/repos` directory.
- `[ ]` Add technology filters and cursor pagination.
- `[ ]` Build `/repos/[developer]/[project]`.
- `[ ]` Add owner and public collaborator presentation.
- `[ ]` Add metadata, Open Graph, and sitemap entries.
- `[ ]` Add end-to-end completed-project tests.

**Exit criteria**

- A completed project cannot publish without deployment URL and completion date.
- Owner is always server-assigned.
- Project slug is unique per owner.
- Project appears on owner profile and `/repos`.
- Case study, gallery, links, and technology filters work.
- User A cannot edit User B’s project.
- Direct route behaves correctly for missing, draft, unlisted, and unpublished documents.

---

### Phase 5 — Ongoing projects and collaboration

**Tasks**

- `[ ]` Extend project form for planning/active/paused stages.
- `[ ]` Add progress, current goal, and collaboration guidance.
- `[ ]` Add help-wanted role editor with stable `_key` values.
- `[ ]` Add `/projects` directory.
- `[ ]` Build `/projects/[developer]/[project]`.
- `[ ]` Add lifecycle route redirects.
- `[ ]` Add private collaboration application storage.
- `[ ]` Add application form and server validation.
- `[ ]` Add incoming/outgoing dashboard views.
- `[ ]` Add accept/decline/withdraw transitions.
- `[ ]` Add duplicate-pending-application protection.
- `[ ]` Add closed-role/project protection.
- `[ ]` Add safe private-message presentation.
- `[ ]` Add optional consent-based public collaborator credit.
- `[ ]` Add application rate limits.
- `[ ]` Add end-to-end two-user collaboration tests.

**Exit criteria**

- Only authenticated non-owners can apply to open roles.
- Private messages never appear in public Sanity data or public bundles.
- Only the owner can accept/decline.
- Only the applicant can withdraw.
- Duplicate pending applications are rejected.
- A completed project redirects from the old URL and appears under `/repos`.
- Public help roles accurately reflect open/closed state.


---

### Phase 6 — Hardening, testing, and launch

**Tasks**

- `[ ]` Complete authorization/IDOR review.
- `[ ]` Add moderation and takedown workflow.
- `[ ]` Add report/contact path for public content.
- `[ ]` Add audit logging for sensitive administrator actions.
- `[ ]` Add orphan-asset cleanup.
- `[ ]` Complete accessibility review.
- `[ ]` Complete responsive/browser review.
- `[ ]` Add error monitoring and safe logs.
- `[ ]` Add database backup/restore verification.
- `[ ]` Verify token rotation procedure.
- `[ ]` Run secret/token audit.
- `[ ]` Run full unit/integration/Playwright suite.
- `[ ]` Verify sitemap, robots, metadata, redirects, and canonical URLs.
- `[ ]` Verify Railway environment variables and build.
- `[ ]` Run launch smoke test with two real test accounts.
- `[ ]` Update project memory files and this progress document.

**Exit criteria**

- No known critical/high-severity authorization or privacy issue remains.
- Backups and restores are proven.
- All required tests/checks pass.
- Public launch content is accurate and no test records remain.
- Monitoring and takedown paths are active.
- Progress snapshot reflects launch readiness.

---

## 14. Testing Matrix

### Unit tests

- Profile required fields and length limits
- Handle format and reservation
- Project stage-specific requirements
- `completedAt` and `targetDate` ordering
- HTTP/HTTPS URL validation
- Help-role validation and opening count
- Application transition allowlist
- Safe DTO projections
- File type, size, and signature validation

### Integration tests

- Session resolution to developer profile
- One profile per auth user
- Handle reservation rollback on failure
- Project owner assignment cannot be overridden
- Revision conflict handling
- Duplicate pending application rejection
- Image upload ownership and rate limit
- Draft/publish/unpublish behavior
- Public query excludes drafts and unlisted where required
- Sitemap excludes private/unlisted content

### Authorization tests

- User A cannot read User B’s private applications.
- User A cannot edit User B’s profile.
- User A cannot edit, publish, archive, or delete User B’s project.
- User A cannot upload against User B’s project.
- User A cannot accept their own application.
- Non-owner cannot accept/decline.
- Non-applicant cannot withdraw someone else’s application.
- Page-level protection is not relied on; direct mutations fail.
- Administrator-only fields reject developer-submitted values.

### Privacy and secret tests

- No draft appears in public GROQ results.
- Private messages do not exist in public Sanity documents.
- No token appears in browser bundles or public env.
- Error messages do not expose internal IDs or private records.
- Unauthenticated requests receive safe 401/redirect behavior.
- Private database credentials are server-only.

### End-to-end scenarios

Use two isolated browser contexts:

1. Developer A signs in and creates a profile.
2. Developer A uploads an avatar and publishes.
3. Developer A creates and publishes a completed deployed project.
4. Developer A creates an ongoing project with an open help role.
5. Developer B signs in, views the profile/project, and applies.
6. Developer A sees the application and accepts it.
7. Developer B cannot mutate Developer A’s resources.
8. Developer A marks the ongoing project complete.
9. Old project URL redirects to repository URL.
10. Direct unauthorized mutation requests fail.

### Final commands

- `npm run typegen` or the verified equivalent
- `npx tsc --noEmit`
- `npm run lint`
- `npm run build`
- Relevant Playwright projects in Chromium, Firefox, and WebKit

Test configuration must not retain a five-second `slowMo` in CI. Prefer a deterministic test server/webServer command and test-auth setup that does not call real GitHub OAuth.


---

## 15. Launch Checklist

- `[ ]` Production OAuth callback URLs verified.
- `[ ]` Production PostgreSQL configured and backed up.
- `[ ]` Sanity project/dataset and token scopes verified.
- `[ ]` Draft content tested and excluded from public queries.
- `[ ]` Public profile and project pages render with real content.
- `[ ]` Images optimized and alt text present.
- `[ ]` Lifecycle redirects verified.
- `[ ]` 404/500 and unauthorized pages verified.
- `[ ]` Sitemap and robots verified.
- `[ ]` No test accounts, test messages, or test documents remain.
- `[ ]` Abuse reporting and takedown instructions published.
- `[ ]` Support contact documented.
- `[ ]` Monitoring/logging active.
- `[ ]` Backups restore-tested.
- `[ ]` Dependency and secret audit complete.
- `[ ]` Project notes and this document updated.

---

## 16. Initial File/Module Map

All application work is rooted at `C:\Users\manag\Github-repo\sanity-chipsxp`.

**Auth/database foundation**

- `auth.ts` or `lib/auth/` — Better Auth configuration
- `app/api/auth/[...all]/route.ts` — auth handler
- `lib/db/` — PostgreSQL connection and migrations
- `lib/data/` — server-only Data Access Layer
- `lib/validation/` — Zod schemas shared by actions and forms

**Sanity**

- `sanity/schemaTypes/documents/` — developerProfile, developerProject, skill, projectCollaborator
- `sanity/schemaTypes/objects/` — socialLink, helpWanted, projectScreenshot
- `sanity/schemaTypes/index.ts` — registry
- `sanity/lib/queries/` — developer/project query modules
- `sanity/lib/serverClient.ts` — server-only write/draft clients
- `sanity/lib/image.ts` — existing image URL builder
- `sanity/structure.ts` — administrator content organization

**Public routes**

- `app/devs/` — directory and profile detail
- `app/repos/` — completed project directory and detail
- `app/projects/` — ongoing directory and detail
- `app/components/SanityImage.tsx` — shared optimized image

**Dashboard**

- `app/dashboard/layout.tsx` — authenticated shell
- `app/dashboard/page.tsx` — overview
- `app/dashboard/profile/` — profile form
- `app/dashboard/repos/` — completed work management
- `app/dashboard/projects/` — ongoing work management
- `app/dashboard/collaborations/` — applications
- `app/dashboard/settings/` — account/visibility
- `app/components/dashboard/` — shared forms, upload, errors, preview

**Tests**

- `tests/` — end-to-end flows
- Unit/integration tests near chosen data/validation modules or in an agreed test directory

Adjust this map to actual conventions during implementation. Do not create duplicate abstractions when an existing pattern suffices.

---

## 17. Risks and Mitigations

- **Public dataset exposes unpublished developer data** → Keep drafts unpublished; place private data in PostgreSQL.
- **IDOR** → Resolve ownership from the session and check each resource inside every mutation.
- **Token leakage** → Server-only env vars; remove `NEXT_PUBLIC_*` token use; audit bundles.
- **Authorization based only on UI** → Test direct POST requests and every action independently.
- **Slug collisions** → PostgreSQL reservation and unique constraints.
- **Race creating duplicate profiles** → Unique auth/profile mapping and idempotent onboarding.
- **Image abuse** → Size/type/signature validation, rate limits, no SVG initially, moderation and takedown.
- **Spam applications** → Authentication, rate limits, duplicate prevention, owner controls.
- **Cross-system inconsistency** → Compensating cleanup/reconciliation for Sanity/PostgreSQL operations.
- **Project lifecycle breaks links** → Canonical routes and permanent redirects.
- **Content moderation burden** → Define publishing policy before launch and provide takedown/report flow.
- **Large query/pagination degradation** → Projection-only queries, indexes, cursor pagination.
- **Auth library changes** → Pin verified versions; isolate configuration behind an auth module.
- **Existing local work lost** → Never reset or clean the working tree without explicit approval.

---

## 18. Deliberately Deferred

- Automatic GitHub repository import/synchronization
- Stars, forks, commits, language statistics, and contributor graphs
- Deployment health verification
- Rich collaborative editing
- Real-time chat
- Email/push notifications
- Semantic recommendations
- Sanity Embeddings search
- Paid job listings
- Teams and multi-owner projects
- Reputation, endorsement, and badge systems
- Multi-provider account linking beyond initial needs

Each deferred feature requires a new plan/decision pass and should not silently expand this milestone.


---

## 19. Decision Register for Implementation

Record accepted final versions of these decisions in `docs/project_notes/decisions.md` during Phase 0:

- **ADR: Public Sanity content / private PostgreSQL operational data**
  - Context: public dataset exposure, private applications, auth requirements.
  - Decision: Sanity for published community content; PostgreSQL for identity and private workflows.
  - Trade-off: two systems and cross-system reconciliation.

- **ADR: Custom developer dashboard rather than developer Studio access**
  - Context: registered developers need constrained authoring.
  - Decision: Next.js dashboard with ownership-aware server actions.
  - Trade-off: more UI work; safer permissions and better UX.

- **ADR: Unified project lifecycle**
  - Context: ongoing projects later become completed deployed repositories.
  - Decision: one `developerProject` type with stage-based validation and route redirects.
  - Trade-off: conditional form/schema logic.

- **ADR: GitHub OAuth through Better Auth with database sessions**
  - Context: developer audience, no existing auth, private account data.
  - Decision: Better Auth/GitHub/PostgreSQL.
  - Trade-off: new database infrastructure and OAuth app management.

- **ADR: Draft/unlisted/public semantics**
  - Context: “private” is ambiguous on a public dataset.
  - Decision: drafts are private; unlisted is public-but-not-listed.
  - Trade-off: users must understand the distinction in the UI.

---

## 20. Progress Log

Add newest entries at the top of the log body below.

### 2026-12-21 — Phase 0B: Restore site, fix schema/CORS/security, diagnose .co domain

- **Status:** Completed (pending deploy of security fix)
- **Phase:** 0B
- **Description:** Diagnosed the "CMS deleted / site down" incident. (1) Sanity `production` dataset had content intact but **no schema deployed** → deployed via `npx sanity schema deploy` (CLI v7.2.3). (2) `chipsxp.co` is **not registered** (RDAP 404); the live site is **chipsxp.com** (HTTP 200, real home page). (3) `NEXT_PUBLIC_SANITY_API_READ_TOKEN` leaked to browser → switched `live.ts` to server-only `SANITY_API_READ_TOKEN` and deleted the Railway var. Added CORS origins `https://chipsxp.co` and `https://chipsxp.com`. Confirmed pre-existing home page (`f2581e6e`), header, and footer are published and rendering.
- **Validation:** `get_schema` shows all types deployed; Home page renders real hero/split-image content at chipsxp.com; `chipsxp.com` returns 200.
- **Decisions:** ADRs 005–011 recorded (public Sanity/private Postgres, custom dashboard, unified lifecycle, Better Auth+GitHub, draft/unlisted/public, self-publish + 10MB/SVG + slug lock, Railway target). GitHub OAuth deferred to next session.
- **Next:** Phase 1 — provision Railway PostgreSQL + Better Auth. GitHub auto-deploys are SKIPPED (use `railway up`); investigate watch paths. `chipsxp.co` remains unregistered (user action).

### 2026-12-19 — Plan approved and implementation guide created

- **Status:** Completed
- **Phase:** 0A
- **Description:** Researched the repository, Next.js 16, Sanity schemas/queries/images/security, Better Auth/GitHub OAuth, and GitHub presentation practices. Approved the architecture and created this durable implementation guide.
- **Validation:** No application code changed. No dataset or infrastructure changed.
- **Next:** Complete Phase 0B decisions and verify the auth/database foundation.

### Template — YYYY-MM-DD — Brief session title

- **Status:** Completed / In Progress / Blocked
- **Phase:** Phase number/name
- **Description:** What changed and why.
- **Validation:** Checks/tests run and their results.
- **Decisions/blockers:** Links or short notes.
- **Next:** The next concrete action.

---

## 21. Reference Sources

These informed the approved plan. Re-check current documentation when implementation starts.

- Next.js authentication: https://nextjs.org/docs/app/guides/authentication
- Next.js data security: https://nextjs.org/docs/app/guides/data-security
- Next.js forms: https://nextjs.org/docs/app/guides/forms
- Next.js mutating data: https://nextjs.org/docs/app/getting-started/mutating-data
- Better Auth installation: https://www.better-auth.com/docs/installation
- Better Auth GitHub OAuth: https://www.better-auth.com/docs/authentication/github
- Sanity asset uploads: https://www.sanity.io/docs/apis-and-sdks/js-client-assets
- Sanity datasets and private visibility: https://www.sanity.io/docs/content-lake/datasets
- Sanity cross-dataset references: https://www.sanity.io/docs/studio/cross-dataset-references
- Sanity image handling: https://www.sanity.io/docs/studio/image-type
- GitHub profile fields: https://docs.github.com/en/account-and-profile/setting-up-and-managing-your-github-profile/customizing-your-profile/about-your-profile
- GitHub repository README practices: https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes
- GitHub repository topics: https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/classifying-your-repository-with-topics

---

## 22. Final Acceptance Criteria

The milestone is complete only when:

- Every registered developer reaches a working dashboard after signup.
- A developer can create and publish a profile with an image.
- The public developer directory and profile pages use published Sanity content.
- A developer can publish completed deployed work with a case-study form and gallery.
- Completed work appears under `/repos`; ongoing work appears under `/projects`.
- Ongoing owners can publish help-wanted roles.
- Authenticated developers can apply without private messages entering public Sanity data.
- Owners can accept/decline and applicants can withdraw.
- Lifecycle transitions preserve working public links.
- Every mutation independently enforces authentication and ownership.
- No private credentials, auth identifiers, emails, or application messages appear in public bundles/content.
- All test, build, accessibility, security, and launch checks required by this document pass.
- The progress snapshot and project memory are current.

---

**End of implementation guide.**

