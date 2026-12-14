export const slugify = (s = '') =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)

const DEFAULT_THEME = { bg: '#121318', bg2: '#0b0c0f', accent: '#b8ff5c', text: '#ffffff' }

// Fill in defaults so components never have to null-check.
export function normalizeProject(p = {}) {
  return {
    ...p,
    slug: p.slug || slugify(p.title || 'project'),
    title: p.title || 'Untitled',
    pinned: !!p.pinned,
    collab: !!p.collab,
    published: p.published !== false,
    status: p.status || '',
    status_note: p.status_note || '',
    kind: p.kind || '',
    location: p.location || '',
    short: p.short || '',
    description: p.description || '',
    stack: Array.isArray(p.stack) ? p.stack : [],
    hashtags: Array.isArray(p.hashtags) ? p.hashtags : [],
    build_notes: Array.isArray(p.build_notes) ? p.build_notes : [],
    links: p.links && typeof p.links === 'object' ? p.links : {},
    images: Array.isArray(p.images) ? p.images.filter(Boolean) : [],
    theme: { ...DEFAULT_THEME, ...(p.theme || {}) },
    art: p.art || '',
    case_problem: p.case_problem || '',
    case_minutes: p.case_minutes || 3,
    case_study: Array.isArray(p.case_study) ? p.case_study : [],
    resume_bullets: Array.isArray(p.resume_bullets) ? p.resume_bullets : [],
    sort_order: Number.isFinite(p.sort_order) ? p.sort_order : 0,
  }
}

export const sortProjects = (list) =>
  [...list].sort(
    (a, b) =>
      Number(b.pinned) - Number(a.pinned) ||
      a.sort_order - b.sort_order ||
      String(a.created_at || '').localeCompare(String(b.created_at || '')),
  )

// Badge colors per status
export function badgeStyle(status = '') {
  const s = status.toUpperCase()
  if (s === 'IN DEV') return { background: 'var(--accent)', color: '#0b0c0f' }
  if (s.startsWith("YOU'RE") || s.startsWith('YOU’RE')) return { background: 'var(--pink)', color: '#0b0c0f' }
  if (s.startsWith('GROUP')) return { background: '#222', color: '#fff' }
  return undefined
}

export const isExternal = (href = '') => /^https?:\/\//i.test(href)

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
