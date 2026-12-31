// Page titles and descriptions for search engines and link previews.
// Used in the browser (App.jsx) and at build time (scripts/prerender.mjs), so keep it free of React/DOM code.
import { profile } from '../data/profile.js'
import { skills } from '../data/skills.js'

export const SITE_NAME = 'Kim Baricog'
export const DEFAULT_DESCRIPTION =
  'I build fast, clean web apps with React, Supabase and Node.js. See my projects and case studies, or start a project with me.'

const clip = (s = '', n = 158) => {
  const t = String(s).replace(/\s+/g, ' ').trim()
  return t.length <= n ? t : t.slice(0, n - 1).replace(/[\s,.;:–—-]+\S*$/, '') + '…'
}
const sentence = (s = '') => (s && !/[.!?…]$/.test(s.trim()) ? `${s.trim()}.` : s.trim())

/**
 * Meta for a path. `projects` are the published, normalized projects.
 * Returns { title, description, image? } or null for unknown paths.
 */
export function pageMeta(pathname, projects = []) {
  const path = ('/' + pathname.replace(/^\/+|\/+$/g, '')).replace(/\/+/g, '/')
  const [, a = '', b = ''] = path.split('/')
  const bySlug = (s) => projects.find((p) => p.slug === s)

  if (path === '/') return { title: `${profile.name} · ${profile.role}`, description: DEFAULT_DESCRIPTION }

  if (a === 'project' && b) {
    const p = bySlug(b)
    if (!p) return null
    return {
      title: `${p.title} · ${SITE_NAME}`,
      description: clip(`${sentence(p.short || p.description)} Built with ${p.stack.join(', ') || 'React'}.`),
      image: p.images[0],
    }
  }

  if (a === 'case-studies') {
    if (!b) {
      const names = projects.filter((p) => p.case_study.length).map((p) => p.title)
      return {
        title: `Case studies · ${SITE_NAME}`,
        description: clip(`The problem, approach, build and results behind ${names.slice(0, 3).join(', ') || 'my projects'}: how I plan, design and ship web apps.`),
      }
    }
    const p = bySlug(b)
    if (!p || !p.case_study.length) return null
    const first = p.case_study[0] || {}
    return {
      title: `${p.title} case study · ${SITE_NAME}`,
      description: clip(`${sentence(p.case_problem || first.title || p.short)} ${first.body || ''}`),
      image: p.images[0],
    }
  }

  if (a === 'skills') {
    if (!b) {
      return {
        title: `Skills · ${SITE_NAME}`,
        description: clip(`The tools I build with: ${skills.map((s) => s.name).join(', ')}, and what I use each one for.`),
      }
    }
    const s = skills.find((x) => x.id === b)
    if (!s) return null
    return {
      title: `${s.name} · Skills · ${SITE_NAME}`,
      description: clip(`How I use ${s.name} (${s.sub}): ${s.uses.join(', ')}.`),
    }
  }

  if (path === '/about') {
    return { title: `About · ${SITE_NAME}`, description: clip(profile.about.paragraph) }
  }
  if (path === '/messages') {
    return {
      title: `Contact · ${SITE_NAME}`,
      description: 'Start a project, ask a question or reach out about a role. Websites, web apps and redesigns. I usually reply within a day.',
    }
  }
  if (path === '/resume') {
    return {
      title: `Résumé · ${SITE_NAME}`,
      description: clip(`${profile.role}, ${profile.school}. Projects, experience and skills in React, Supabase and Node.js.`),
    }
  }
  return null
}

/** Every public path, for the sitemap and the prerendered pages. */
export function publicPaths(projects = []) {
  return [
    '/',
    '/about',
    '/case-studies',
    ...projects.filter((p) => p.case_study.length).map((p) => `/case-studies/${p.slug}`),
    ...projects.map((p) => `/project/${p.slug}`),
    '/skills',
    ...skills.map((s) => `/skills/${s.id}`),
    '/resume',
    '/messages',
  ]
}

/** schema.org data so Google understands who the site is about. */
export function personJsonLd(siteUrl) {
  const sameAs = [profile.github].filter(Boolean)
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': `${siteUrl}/#person`,
        name: profile.name,
        url: `${siteUrl}/`,
        image: `${siteUrl}/icon-512.png`,
        jobTitle: profile.role,
        description: DEFAULT_DESCRIPTION,
        address: { '@type': 'PostalAddress', addressCountry: 'PH' },
        alumniOf: { '@type': 'CollegeOrUniversity', name: 'Caraga State University' },
        knowsAbout: ['React', 'Supabase', 'Node.js', 'Vercel', 'Web development', 'JavaScript'],
        ...(sameAs.length ? { sameAs } : {}),
      },
      {
        '@type': 'WebSite',
        '@id': `${siteUrl}/#website`,
        url: `${siteUrl}/`,
        name: `${profile.name} · ${profile.role}`,
        publisher: { '@id': `${siteUrl}/#person` },
        inLanguage: 'en',
      },
    ],
  }
}
