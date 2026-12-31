// Runs after `vite build`. For every public page it writes an HTML file with that page's own
// title, description and canonical URL (so Google indexes each page, not just the homepage),
// then writes sitemap.xml and robots.txt. The app itself still renders in the browser as before.
import fs from 'node:fs/promises'
import path from 'node:path'
import { loadEnv } from 'vite'
import { seedProjects } from '../src/data/projects.js'
import { normalizeProject, sortProjects } from '../src/lib/utils.js'
import { pageMeta, publicPaths, personJsonLd } from '../src/lib/seo.js'
import { siteUrl } from './site-url.mjs'

const DIST = path.resolve('dist')
const env = { ...process.env, ...loadEnv('production', process.cwd(), '') }
const SITE = siteUrl(env)

async function loadProjects() {
  const url = env.VITE_SUPABASE_URL
  const key = env.VITE_SUPABASE_PUBLISHABLE_KEY || env.VITE_SUPABASE_ANON_KEY
  if (url && key) {
    try {
      const res = await fetch(`${url}/rest/v1/projects?select=*&published=eq.true`, { headers: { apikey: key } })
      if (res.ok) {
        const rows = await res.json()
        if (Array.isArray(rows) && rows.length) return { list: sortProjects(rows.map(normalizeProject)), source: 'Supabase' }
      } else {
        console.warn(`[prerender] Supabase returned ${res.status}; using the seed projects`)
      }
    } catch (e) {
      console.warn(`[prerender] Couldn't reach Supabase (${e.message}); using the seed projects`)
    }
  }
  return { list: sortProjects(seedProjects.map(normalizeProject).filter((p) => p.published)), source: 'seed data' }
}

const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function setMeta(html, attr, name, value) {
  const re = new RegExp(`(<meta ${attr}="${name.replace(/[:]/g, '\\:')}" content=")[^"]*(")`)
  return html.replace(re, `$1${esc(value)}$2`)
}

function render(template, pathname, meta) {
  const url = `${SITE}${pathname === '/' ? '/' : pathname}`
  let html = template
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(meta.title)}</title>`)
    .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`)
  html = setMeta(html, 'name', 'description', meta.description)
  html = setMeta(html, 'property', 'og:url', url)
  html = setMeta(html, 'property', 'og:title', meta.title)
  html = setMeta(html, 'property', 'og:description', meta.description)
  html = setMeta(html, 'name', 'twitter:title', meta.title)
  html = setMeta(html, 'name', 'twitter:description', meta.description)
  if (meta.image) {
    // A project's own cover: its size is unknown, so drop the fixed 1200×630 hints.
    html = setMeta(html, 'property', 'og:image', meta.image)
    html = setMeta(html, 'property', 'og:image:secure_url', meta.image)
    html = setMeta(html, 'name', 'twitter:image', meta.image)
    html = setMeta(html, 'property', 'og:image:alt', meta.title)
    html = setMeta(html, 'name', 'twitter:image:alt', meta.title)
    html = html.replace(/\s*<meta property="og:image:(type|width|height)" content="[^"]*" \/>/g, '')
  }
  return html
}

const { list: projects, source } = await loadProjects()
let template = await fs.readFile(path.join(DIST, 'index.html'), 'utf8')
const ld = JSON.stringify(personJsonLd(SITE)).replace(/</g, '\\u003c')
template = template.replace('</head>', `  <script type="application/ld+json">${ld}</script>\n  </head>`)

const today = new Date().toISOString().slice(0, 10)
const entries = []
for (const p of publicPaths(projects)) {
  const meta = pageMeta(p, projects)
  if (!meta) continue
  const file = p === '/' ? 'index.html' : `${p.slice(1)}/index.html` // served at /about, /project/x, …
  const out = path.join(DIST, file)
  await fs.mkdir(path.dirname(out), { recursive: true })
  await fs.writeFile(out, render(template, p, meta))

  const slug = p.split('/')[2]
  const proj = slug && projects.find((x) => x.slug === slug)
  entries.push({
    loc: `${SITE}${p === '/' ? '/' : p}`,
    lastmod: (proj?.updated_at || '').slice(0, 10) || today,
    priority: p === '/' ? '1.0' : /^\/(project|case-studies)\//.test(p) ? '0.8' : p.startsWith('/skills/') ? '0.4' : '0.7',
  })
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.map((e) => `  <url><loc>${esc(e.loc)}</loc><lastmod>${e.lastmod}</lastmod><priority>${e.priority}</priority></url>`).join('\n')}
</urlset>
`
await fs.writeFile(path.join(DIST, 'sitemap.xml'), sitemap)
await fs.writeFile(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`)

console.log(`[prerender] ${entries.length} pages + sitemap.xml + robots.txt for ${SITE} (projects from ${source})`)
