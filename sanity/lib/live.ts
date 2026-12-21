// Querying with "sanityFetch" will keep content automatically updated
// Before using it, import and render "<SanityLive />" in your layout, see
// https://github.com/sanity-io/next-sanity#live-content-api for more information.
import { defineLive } from "next-sanity/live";
import { client } from './client'

// Security: `browserToken` must NOT use a NEXT_PUBLIC_* variable.
// NEXT_PUBLIC_* variables are inlined into the browser bundle and would leak
// the token. Public published reads do not require a token at all, so we only
// pass a server-only token for draft/preview reads. See docs/project_notes/decisions.md ADR-012.
export const { sanityFetch, SanityLive } = defineLive({
  client,
  serverToken: process.env.SANITY_API_READ_TOKEN,
  browserToken: process.env.SANITY_API_READ_TOKEN,
});
