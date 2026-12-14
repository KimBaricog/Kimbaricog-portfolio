import { Link } from 'react-router-dom'
import Avatar from '../components/Avatar'
import { profile } from '../data/profile'
import { I } from '../components/icons'

export default function About() {
  const a = profile.about
  return (
    <div className="wrap about">
      <div className="top">
        <div className="card me">
          <Avatar size={150} />
          <h1>{profile.name}</h1>
          <div className="h">@{profile.handle}</div>
          <div className="facts">
            <div><I.location aria-hidden />{profile.location} · {profile.timezone}</div>
            <div><I.school aria-hidden />BS Computer Science, Caraga State University</div>
            <div><I.work aria-hidden />{profile.role}, {profile.years} years</div>
            <div><I.mail aria-hidden /><a href={`mailto:${profile.email}`}>{profile.email}</a></div>
          </div>
          <Link className="btn pri" to="/messages?topic=project">Start a project</Link>
        </div>

        <div className="card">
          <div className="lbl">// ABOUT</div>
          <div className="big">
            {a.statement[0]}<em>{a.statement[1]}</em>{a.statement[2]}
          </div>
          <div className="para">{a.paragraph}</div>
          <div className="now">
            {a.now.map((n) => (
              <div key={n.k}><i><span className="now-dot" />{n.k}</i><b>{n.title}</b>{n.text}</div>
            ))}
          </div>
        </div>
      </div>

      <div className="row">
        <div className="card">
          <div className="lbl">// HOW I WORK</div>
          <div className="steps">
            {a.steps.map((s, i) => (
              <div className="st" key={s.title}>
                <span className="n">{String(i + 1).padStart(2, '0')}</span>
                <div><b>{s.title}</b><p>{s.text}</p></div>
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <div className="lbl">// TIMELINE</div>
          <div className="tl">
            {a.timeline.map((e) => (
              <div className={`ev${e.on ? ' on' : ''}`} key={e.title}>
                <small>{e.when}</small><b>{e.title}</b><p>{e.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="tools">
        {a.tools.map((t) => <span className="tag" key={t}>{t}</span>)}
      </div>

      <div className="banner">
        <div>
          <h3>Have a project in mind?</h3>
          <p>Tell me about it — I usually reply within a day.</p>
        </div>
        <Link className="btn pri" to="/messages?topic=project">Send a message <I.arrowRight /></Link>
      </div>
    </div>
  )
}
