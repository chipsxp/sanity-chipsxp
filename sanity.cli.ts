/**
* This configuration file lets you run `$ sanity [command]` in this folder
* Go to https://www.sanity.io/docs/cli to learn more.
**/
import { defineCliConfig } from 'sanity/cli'

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET

export default defineCliConfig({
  api: { projectId, dataset },
  typegen: {
    enabled: true, // Auto-regenerate sanity.types.ts during `sanity dev`/`build`
    // NOTE: no `path` here — the default glob scans the whole project (minus
    // node_modules). A narrow path like "./app/**" would MISS queries defined
    // in sanity/lib/queries.ts and silently drop their result types.
    schema: "schema.json",
    generates: "./sanity.types.ts",
    overloadClientMethods: true,
  },
})
