import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Avatar from '../components/Avatar'
import useStory, { StoryBars, useTapHold } from '../components/useStory'
import { useData } from '../context/DataContext'
import { profile } from '../data/profile'
import { isExternal } from '../lib/utils'
import { I } from '../components/icons'

const pad = (n) => String(n).padStart(2, '0')

function Slide({ slide, n, theme }) {
  return (
    <div className="cs-body" key={n}>
      <div className="k" style={{ color: theme.accent }}>{pad(n)} · {(slide.kicker || '').toUpperCase()}</div>
      {slide.headline && <h3>{slide.headline}</h3>}
      {slide.body && <p>{slide.body}</p>}

      {slide.flow?.length > 0 && (
        <div className="flow">
          {slide.flow.map((f, i) => (
            <div key={i} className="flow-item">
              {i > 0 && <div className="arrow-d" aria-hidden><I.arrowDown /></div>}
              <div className="node">
                <span className="n" style={{ background: theme.accent }}>{i + 1}</span>
                <div>{f.title}{f.sub && <small>{f.sub}</small>}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {slide.points?.length > 0 && (
        <ul className="points">
          {slide.points.map((p, i) => <li key={i}><I.check className="pt-ic" style={{ color: theme.accent }} />{p}</li>)}
        </ul>
      )}

      {slide.image && <img className="cs-img" src={slide.image} alt="" />}

      {slide.why && (
        <div className="why" style={{ borderColor: theme.accent }}>
          {slide.why_title && <b style={{ color: theme.accent }}>{slide.why_title}</b>}
          {slide.why}
        </div>
      )}
    </div>
  )
}

export default function CaseStudyViewer() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { projects, loading } = useData()
  const cases = projects.filter((p) => p.case_study.length > 0)
  const ci = cases.findIndex((p) => p.slug === slug)
  const project = cases[ci]
  const slides = project?.case_study || []
  const story = useStory(slides.length, { resetKey: slug, duration: 7000 })
  const tap = useTapHold(story)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowRight') story.next()
      if (e.key === 'ArrowLeft') story.prev()
      if (e.key === ' ') { e.preventDefault(); story.setPaused((p) => !p) }
      if (e.key === 'Escape') navigate('/case-studies')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (loading) return <div className="stage-page"><div className="empty">Loading…</div></div>
  if (!project)
    return (
      <div className="wrap">
        <div className="empty">Case study not found. <Link to="/case-studies">All case studies <I.arrowRight /></Link></div>
      </div>
    )

  const { theme, links } = project
  const nextCase = cases[(ci + 1) % cases.length]
  const share = () => {
    const url = window.location.href
    if (navigator.share) navigator.share({ title: `${project.title} case study`, url }).catch(() => {})
    else { navigator.clipboard?.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1500) }
  }

  return (
    <div className="stage-page cs-stage">
      <div className="index">
        <Link className="back" to="/case-studies"><I.prev /> All case studies</Link>
        <h2>{project.title}</h2>
        <p>{project.short}</p>
        {slides.map((s, i) => (
          <button key={i} className={`step${i === story.index ? ' on' : i < story.index ? ' done' : ''}`} onClick={() => story.go(i)}>
            <b>{pad(i + 1)}</b>{s.kicker}
          </button>
        ))}
      </div>

      <div className="card-wrap">
        <button className="tap l" aria-label="Previous slide" onClick={story.prev}><I.prev /></button>
        <button className="tap r" aria-label="Next slide" onClick={story.next}><I.next /></button>
        <div
          className="story-card"
          style={{ background: `linear-gradient(180deg, ${theme.bg} 0%, ${theme.bg2} 100%)`, color: isLight(theme.bg) ? '#16181d' : '#fff' }}
          {...tap}
        >
          <StoryBars count={slides.length} index={story.index} progress={story.progress} />
          <div className="who">
            <Avatar size={34} />
            <b>{profile.handle}</b>
            <span>· Case study {ci + 1} of {cases.length}</span>
            <button className="x" aria-label={story.paused ? 'Play' : 'Pause'} onClick={() => story.setPaused((p) => !p)}>
              {story.paused ? <I.play fill="currentColor" /> : <I.pause fill="currentColor" />}
            </button>
          </div>
          <Slide slide={slides[story.index]} n={story.index + 1} theme={theme} />
          <div className="cap">
            <span>{project.stack.join(' · ').toUpperCase()}</span>
            <span>{story.index < slides.length - 1 ? 'TAP FOR NEXT' : 'END'}</span>
          </div>
        </div>
      </div>

      <div className="acts">
        {links.live && (
          isExternal(links.live)
            ? <a className="a pri" href={links.live} target="_blank" rel="noreferrer"><div><I.live /></div>Live</a>
            : <Link className="a pri" to={links.live}><div><I.live /></div>Live</Link>
        )}
        {links.code && <a className="a" href={links.code} target="_blank" rel="noreferrer"><div><I.code /></div>Code</a>}
        <Link className="a" to={`/project/${project.slug}`}><div><I.projects /></div>Post</Link>
        <button className="a" onClick={share}><div><I.share /></div>{copied ? 'Copied' : 'Share'}</button>
        {cases.length > 1 && <Link className="a" to={`/case-studies/${nextCase.slug}`}><div><I.nextCase /></div>Next case</Link>}
      </div>
    </div>
  )
}

function isLight(hex = '') {
  const m = hex.replace('#', '').match(/^([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i)
  if (!m) return false
  const [r, g, b] = m.slice(1).map((x) => parseInt(x, 16))
  return 0.299 * r + 0.587 * g + 0.114 * b > 160
}
