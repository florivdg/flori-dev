import { defineConfig, fontProviders } from 'astro/config'
import { unified } from '@astrojs/markdown-remark'
import tailwindcss from '@tailwindcss/vite'
import remarkExternalLinks from './src/plugins/remarkExternalLinks'
import sitemapLastmod from './src/plugins/sitemapLastmod'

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

  // Load a page while its link is hovered or focused. Prefetch only, no
  // prerendering: a page that is never opened must not count as a visit.
  prefetch: { prefetchAll: true },

  integrations: [
    vue(),
    expressiveCode({
      // One dark theme: code sits on the same dark blue in light and dark mode.
      themes: ['github-dark'],
      styleOverrides: {
        uiFontFamily: 'var(--font-inter)',
        uiFontWeight: '600',
        codeFontFamily: 'var(--font-monaspace-neon)',
        codeFontWeight: '450',
        borderRadius: '1.375rem',
        borderColor: 'transparent',
        codeBackground: '#0f232d',
        frames: {
          editorTabBarBackground: '#1d3b4a',
          editorTabBarBorderBottomColor: 'transparent',
          editorActiveTabBackground: '#0f232d',
          editorActiveTabIndicatorTopColor: 'transparent',
          editorActiveTabIndicatorBottomColor: '#c5b0cd',
          terminalBackground: '#0f232d',
          terminalTitlebarBackground: '#1d3b4a',
          terminalTitlebarBorderBottomColor: 'transparent',
          shadowColor: 'transparent',
        },
      },
    }),
    mdx(),
    sitemap({ serialize: sitemapLastmod }),
  ],

  // Self-hosted at build time. One variable file each, latin only, with a
  // metric-matched fallback so the swap does not move the text.
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: 'Space Grotesk',
      cssVariable: '--font-space-grotesk',
      weights: ['300 700'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['system-ui', 'sans-serif'],
    },
    {
      provider: fontProviders.fontsource(),
      name: 'Inter',
      cssVariable: '--font-inter',
      weights: ['100 900'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['system-ui', 'sans-serif'],
    },
    {
      provider: fontProviders.fontsource(),
      name: 'Monaspace Neon',
      cssVariable: '--font-monaspace-neon',
      weights: ['200 800'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['ui-monospace', 'monospace'],
    },
    // Only for the share images (src/og/render.ts), never sent to a browser:
    // Satori can't read WOFF2 or variable fonts.
    {
      provider: fontProviders.fontsource(),
      name: 'Space Grotesk',
      cssVariable: '--font-og-title',
      weights: [300, 700],
      styles: ['normal'],
      subsets: ['latin'],
      formats: ['woff'],
    },
    {
      provider: fontProviders.fontsource(),
      name: 'Inter',
      cssVariable: '--font-og-text',
      weights: [500],
      styles: ['normal'],
      subsets: ['latin'],
      formats: ['woff'],
    },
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
