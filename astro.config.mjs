// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

import icon from 'astro-icon';

export default defineConfig({
  site: 'https://tiberiu.ai',
  // `blog.html`, not `blog/index.html`: Cloudflare Pages would redirect `/blog` to `/blog/`.
  build: { format: 'file' },
  trailingSlash: 'never',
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