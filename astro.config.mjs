import { defineConfig } from 'astro/config'
import { unified } from '@astrojs/markdown-remark'
import tailwindcss from '@tailwindcss/vite'
import remarkExternalLinks from './src/plugins/remarkExternalLinks'

// https://astro.build/config
import vue from '@astrojs/vue'

// https://astro.build/config
import mdx from '@astrojs/mdx'

// https://astro.build/config
import sitemap from '@astrojs/sitemap'

// https://astro.build/config
import expressiveCode from 'astro-expressive-code'

import vercel from '@astrojs/vercel'

// https://astro.build/config
export default defineConfig({
  site: 'https://flori.dev',
  // Keep one URL per page: sitemap, internal links and canonical tags all use
  // the trailing slash, and Vercel redirects the slash-less variant.
  trailingSlash: 'always',
  prefetch: true,

  experimental: {
    clientPrerender: true,
  },

  integrations: [
    vue(),
    expressiveCode({
      styleOverrides: {
        uiFontFamily: 'Mona Sans, sans-serif',
        uiFontWeight: '600',
        codeFontFamily: 'Monaspace Neon, monospace',
        codeFontWeight: '450',
      },
    }),
    mdx(),
    sitemap(),
  ],

  output: 'static',

  // Every page is static, so images are generated at build time instead of
  // through Vercel's metered image service. The low effort keeps cold builds
  // short: AVIF at the default effort takes most of the build's CPU time and
  // only makes the files about 8% smaller.
  image: {
    service: {
      entrypoint: 'astro/assets/services/sharp',
      config: { avif: { effort: 2 }, webp: { effort: 2 } },
    },
  },

  vite: {
    plugins: [tailwindcss()],
  },

  // Astro 7 defaults to the Rust-based Sätteri Markdown processor. Opt back
  // into the unified() pipeline so our remark plugin and rehype-based
  // Expressive Code integration keep working.
  markdown: {
    processor: unified({
      remarkPlugins: [
        [remarkExternalLinks, { target: '_blank', rel: 'noopener noreferrer' }],
      ],
    }),
  },

  adapter: vercel({
    webAnalytics: { enabled: true },
  }),

  security: {
    csp: false, // Incompatible with Expressive Code's inline styles and scripts
  },
})
