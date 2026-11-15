// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

import icon from 'astro-icon';

// https://astro.build/config
export default defineConfig({
  integrations: [icon()],
  fonts: [{
    provider: fontProviders.google(),
    name: 'Inter',
    cssVariable: '--font-sans',
    weights: ['100 900'],
    styles: ['normal', 'italic'],
  }],
  markdown: {
    shikiConfig: { theme: 'github-light' },
  },
});