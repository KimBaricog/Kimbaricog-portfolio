import { Link } from 'react-router-dom'
import Avatar from '../components/Avatar'
import ProjectCover from '../components/ProjectCover'
import { useData } from '../context/DataContext'
import { profile } from '../data/profile'
import { ProfileTabs } from './Profile'
import { I } from '../components/icons'

export default function CaseStudies() {
  const { projects, loading } = useData()
  const cases = projects.filter((p) => p.case_study.length > 0)
  const soon = projects.filter((p) => p.case_study.length === 0 && p.status.toUpperCase() === 'IN DEV')
  const avg = cases.length ? Math.round(cases.reduce((a, p) => a + (p.case_minutes || 3), 0) / cases.length) : 0

  return (
    <div className="wrap">
      <div className="strip">
        <Avatar size={84} />
        <div>
          <h1>{profile.handle}</h1>
          <p>Case studies: how each project went from problem to shipped.</p>
        </div>
        <Link className="btn pri" to="/messages?topic=project">Hire me</Link>
      </div>
      <ProfileTabs active="cases" />
      <div className="intro">
        <h2>Swipe-through breakdowns</h2>
        {cases.length > 0 && <span>{cases.length} case studies · ~{avg} min each</span>}
      </div>

      {loading ? (
        <section className="reels">{[0, 1, 2, 3].map((i) => <div key={i} className="reel skeleton" />)}</section>
      ) : cases.length === 0 ? (
        <div className="empty">No case studies yet.</div>
      ) : (
        <section className="reels">
          {cases.map((p) => (
            <Link
              key={p.slug}
              to={`/case-studies/${p.slug}`}
              className="reel"
              style={{ background: `linear-gradient(180deg, ${p.theme.bg}, ${p.theme.bg2})`, color: p.theme.text }}
            >
              <div className="reel-art">
                <ProjectCover project={p} />
              </div>
              <span className="play"><I.play fill="currentColor" /> {p.case_minutes} MIN</span>
              <span className="slides">
                {p.case_study.map((_, i) => <i key={i} style={{ background: p.theme.text, opacity: i === 0 ? 1 : 0.3 }} />)}
              </span>
              <div className="cov">
                <div className="k">{[p.kind, p.year].filter(Boolean).join(' · ').toUpperCase()}</div>
                <h3>{p.title}</h3>
                {p.case_problem && (
                  <div className="pr"><b>PROBLEM</b>{p.case_problem}</div>
                )}
              </div>
            </Link>
          ))}
        </section>
      )}

      {soon.map((p) => (
        <div className="next" key={p.slug}>
          <span><b>{p.title}</b> case study is in progress — follow along on the <Link to="/">Projects tab</Link>.</span>
          <span className="mono">COMING SOON</span>
        </div>
      ))}
    </div>
  )
}
