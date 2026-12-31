// Story highlights on the profile + the /skills story viewer.
// `icon` is a key from skillIcons in src/components/icons.jsx.
// `match` lists stack names: projects whose stack includes one of them show under "Built with".
export const skills = [
  {
    id: 'react',
    name: 'React',
    icon: 'react',
    color: '#61dafb',
    colorLight: '#0e8fbf', // logo colour on the light theme
    sub: 'frontend',
    meta: 'MY MAIN FRONTEND TOOL · 2 YRS',
    bg: 'radial-gradient(circle at 50% 22%,#163b4a 0%,#0d1b26 45%,#0a0f15 100%)',
    uses: ['Single-page apps', 'Reusable components', 'Admin dashboards', 'Vite setups'],
    match: ['React'],
  },
  {
    id: 'supabase',
    name: 'Supabase',
    icon: 'supabase',
    color: '#3ecf8e',
    colorLight: '#1f9a63', // logo colour on the light theme
    sub: 'auth · database',
    meta: 'BACKEND, AUTH & STORAGE',
    bg: 'radial-gradient(circle at 50% 22%,#124232 0%,#0c2018 45%,#09110d 100%)',
    uses: ['Postgres tables', 'Auth & row-level security', 'File storage', 'Realtime updates'],
    match: ['Supabase'],
  },
  {
    id: 'node',
    name: 'Node.js',
    icon: 'node',
    color: '#8cc84b',
    colorLight: '#4f8f2c', // logo colour on the light theme
    sub: 'server · tooling',
    meta: 'SERVER-SIDE JAVASCRIPT',
    bg: 'radial-gradient(circle at 50% 22%,#2c4416 0%,#16210c 45%,#0d1209 100%)',
    uses: ['APIs', 'Scripts & tooling', 'Build pipelines'],
    match: ['Node.js', 'Node', 'JavaScript', 'JS'],
  },
  {
    id: 'vercel',
    name: 'Vercel',
    icon: 'vercel',
    color: '#ffffff',
    colorLight: '#0b0c0f', // logo colour on the light theme
    sub: 'deploys',
    meta: 'WHERE MY PROJECTS GO LIVE',
    bg: 'radial-gradient(circle at 50% 22%,#2a2b31 0%,#16171b 45%,#0b0c0f 100%)',
    uses: ['Instant deploys', 'Preview links for clients', 'Custom domains'],
    match: ['Vercel'],
  },
  {
    id: 'github',
    name: 'GitHub',
    icon: 'github',
    color: '#c9d1d9',
    colorLight: '#24292f', // logo colour on the light theme
    sub: 'version control',
    meta: 'GIT · CODE REVIEW · GROUP WORK',
    bg: 'radial-gradient(circle at 50% 22%,#22272e 0%,#161b22 45%,#0d1117 100%)',
    uses: ['Version control', 'Group projects', 'Issues & pull requests'],
    match: ['GitHub', 'Git'],
  },
  {
    id: 'ai',
    name: 'AI workflow',
    icon: 'ai',
    color: '#b8ff5c',
    colorLight: '#3f7d00', // logo colour on the light theme
    sub: 'Claude · Codex',
    meta: 'CLAUDE & CODEX · FASTER, NOT SLOPPIER',
    bg: 'radial-gradient(circle at 50% 22%,#2c3d14 0%,#161f0c 45%,#0b0c0f 100%)',
    uses: ['Scaffolding & refactors', 'Code review', 'Writing tests', 'Debugging'],
    match: [],
  },
  {
    id: 'services',
    name: 'Services',
    icon: 'services',
    color: '#ff6ad5',
    colorLight: '#c2268f', // logo colour on the light theme
    sub: 'hire me for',
    meta: 'WHAT I CAN BUILD FOR YOU',
    bg: 'radial-gradient(circle at 50% 22%,#3d1636 0%,#1f0d1c 45%,#0b0c0f 100%)',
    uses: ['Websites', 'Web apps', 'Redesigns', 'Admin dashboards', 'Booking & forms'],
    match: [],
    cta: true,
  },
]
