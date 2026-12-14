import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Avatar from './Avatar'
import ProjectCover from './ProjectCover'
import { profile } from '../data/profile'
import { isExternal } from '../lib/utils'
import { I, NoteIcon } from './icons'


function share(project) {
  const url = `${window.location.origin}/project/${project.slug}`
  if (navigator.share) navigator.share({ title: project.title, url }).catch(() => {})
  else navigator.clipboard?.writeText(url)
}

/** The project "post": media carousel + caption side panel. Used in the modal and on the full page. */
export default function PostView({ project, index, total }) {
  const [slide, setSlide] = useState(0)
  const [liked, setLiked] = useState(false)
  const [copied, setCopied] = useState(false)
  useEffect(() => setSlide(0), [project.slug])

  const media = project.images.length ? project.images : [null]
  const { links } = project
  const hasCase = project.case_study.length > 0

  const LiveBtn = links.live
    ? isExternal(links.live)
      ? <a className="btn pri" href={links.live} target="_blank" rel="noreferrer"><I.live /> Live demo</a>
      : <Link className="btn pri" to={links.live}><I.live /> Live demo</Link>
    : <span className="btn pri disabled" title="Live link coming soon"><I.live /> Live demo</span>

  return (
    <article className="post">
      <div className="media" style={{ background: `linear-gradient(150deg, ${project.theme.bg}, ${project.theme.bg2})` }}>
        <ProjectCover project={project} image={media[slide]} detail />
        {media.length > 1 && (
          <>
            <button className="m-ar l" aria-label="Previous image" onClick={() => setSlide((s) => (s - 1 + media.length) % media.length)}><I.prev /></button>
            <button className="m-ar r" aria-label="Next image" onClick={() => setSlide((s) => (s + 1) % media.length)}><I.next /></button>
            <div className="dots">
              {media.map((_, i) => (
                <button key={i} className={i === slide ? 'on' : ''} aria-label={`Image ${i + 1}`} onClick={() => setSlide(i)} />
              ))}
            </div>
          </>
        )}
      </div>

      <div className="side">
        <div className="top">
          <Avatar size={38} />
          <div>
            <b>{profile.handle}</b>
            <div className="loc">{[project.location, project.year].filter(Boolean).join(' · ')}</div>
          </div>
          <span className="more" aria-hidden><I.more /></span>
        </div>

        <div className="body">
          <div className="cap">
            <b>{profile.handle}</b>
            {project.title}{project.short ? ` — ${project.short.replace(/^[A-Z]/, (c) => c.toLowerCase())}` : ''}
            {project.description && project.description.split(/\n\n+/).map((p, i) => <p key={i}>{p}</p>)}
            {project.hashtags.length > 0 && <p className="hash">{project.hashtags.map((h) => `#${h}`).join(' ')}</p>}
          </div>

          {project.build_notes.length > 0 && (
            <>
              <div className="sec">// BUILD NOTES</div>
              {project.build_notes.map((n, i) => {
                return (
                  <div className="cm" key={i}>
                    <span className="ico"><NoteIcon label={n.label} /></span>
                    <div>
                      <b>{n.label}</b> {n.text}
                      {n.tag && <small>{n.tag}</small>}
                    </div>
                  </div>
                )
              })}
            </>
          )}
        </div>

        <div className="act">
          <div className="ic">
            <button aria-label="Like" aria-pressed={liked} className={liked ? 'liked' : ''} onClick={() => setLiked((l) => !l)}><I.heart fill={liked ? 'currentColor' : 'none'} /></button>
            <Link to={`/messages?topic=question&about=${encodeURIComponent(project.title)}`} aria-label="Message about this project"><I.comment /></Link>
            <button aria-label="Share" onClick={() => { share(project); setCopied(true); setTimeout(() => setCopied(false), 1500) }}><I.share /></button>
            {copied && <span className="copied">link copied</span>}
          </div>
          <div className="likes">{project.stack.join(' · ')}</div>
          <div className="date">
            PROJECT {index + 1} OF {total}
            {project.status_note ? ` · ${project.status_note.toUpperCase()}` : ''}
          </div>
        </div>

        <div className="cta">
          {LiveBtn}
          {links.code
            ? <a className="btn" href={links.code} target="_blank" rel="noreferrer"><I.code /> Source</a>
            : <span className="btn disabled" title="Source not public"><I.code /> Source</span>}
          {hasCase
            ? <Link className="btn" to={`/case-studies/${project.slug}`}>Case study</Link>
            : <span className="btn disabled">Case study</span>}
        </div>
      </div>
    </article>
  )
}
