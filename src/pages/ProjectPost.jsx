import { useCallback, useEffect } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import PostView from '../components/PostView'
import { useData } from '../context/DataContext'
import { I } from '../components/icons'

function useNeighbors(slug) {
  const { projects } = useData()
  const i = projects.findIndex((p) => p.slug === slug)
  return {
    project: projects[i],
    index: i,
    total: projects.length,
    prev: i > 0 ? projects[i - 1] : null,
    next: i >= 0 && i < projects.length - 1 ? projects[i + 1] : null,
  }
}

/** Opened from the grid: overlays the page underneath. */
export function ProjectModal() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const bg = location.state?.backgroundLocation
  const { project, index, total, prev, next } = useNeighbors(slug)

  const close = useCallback(() => navigate(bg ? `${bg.pathname}${bg.search || ''}` : '/'), [navigate, bg])
  const go = useCallback(
    (p) => p && navigate(`/project/${p.slug}`, { replace: true, state: { backgroundLocation: bg } }),
    [navigate, bg],
  )

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowLeft') go(prev)
      if (e.key === 'ArrowRight') go(next)
    }
    window.addEventListener('keydown', onKey)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
    }
  }, [close, go, prev, next])

  if (!project) return null
  return (
    <div className="modal-root" role="dialog" aria-modal="true" aria-label={project.title}>
      <div className="dim" onClick={close} />
      <button className="close" aria-label="Close" onClick={close} autoFocus><I.close /></button>
      {prev && <button className="arrow l" aria-label={`Previous: ${prev.title}`} onClick={() => go(prev)}><I.prev /></button>}
      {next && <button className="arrow r" aria-label={`Next: ${next.title}`} onClick={() => go(next)}><I.next /></button>}
      <div className="modal">
        <PostView project={project} index={index} total={total} />
      </div>
    </div>
  )
}

/** Opened directly by URL: a full page with the same post. */
export function ProjectPage() {
  const { slug } = useParams()
  const { loading } = useData()
  const { project, index, total, prev, next } = useNeighbors(slug)

  if (loading) return <div className="wrap"><div className="empty">Loading…</div></div>
  if (!project)
    return (
      <div className="wrap">
        <div className="empty">That project doesn’t exist (anymore). <Link to="/">See all projects <I.arrowRight /></Link></div>
      </div>
    )
  return (
    <div className="post-page">
      <div className="post-nav">
        <Link to="/"><I.prev /> All projects</Link>
        <span>
          {prev && <Link to={`/project/${prev.slug}`}><I.prev /> {prev.title}</Link>}
          {next && <Link to={`/project/${next.slug}`}>{next.title} <I.next /></Link>}
        </span>
      </div>
      <div className="modal static">
        <PostView project={project} index={index} total={total} />
      </div>
    </div>
  )
}
