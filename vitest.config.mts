import { fileURLToPath } from 'node:url';

import { defineConfig } from 'vitest/config';

// `@/` as `tsconfig.json` maps it, so a spec can import components the way the app does.
export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('.', import.meta.url)).replace(/[\\/]$/, ''),
    },
  },
  // Some specs load hundreds of modules, which takes longer than the default 5 s on a busy machine.
  test: { testTimeout: 20_000 },
});
