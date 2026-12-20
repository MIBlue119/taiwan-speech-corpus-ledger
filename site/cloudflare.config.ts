import { defineConfig } from "cf/config";

// Assets-only Worker (no entrypoint). `cf deploy` runs `astro build`, then uploads
// dist/ through Wrangler's asset pipeline, which honours public/_headers.
// Run `npm run build` first so prebuild regenerates public/data and the agent files.
export default defineConfig({
  worker: {
    name: "taiwan-speech-ledger",
    compatibilityDate: "2026-12-01",
    env: {
      ASSETS: { type: "assets" },
    },
  },
});
