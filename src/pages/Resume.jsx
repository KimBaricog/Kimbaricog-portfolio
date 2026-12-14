import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { useData } from '../context/DataContext'
import { profile } from '../data/profile'
import { I } from '../components/icons'

export default function Resume() {
  const { projects } = useData()
  const [qr, setQr] = useState('')
  const [copied, setCopied] = useState(false)
  const r = profile.resume
  const listed = projects.filter((p) => p.resume_bullets.length > 0)
  const site = typeof window !== 'undefined' ? window.location.origin : `https://${profile.domain}`

  useEffect(() => {
    QRCode.toDataURL(site, { margin: 0, width: 240, color: { dark: '#17181c', light: '#f7f6f2' } }).then(setQr).catch(() => {})
  }, [site])

  const share = () => {
    const url = `${site}/resume`
    if (navigator.share) navigator.share({ title: `${profile.name} — Résumé`, url }).catch(() => {})
    else { navigator.clipboard?.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1500) }
  }

  return (
    <div className="wrap resume">
      <div className="bar no-print">
        <div>
          <h2>Résumé</h2>
          <p>One page, always up to date with the projects on this site.</p>
        </div>
        <div className="bts">
          <button className="btn" onClick={share}><I.share /> {copied ? 'Link copied' : 'Share'}</button>
          {profile.resumePdf
            ? <a className="btn pri" href={profile.resumePdf} download><I.download /> Download PDF</a>
            : <button className="btn pri" onClick={() => window.print()}><I.download /> Download PDF</button>}
        </div>
      </div>

      <div className="paper">
        <div className="ph">
          <div>
            <h1>{profile.name}</h1>
            <div className="role">{r.roleLine}</div>
          </div>
          <div className="ct">
            {profile.email}<br />{profile.domain}<br />{profile.location}
          </div>
        </div>
        <div className="cols">
          <div>
            <div className="s"><h3>SUMMARY</h3><p>{r.summary}</p></div>
            <div className="s">
              <h3>PROJECTS</h3>
              {listed.map((p) => (
                <div className="pj" key={p.slug}>
                  <div className="t"><b>{p.title}</b><span>{p.year}</span></div>
                  <div className="st">{p.stack.join(' · ')}{p.status_note ? ` — ${p.status_note}` : ''}</div>
                  <ul>{p.resume_bullets.map((b, i) => <li key={i}>{b}</li>)}</ul>
                </div>
              ))}
            </div>
          </div>
          <div>
            <div className="s"><h3>SKILLS</h3><div className="sk">{r.skills.map((s) => <span key={s}>{s}</span>)}</div></div>
            <div className="s ed"><h3>EDUCATION</h3><b>{r.education.title}</b><span>{r.education.lines.map((l) => <span key={l}>{l}<br /></span>)}</span></div>
            <div className="s ed"><h3>EXPERIENCE</h3><b>{r.experience.title}</b><span>{r.experience.lines.join(' ')}</span></div>
            <div className="s">
              <h3>PORTFOLIO</h3>
              {qr && <img className="qr" src={qr} alt={`QR code linking to ${site}`} />}
              <div className="ql">Scan to see live projects</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
