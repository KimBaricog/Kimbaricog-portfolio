import { Link, useLocation, useNavigate } from 'react-router-dom'
import ProjectCover from './ProjectCover'
import { badgeStyle, isExternal } from '../lib/utils'
import { I } from './icons'

export default function ProjectTile({ project }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { theme, images, links } = project
  const open = () => navigate(`/project/${project.slug}`, { state: { backgroundLocation: location } })
  const stop = (e) => e.stopPropagation()
  const hasCase = project.case_study.length > 0

  return (
    <div
      className={`tile${images.length ? ' has-img' : ''}`}
      style={{ background: theme.bg }}
      role="link"
      tabIndex={0}
      aria-label={`${project.title} — open project`}
      onClick={open}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), open())}
    >
      <ProjectCover project={project} />
      {project.pinned && <span className="pin" title="Pinned"><I.pin /></span>}
      {project.status && <span className="badge" style={badgeStyle(project.status)}>{project.status}</span>}
      <div className="lbl" style={{ color: images.length ? '#fff' : theme.text }}>
        <b>{project.title}</b>
        <span>{project.stack.slice(0, 2).join(' · ').toUpperCase()}</span>
      </div>

      <div className="ov">
        <div className="t">{project.title}</div>
        {project.short && <p>{project.short}</p>}
        {project.stack.length > 0 && (
          <div className="tags">
            {project.stack.slice(0, 4).map((s) => <span className="tag" key={s}>{s}</span>)}
          </div>
        )}
        <div className="s">
          {links.live && (
            isExternal(links.live)
              ? <a href={links.live} target="_blank" rel="noreferrer" onClick={stop}><I.live /> Live</a>
              : <Link to={links.live} onClick={stop}><I.live /> Live</Link>
          )}
          {links.code && <a href={links.code} target="_blank" rel="noreferrer" onClick={stop}><I.code /> Code</a>}
          {hasCase && <Link to={`/case-studies/${project.slug}`} onClick={stop}><I.play /> Case study</Link>}
          {!links.live && !links.code && !hasCase && <span>View post <I.arrowRight /></span>}
        </div>
      </div>
    </div>
  )
}
