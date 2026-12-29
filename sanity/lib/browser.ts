import { createClient } from 'next-sanity'

import { apiVersion, dataset, projectId } from '../env'

/**
 * Public, token-less client for use in Client Components (browser).
 * Only ever queries published content via the CDN — never pass private
 * tokens here. Server code must use `sanityFetch` (live) or `client` instead.
 */
export const browserClient = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: true,
})