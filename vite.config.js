import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// Link previews (Messenger, iMessage, Discord, LinkedIn…) need absolute image URLs.
// The site address comes from VITE_SITE_URL if set, otherwise the portfolio domain.
const DOMAIN = 'https://www.kimbaricog.online'
function siteUrl(mode) {
  const env = { ...process.env, ...loadEnv(mode, process.cwd(), '') }
  const url =
    env.VITE_SITE_URL || DOMAIN
  return url.replace(/\/+$/, '')
}

export default defineConfig(({ mode }) => {
  const url = siteUrl(mode)
  return {
    plugins: [
      react(),
      {
        name: 'site-url',
        transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', url),
      },
    ],
  }
})
