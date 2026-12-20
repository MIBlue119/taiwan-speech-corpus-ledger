// @ts-check
import { defineConfig } from 'astro/config';
import citeNumbering from './integrations/cite-numbering.mjs';

// Static output. `site` is used for canonical/OG URLs; update once the
// Workers domain is known (e.g. https://taiwan-speech-ledger.<account>.workers.dev).
export default defineConfig({
  output: 'static',
  site: 'https://taiwan-speech-ledger.miblue119.workers.dev',
  build: { inlineStylesheets: 'auto' },
  devToolbar: { enabled: false },
  integrations: [citeNumbering()],
});
