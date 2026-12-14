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

const TITLES = {
  '/': 'Kim Baricog — Web Developer',
  '/case-studies': 'Case studies · kim.dev',
  '/skills': 'Skills · kim.dev',
  '/about': 'About · kim.dev',
  '/messages': 'Messages · kim.dev',
  '/resume': 'Résumé · kim.dev',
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

  useEffect(() => {
    const base = '/' + (location.pathname.split('/')[1] || '')
    if (TITLES[base]) document.title = TITLES[base]
    if (!background) window.scrollTo(0, 0)
  }, [location.pathname, background])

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
