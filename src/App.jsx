import { lazy, Suspense, useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { I } from './components/icons'
import Layout from './components/Layout'
import Profile from './pages/Profile'
import { ProjectModal, ProjectPage } from './pages/ProjectPost'
import CaseStudies from './pages/CaseStudies'
import CaseStudyViewer from './pages/CaseStudyViewer'
import Skills from './pages/Skills'
import About from './pages/About'
import Messages from './pages/Messages'
import Resume from './pages/Resume'
// Admin is its own chunk: only downloaded when /admin is opened
const Admin = lazy(() => import('./pages/admin/Admin'))
import { Link } from 'react-router-dom'
import { useData } from './context/DataContext'
import { pageMeta, DEFAULT_DESCRIPTION } from './lib/seo'

// Keep <head> in step with the page: title, description, canonical URL and robots.
function setHead({ title, description, canonical, robots }) {
  document.title = title
  const meta = (sel, attr, name) => {
    let el = document.head.querySelector(sel)
    if (!el) { el = document.createElement('meta'); el.setAttribute(attr, name); document.head.appendChild(el) }
    return el
  }
  meta('meta[name="description"]', 'name', 'description').setAttribute('content', description)
  meta('meta[property="og:title"]', 'property', 'og:title').setAttribute('content', title)
  meta('meta[property="og:description"]', 'property', 'og:description').setAttribute('content', description)
  meta('meta[property="og:url"]', 'property', 'og:url').setAttribute('content', canonical)
  let link = document.head.querySelector('link[rel="canonical"]')
  if (!link) { link = document.createElement('link'); link.rel = 'canonical'; document.head.appendChild(link) }
  link.href = canonical
  const r = document.head.querySelector('meta[name="robots"]')
  if (robots) meta('meta[name="robots"]', 'name', 'robots').setAttribute('content', robots)
  else r?.remove()
}

function NotFound() {
  return (
    <div className="wrap">
      <div className="empty">Page not found. <Link to="/">Back to projects <I.arrowRight /></Link></div>
    </div>
  )
}

export default function App() {
  const location = useLocation()
  // When a project is opened from the grid, keep the grid rendered underneath the modal
  const background = location.state?.backgroundLocation

  const { projects, loading } = useData()

  useEffect(() => {
    if (!background) window.scrollTo(0, 0)
  }, [location.pathname, background])

  useEffect(() => {
    const path = location.pathname.replace(/\/+$/, '') || '/'
    const canonical = __SITE_URL__ + (path === '/' ? '/' : path)
    if (path.startsWith('/admin')) {
      setHead({ title: 'kim.dev', description: DEFAULT_DESCRIPTION, canonical, robots: 'noindex, nofollow' })
      return
    }
    if (loading) return
    const meta = pageMeta(path, projects)
    if (meta) setHead({ ...meta, canonical })
    else setHead({ title: 'Page not found · Kim Baricog', description: DEFAULT_DESCRIPTION, canonical, robots: 'noindex' })
  }, [location.pathname, projects, loading])

  if (location.pathname.startsWith('/admin')) return <Suspense fallback={null}><Admin /></Suspense>

  return (
    <>
      <Layout>
        <Routes location={background || location}>
          <Route path="/" element={<Profile />} />
          <Route path="/project/:slug" element={<ProjectPage />} />
          <Route path="/case-studies" element={<CaseStudies />} />
          <Route path="/case-studies/:slug" element={<CaseStudyViewer />} />
          <Route path="/skills" element={<Skills />} />
          <Route path="/skills/:skill" element={<Skills />} />
          <Route path="/about" element={<About />} />
          <Route path="/messages" element={<Messages />} />
          <Route path="/resume" element={<Resume />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Layout>
      {background && (
        <Routes>
          <Route path="/project/:slug" element={<ProjectModal />} />
        </Routes>
      )}
    </>
  )
}
