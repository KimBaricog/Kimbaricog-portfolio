import { Link, useSearchParams } from 'react-router-dom'
import Avatar from '../components/Avatar'
import ProjectTile from '../components/ProjectTile'
import { useData } from '../context/DataContext'
import { profile } from '../data/profile'
import { skills } from '../data/skills'
import { I, SkillIcon } from '../components/icons'

export function ProfileTabs({ active }) {
  const tabs = [
    { id: 'projects', to: '/', icon: I.grid, label: 'PROJECTS' },
    { id: 'cases', to: '/case-studies', icon: I.cases, label: 'CASE STUDIES' },
    { id: 'collabs', to: '/?tab=collabs', icon: I.collabs, label: 'COLLABS' },
  ]
  return (
    <nav className="ptabs" aria-label="Profile sections">
      {tabs.map((t) => (
        <Link key={t.id} to={t.to} className={active === t.id ? 'on' : ''} aria-current={active === t.id ? 'page' : undefined}>
          <t.icon className="tab-ic" aria-hidden />
          <span className="tab-tx">{t.label}</span>
        </Link>
      ))}
    </nav>
  )
}

export function Highlights() {
  return (
    <section className="hl" aria-label="Skills">
      {skills.map((s) => (
        <Link key={s.id} to={`/skills/${s.id}`} className="h">
          <div className="c">
            <div className="hl-ic" style={{ '--c': s.color, '--c-light': s.colorLight || s.color }}><SkillIcon name={s.icon} /></div>
          </div>
          {s.name}
        </Link>
      ))}
    </section>
  )
}

export default function Profile() {
  const { projects, loading } = useData()
  const [params] = useSearchParams()
  const tab = params.get('tab') === 'collabs' ? 'collabs' : 'projects'
  const list = tab === 'collabs' ? projects.filter((p) => p.collab) : projects

  return (
    <div className="wrap">
      <section className="phead">
        <Avatar size={168} className="ph-av spin" />
        <div className="ph-handle">
          <h1 className="handle">{profile.handle}</h1>
          <span className="verified" title="That's me"><I.check strokeWidth={3.5} /></span>
        </div>
        <div className="ph-btns">
          <Link className="btn pri" to="/messages?topic=project">Hire me</Link>
          <Link className="btn" to="/messages?topic=question">Message</Link>
          <Link className="btn" to="/resume">Résumé</Link>
        </div>
        <div className="ph-stats">
          <span><b>{projects.length}</b> projects</span>
          <span><b>{profile.years}</b> years<span className="hide-m"> building</span></span>
          <span><b>{profile.coreTools}</b><span className="hide-m"> core</span> tools</span>
        </div>
        <div className="ph-bio">
          <div className="name">{profile.name}</div>
          <div className="role">
            {profile.role} · <span className="hide-m">{profile.school}</span>
            <span className="show-m">{profile.schoolShort}</span>
          </div>
          <div className="bio">
            {profile.bio.map((l, i) => (
              <span key={i} className={i > 0 ? 'hide-m' : ''}>{l}<br /></span>
            ))}
            <a className="mail" href={`mailto:${profile.email}`}><I.mail aria-hidden />{profile.email}</a>
          </div>
          <div className="status">
            <span className="dot" />
            {profile.availability}<span className="hide-m">{' · '}{profile.replies}</span>
          </div>
        </div>
      </section>

      <Highlights />
      <ProfileTabs active={tab} />

      {loading ? (
        <section className="feed">
          {Array.from({ length: 6 }, (_, i) => <div key={i} className="tile skeleton" />)}
        </section>
      ) : list.length ? (
        <section className="feed">
          {list.map((p) => <ProjectTile key={p.slug} project={p} />)}
        </section>
      ) : (
        <div className="empty">
          {tab === 'collabs' ? 'No collaborations yet.' : 'New projects coming soon.'}
        </div>
      )}

      <div className="footer">
        © {new Date().getFullYear()} {profile.name} · Built with React · Click any project to open its post
      </div>
    </div>
  )
}
