// The public address of the site, used for link previews, canonical URLs and the sitemap.
// Override with VITE_SITE_URL (e.g. in Vercel's environment variables).
export const DOMAIN = 'https://www.kimbaricog.online'

export const siteUrl = (env = process.env) => (env.VITE_SITE_URL || DOMAIN).replace(/\/+$/, '')
