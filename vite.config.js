import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { siteUrl } from './scripts/site-url.mjs'

export default defineConfig(({ mode }) => {
  // Link previews need absolute URLs: %SITE_URL% in index.html becomes the site address.
  const url = siteUrl({ ...process.env, ...loadEnv(mode, process.cwd(), '') })
  return {
    define: { __SITE_URL__: JSON.stringify(url) },
    plugins: [
      react(),
      {
        name: 'site-url',
        transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', url),
      },
    ],
  }
})
