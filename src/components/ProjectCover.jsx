import { useLayoutEffect, useRef, useState } from 'react'

const BASE = 300

// Draws a fixed 300×300 artboard and scales it to "cover" whatever box it sits in,
// so the CSS covers look the same in a 130px mobile tile and an 800px modal.
function Scaled({ children, contain = false }) {
  const ref = useRef(null)
  const [box, setBox] = useState({ s: 1, x: 0, y: 0 })
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const fit = () => {
      const w = el.clientWidth
      const h = el.clientHeight
      const s = (contain ? Math.min(w / BASE, h / BASE) : Math.max(w / BASE, h / BASE)) || 1
      setBox({ s, x: (w - BASE * s) / 2, y: (h - BASE * s) / 2 })
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [contain])
  return (
    <div ref={ref} className={`scaled${contain ? ' contain' : ''}`}>
      <div className="scaled-in" style={{ transform: `translate(${box.x}px, ${box.y}px) scale(${box.s})` }}>
        {children}
      </div>
    </div>
  )
}

const Bar = () => (
  <div className="a-bar">
    <i /><i /><i />
  </div>
)

function CsuLends({ detail }) {
  const items = [
    { c: '#cfe7da', ok: true },
    { c: '#f3dfb0', ok: true },
    { c: '#d9d3f0', ok: false },
  ]
  return (
    <div className={`art art-csulends${detail ? ' detail' : ''}`}>
      <div className="a-win">
        <Bar />
        <div className="a-hd">
          <span>CSU<em>Lends</em></span>
          {detail && <small><span>Browse</span><span>My loans</span><span>Lend an item</span></small>}
        </div>
        <div className="a-grid">
          {items.map((it, i) => (
            <div className="a-it" key={i}>
              <div className="a-ph" style={{ background: it.c }} />
              <div className="a-l" />
              {detail && <div className="a-l2" />}
              <div className="a-ok" style={it.ok ? undefined : { color: '#b0702a' }}>
                {it.ok ? '● AVAILABLE' : detail ? '● BORROWED · DUE FRI' : '● BORROWED'}
              </div>
              {detail && <div className={`a-bt${it.ok ? '' : ' off'}`}>{it.ok ? 'Request to borrow' : 'Join waitlist'}</div>}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

const Tonaldo = () => (
  <div className="art art-tonaldo">
    <div className="a-stripes" />
    <div className="a-nav"><i /><i /><i /><i /></div>
    <div className="a-crest"><div>TFC</div></div>
  </div>
)

const Upliving = () => (
  <div className="art art-upliving">
    <div className="a-blob" />
    <div className="a-win">
      <Bar />
      <div className="a-hero">Care that feels<br />like <em>community.</em></div>
      <div className="a-p" style={{ width: '70%' }} />
      <div className="a-p" style={{ width: '55%' }} />
      <span className="a-cta">Get support →</span>
    </div>
    <div className="a-pic" />
  </div>
)

const Portfolio = () => (
  <div className="art art-portfolio">
    <div className="a-mini">
      <div className="a-mr">
        <div className="a-ring"><div><div>KB</div></div></div>
        <div><i style={{ width: 90 }} /><i style={{ width: 60, opacity: 0.5 }} /></div>
      </div>
      <div className="a-mg"><b /><b /><b /><b /><b /><b /></div>
    </div>
  </div>
)

const StudentTools = () => (
  <div className="art art-studenttools">
    <div className="a-hdr">Student<br /><em>Tools</em> Hub</div>
    <div className="a-cards">
      {['#ff8a5c', '#5cc8ff', '#8f7bff', '#3ad08a'].map((c) => (
        <div className="a-c" key={c}><i style={{ background: c }} /><s /></div>
      ))}
    </div>
  </div>
)

const GameEngine = () => (
  <div className="art art-gameengine">
    <div className="a-gridbg" />
    <div className="a-code">
      <b>const</b> scene = <u>new</u> Scene()<br />scene.add(<u>mesh</u>)<br />engine.<b>run</b>()
    </div>
    <div className="a-cube" />
  </div>
)

function Generic({ project }) {
  const { theme, title } = project
  const initials = title
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 3)
    .toUpperCase()
  return (
    <div className="art art-generic" style={{ background: `linear-gradient(150deg, ${theme.bg}, ${theme.bg2})` }}>
      <div className="a-mark" style={{ color: theme.accent, borderColor: theme.accent }}>{initials}</div>
    </div>
  )
}

const ARTS = {
  csulends: CsuLends,
  tonaldo: Tonaldo,
  upliving: Upliving,
  portfolio: Portfolio,
  studenttools: StudentTools,
  gameengine: GameEngine,
}

/**
 * The visual for a project: its first screenshot if it has one, otherwise
 * its built-in CSS art, otherwise a generic cover in the project's colors.
 */
export default function ProjectCover({ project, image, detail = false }) {  // detail: larger art, fitted inside the box
  const src = image ?? project.images[0]
  if (src) return <img className="cover-img" src={src} alt={`${project.title} screenshot`} loading="lazy" />
  const Art = ARTS[project.art]
  return (
    <Scaled contain={detail}>
      {Art ? <Art detail={detail} /> : <Generic project={project} />}
    </Scaled>
  )
}

export const hasArt = (key) => Boolean(ARTS[key])
