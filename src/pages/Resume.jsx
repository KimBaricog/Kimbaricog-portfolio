import { useEffect, useState } from 'react'
import { useData } from '../context/DataContext'
import { profile } from '../data/profile'
import { isExternal } from '../lib/utils'
import { I } from '../components/icons'

// ATS-friendly résumé: one column, standard section headings, plain selectable text,
// real links, no images or tables. "Download PDF" prints it with the browser (Save as PDF).

const SITE = typeof __SITE_URL__ !== 'undefined' ? __SITE_URL__ : `https://${profile.domain}`
const bare = (url = '') => url.replace(/^https?:\/\//, '').replace(/\/$/, '')
const PDF_NAME = `${profile.name.replace(/\s+/g, '-')}-Resume`

export default function Resume() {
  const { projects } = useData()
  const [copied, setCopied] = useState(false)
  const r = profile.resume
  const listed = projects.filter((p) => p.resume_bullets.length > 0)

  // The PDF file name comes from the page title while printing
  useEffect(() => {
    let prev = ''
    const before = () => { prev = document.title; document.title = PDF_NAME }
    const after = () => { if (prev) document.title = prev }
    window.addEventListener('beforeprint', before)
    window.addEventListener('afterprint', after)
    return () => { window.removeEventListener('beforeprint', before); window.removeEventListener('afterprint', after) }
  }, [])

  const share = () => {
    const url = `${SITE}/resume`
    if (navigator.share) navigator.share({ title: `${profile.name} · Résumé`, url }).catch(() => {})
    else { navigator.clipboard?.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1500) }
  }

  const contact = [
    { text: profile.location },
    { text: profile.email, href: `mailto:${profile.email}` },
    { text: bare(SITE), href: SITE },
    profile.github && { text: bare(profile.github), href: profile.github },
  ].filter(Boolean)

  return (
    <div className="wrap resume">
      <div className="bar no-print">
        <div>
          <h2>Résumé</h2>
          <p>One page, ATS-friendly, always up to date with the projects on this site.</p>
        </div>
        <div className="bts">
          <button className="btn" onClick={share}><I.share /> {copied ? 'Link copied' : 'Share'}</button>
          {profile.resumePdf
            ? <a className="btn pri" href={profile.resumePdf} download><I.download /> Download PDF</a>
            : <button className="btn pri" onClick={() => window.print()} title='Choose "Save as PDF" as the printer'><I.download /> Download PDF</button>}
        </div>
      </div>

      <article className="paper" aria-label={`${profile.name} résumé`}>
        <header className="rs-head">
          <h1>{profile.name}</h1>
          <p className="rs-title">{r.title}</p>
          <p className="rs-contact">
            {contact.map((c, i) => (
              <span key={c.text}>
                {i > 0 && <span className="sep" aria-hidden> | </span>}
                {c.href ? <a href={c.href}>{c.text}</a> : c.text}
              </span>
            ))}
          </p>
        </header>

        <section className="rs-sec">
          <h2>Summary</h2>
          <p>{r.summary}</p>
        </section>

        <section className="rs-sec">
          <h2>Skills</h2>
          <ul className="rs-skills">
            {r.skills.map((g) => (
              <li key={g.label}><b>{g.label}:</b> {g.items.join(', ')}</li>
            ))}
          </ul>
        </section>

        {r.experience.length > 0 && (
          <section className="rs-sec">
            <h2>Experience</h2>
            {r.experience.map((x) => (
              <div className="rs-item" key={x.title + x.org}>
                <div className="rs-row">
                  <h3>{x.title}<span className="rs-org">, {x.org}</span></h3>
                  <span className="rs-date">{x.dates}</span>
                </div>
                {x.location && <p className="rs-sub">{x.location}</p>}
                <ul>{x.bullets.map((b) => <li key={b}>{b}</li>)}</ul>
              </div>
            ))}
          </section>
        )}

        {listed.length > 0 && (
          <section className="rs-sec">
            <h2>Projects</h2>
            {listed.map((p) => {
              const live = isExternal(p.links?.live) ? p.links.live : ''
              return (
                <div className="rs-item" key={p.slug}>
                  <div className="rs-row">
                    <h3>{p.title}{p.kind && <span className="rs-org">, {p.kind}</span>}</h3>
                    {p.year && <span className="rs-date">{p.year}</span>}
                  </div>
                  <p className="rs-sub">
                    Technologies: {p.stack.join(', ')}
                    {p.status_note && <> | Status: {p.status_note.charAt(0).toUpperCase() + p.status_note.slice(1)}</>}
                    {live && <> | <a href={live}>{bare(live)}</a></>}
                  </p>
                  <ul>{p.resume_bullets.map((b) => <li key={b}>{b}</li>)}</ul>
                </div>
              )
            })}
          </section>
        )}

        <section className="rs-sec">
          <h2>Education</h2>
          {r.education.map((e) => (
            <div className="rs-item" key={e.degree}>
              <div className="rs-row">
                <h3>{e.degree}</h3>
                <span className="rs-date">{e.dates}</span>
              </div>
              <p className="rs-sub">{e.school}{e.location ? `, ${e.location}` : ''}</p>
            </div>
          ))}
        </section>
      </article>
    </div>
  )
}
