import { useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Avatar from '../components/Avatar'
import useStory, { StoryBars, useTapHold } from '../components/useStory'
import { useData } from '../context/DataContext'
import { skills } from '../data/skills'
import { I, SkillIcon } from '../components/icons'

function Peek({ skill, far, onClick }) {
  if (!skill) return <div className={`peek empty-peek${far ? ' far' : ''}`} />
  return (
    <button className={`peek${far ? ' far' : ''}`} onClick={onClick} aria-label={`Open ${skill.name}`}>
      <div className="ring" style={{ width: 62, height: 62, padding: 3 }}>
        <div style={{ padding: 3 }}><div className="pic" style={{ color: skill.color }}><SkillIcon name={skill.icon} /></div></div>
      </div>
      <b>{skill.name}</b>
      <span>{skill.sub}</span>
    </button>
  )
}

export default function Skills() {
  const { skill: skillId } = useParams()
  const navigate = useNavigate()
  const { projects } = useData()
  const start = Math.max(0, skills.findIndex((s) => s.id === skillId))

  const goSkill = (i) => {
    if (i < 0 || i >= skills.length) return
    navigate(`/skills/${skills[i].id}`, { replace: true })
  }

  // One slide per skill; the bars show how far through the highlights you are.
  const story = useStory(skills.length, {
    resetKey: skillId,
    start,
    onEnd: () => {},
  })
  const i = story.index
  useEffect(() => {
    if (skills[i] && skills[i].id !== skillId) navigate(`/skills/${skills[i].id}`, { replace: true })
    // keep URL in sync when the timer advances
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i])

  const next = () => goSkill(i + 1)
  const prev = () => goSkill(i - 1)
  const tap = useTapHold({ next, prev, setPaused: story.setPaused })

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowRight') next()
      if (e.key === 'ArrowLeft') prev()
      if (e.key === 'Escape') navigate('/')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const s = skills[i]
  const built = s.match.length ? projects.filter((p) => p.stack.some((x) => s.match.includes(x))) : []

  return (
    <div className="stage-page sk-stage">
      <Link className="top-x" to="/" aria-label="Close"><I.close /></Link>
      <Peek skill={skills[i - 2]} far onClick={() => goSkill(i - 2)} />
      <Peek skill={skills[i - 1]} onClick={prev} />

      <div className="card-wrap">
        {i > 0 && <button className="tap l" aria-label="Previous skill" onClick={prev}><I.prev /></button>}
        {i < skills.length - 1 && <button className="tap r" aria-label="Next skill" onClick={next}><I.next /></button>}
        <div className="story-card sk-card" style={{ background: s.bg }} {...tap}>
          <StoryBars count={skills.length} index={i} progress={story.progress} />
          <div className="who">
            <Avatar size={34} />
            <b>Skills</b>
            <span>· {s.name} · {i + 1} of {skills.length}</span>
            <button className="x" aria-label={story.paused ? 'Play' : 'Pause'} onClick={() => story.setPaused((p) => !p)}>
              {story.paused ? <I.play fill="currentColor" /> : <I.pause fill="currentColor" />}
            </button>
          </div>

          <div className="sk-body" key={s.id}>
            <div className="sk-hero">
              <div className="atom" style={{ color: s.color, background: `radial-gradient(circle, ${s.color}2e, transparent 70%)` }}>
                <SkillIcon name={s.icon} />
              </div>
              <h2>{s.name}</h2>
              <div className="meta" style={{ color: s.color }}>{s.meta}</div>
            </div>

            <div className="sec">
              <div className="lbl">// {s.cta ? 'I CAN BUILD' : 'I USE IT FOR'}</div>
              <div className="chips">
                {s.uses.map((u) => (
                  <span className="chip" key={u} style={{ background: `${s.color}1f`, borderColor: `${s.color}40` }}>{u}</span>
                ))}
              </div>
            </div>

            {built.length > 0 && (
              <div className="sec">
                <div className="lbl">// BUILT WITH {s.name.toUpperCase()}</div>
                <div className="uses">
                  {built.slice(0, 3).map((p) => (
                    <Link className="use" key={p.slug} to={`/project/${p.slug}`}>
                      <span className="th" style={{ background: p.images[0] ? `center/cover url(${p.images[0]})` : p.theme.bg }} />
                      <div>{p.title}<small>{p.short.length > 40 ? p.kind || p.short.slice(0, 40) + '…' : p.short}</small></div>
                      <span className="go" style={{ color: s.color }}>VIEW <I.next /></span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {s.cta && (
              <div className="sec">
                <Link className="btn pri" to="/messages?topic=project">Start a project <I.arrowRight /></Link>
              </div>
            )}
          </div>

          <div className="reply">
            <Link className="in" to={`/messages?topic=question&about=${encodeURIComponent(s.name)}`}>
              Ask me about {s.name}…
            </Link>
          </div>
        </div>
      </div>

      <Peek skill={skills[i + 1]} onClick={next} />
      <Peek skill={skills[i + 2]} far onClick={() => goSkill(i + 2)} />
    </div>
  )
}
