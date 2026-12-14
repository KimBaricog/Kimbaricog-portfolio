import { useMemo, useState } from 'react'
import { supabase, IMAGE_BUCKET, storagePaths } from '../../lib/supabase'
import { ART_OPTIONS, STATUS_OPTIONS } from '../../data/projects'
import { normalizeProject, slugify } from '../../lib/utils'
import ProjectCover from '../../components/ProjectCover'
import { I } from '../../components/icons'

const splitList = (s) => s.split(/[,\n]/).map((x) => x.trim()).filter(Boolean)
const splitLines = (s) => s.split('\n').map((x) => x.trim()).filter(Boolean)

// Editor keeps list fields as plain text so typing commas/newlines feels natural.
function toForm(p) {
  const n = normalizeProject(p)
  return {
    ...n,
    title: p.title || '',
    slug: p.slug || '',
    year: n.year ?? new Date().getFullYear(),
    stackText: n.stack.join(', '),
    hashtagText: n.hashtags.join(' '),
    resumeText: n.resume_bullets.join('\n'),
    live: n.links.live || '',
    code: n.links.code || '',
    slides: n.case_study.map((s) => ({
      ...s,
      flowText: (s.flow || []).map((f) => (f.sub ? `${f.title} | ${f.sub}` : f.title)).join('\n'),
      pointsText: (s.points || []).join('\n'),
    })),
  }
}

function toRow(f) {
  return {
    slug: slugify(f.slug || f.title),
    title: f.title.trim(),
    pinned: f.pinned,
    collab: f.collab,
    published: f.published,
    status: f.status.trim(),
    status_note: f.status_note.trim(),
    year: f.year ? Number(f.year) : null,
    kind: f.kind.trim(),
    location: f.location.trim(),
    short: f.short.trim(),
    description: f.description.trim(),
    stack: splitList(f.stackText),
    hashtags: f.hashtagText.split(/[\s,]+/).map((h) => h.replace(/^#/, '').trim()).filter(Boolean),
    build_notes: f.build_notes.filter((b) => b.label || b.text),
    links: { live: f.live.trim(), code: f.code.trim() },
    images: f.images,
    theme: f.theme,
    art: f.art,
    case_problem: f.case_problem.trim(),
    case_minutes: Number(f.case_minutes) || 3,
    case_study: f.slides
      .filter((s) => s.headline || s.body || s.kicker)
      .map(({ flowText, pointsText, ...s }) => {
        const flow = splitLines(flowText).map((l) => {
          const [title, sub] = l.split('|').map((x) => x.trim())
          return sub ? { title, sub } : { title }
        })
        const points = splitLines(pointsText)
        const out = { kicker: s.kicker || '', headline: s.headline || '', body: s.body || '' }
        if (flow.length) out.flow = flow
        if (points.length) out.points = points
        if (s.why) { out.why = s.why; out.why_title = s.why_title || '' }
        if (s.image) out.image = s.image
        return out
      }),
    resume_bullets: splitLines(f.resumeText),
    sort_order: f.sort_order,
  }
}

const Field = ({ label, hint, children, wide }) => (
  <label className={`fld${wide ? ' wide' : ''}`}>
    <span>{label}{hint && <em>{hint}</em>}</span>
    {children}
  </label>
)

export default function ProjectEditor({ project, nextOrder, onClose }) {
  const isNew = !project.id
  const [f, setF] = useState(() => toForm(isNew ? { sort_order: nextOrder, published: true } : project))
  const [slugTouched, setSlugTouched] = useState(!isNew)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(0)
  const [err, setErr] = useState('')
  const [urlDraft, setUrlDraft] = useState('')
  const removedImages = useMemo(() => new Set(), [])

  const set = (k) => (e) => {
    const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setF((s) => {
      const next = { ...s, [k]: v }
      if (k === 'title' && !slugTouched) next.slug = slugify(v)
      return next
    })
  }
  const setTheme = (k) => (e) => setF((s) => ({ ...s, theme: { ...s.theme, [k]: e.target.value } }))
  const setIn = (list, i, k) => (e) =>
    setF((s) => ({ ...s, [list]: s[list].map((x, j) => (j === i ? { ...x, [k]: e.target.value } : x)) }))
  const addTo = (list, item) => setF((s) => ({ ...s, [list]: [...s[list], item] }))
  const removeFrom = (list, i) => setF((s) => ({ ...s, [list]: s[list].filter((_, j) => j !== i) }))
  const moveIn = (list, i, d) =>
    setF((s) => {
      const a = [...s[list]]
      const j = i + d
      if (j < 0 || j >= a.length) return s
      ;[a[i], a[j]] = [a[j], a[i]]
      return { ...s, [list]: a }
    })

  const upload = async (files) => {
    const folder = slugify(f.slug || f.title) || 'project'
    setErr('')
    setUploading(files.length)
    for (const file of files) {
      if (!file.type.startsWith('image/')) continue
      if (file.size > 8 * 1024 * 1024) { setErr(`${file.name} is over 8 MB — resize it first.`); continue }
      const clean = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, '-')
      const path = `${folder}/${Date.now()}-${clean}`
      const { error } = await supabase.storage.from(IMAGE_BUCKET).upload(path, file, { cacheControl: '31536000', upsert: false })
      if (error) { setErr(`Upload failed: ${error.message}`); continue }
      const { data } = supabase.storage.from(IMAGE_BUCKET).getPublicUrl(path)
      setF((s) => ({ ...s, images: [...s.images, data.publicUrl] }))
      setUploading((n) => n - 1)
    }
    setUploading(0)
  }

  const removeImage = (i) => {
    removedImages.add(f.images[i])
    setF((s) => ({ ...s, images: s.images.filter((_, j) => j !== i) }))
  }

  const save = async (e) => {
    e.preventDefault()
    setErr('')
    if (!f.title.trim()) return setErr('Title is required.')
    const row = toRow(f)
    if (!row.slug) return setErr('Slug is required.')
    setSaving(true)
    const q = isNew ? supabase.from('projects').insert(row) : supabase.from('projects').update(row).eq('id', project.id)
    const { error } = await q
    setSaving(false)
    if (error) {
      setErr(error.code === '23505' ? `Another project already uses the slug "${row.slug}".` : error.message)
      return
    }
    // Clean up images that were removed and are no longer used
    const gone = storagePaths([...removedImages].filter((u) => !row.images.includes(u)))
    if (gone.length) await supabase.storage.from(IMAGE_BUCKET).remove(gone)
    onClose(true)
  }

  const preview = normalizeProject(toRow(f))

  return (
    <form className="adm-wrap editor" onSubmit={save}>
      <div className="adm-head sticky">
        <div>
          <button type="button" className="linkish" onClick={() => onClose(false)}><I.prev /> All projects</button>
          <h1>{isNew ? 'New project' : `Edit ${project.title}`}</h1>
        </div>
        <div className="row-btns">
          <label className="switch"><input type="checkbox" checked={f.published} onChange={set('published')} /> Published</label>
          <button type="button" className="btn" onClick={() => onClose(false)}>Cancel</button>
          <button className="btn pri" disabled={saving || uploading > 0}>{saving ? 'Saving…' : uploading ? 'Uploading…' : 'Save'}</button>
        </div>
      </div>
      {err && <div className="adm-msg err">{err}</div>}

      <div className="ed-grid">
        <div className="ed-main">
          <section className="ed-sec">
            <h2>Basics</h2>
            <div className="fields">
              <Field label="Title"><input value={f.title} onChange={set('title')} required placeholder="CSULends" /></Field>
              <Field label="Slug" hint="the URL: /project/slug">
                <input value={f.slug} onChange={(e) => { setSlugTouched(true); set('slug')(e) }} onBlur={() => setF((s) => ({ ...s, slug: slugify(s.slug) }))} />
              </Field>
              <Field label="Badge" hint="shown on the tile">
                <input list="status-opts" value={f.status} onChange={set('status')} placeholder="LIVE" />
                <datalist id="status-opts">{STATUS_OPTIONS.map((s) => <option key={s} value={s} />)}</datalist>
              </Field>
              <Field label="Status note" hint="e.g. in testing"><input value={f.status_note} onChange={set('status_note')} /></Field>
              <Field label="Kind" hint="e.g. Web app"><input value={f.kind} onChange={set('kind')} /></Field>
              <Field label="Year"><input type="number" value={f.year ?? ''} onChange={set('year')} /></Field>
              <Field label="Location line" hint="under your handle in the post"><input value={f.location} onChange={set('location')} placeholder="Caraga State University" /></Field>
              <Field label="Stack" hint="comma separated"><input value={f.stackText} onChange={set('stackText')} placeholder="React, Supabase, Vercel" /></Field>
            </div>
            <div className="checks">
              <label><input type="checkbox" checked={f.pinned} onChange={set('pinned')} /> Pinned (shows first)</label>
              <label><input type="checkbox" checked={f.collab} onChange={set('collab')} /> Show under COLLABS</label>
            </div>
          </section>

          <section className="ed-sec">
            <h2>Post</h2>
            <div className="fields">
              <Field label="One-liner" wide hint="tile hover + caption"><input value={f.short} onChange={set('short')} /></Field>
              <Field label="Description" wide hint="blank line = new paragraph"><textarea rows={4} value={f.description} onChange={set('description')} /></Field>
              <Field label="Hashtags" wide hint="space separated"><input value={f.hashtagText} onChange={set('hashtagText')} placeholder="react supabase campus" /></Field>
              <Field label="Live demo URL"><input value={f.live} onChange={set('live')} placeholder="https://…" /></Field>
              <Field label="Source code URL"><input value={f.code} onChange={set('code')} placeholder="https://github.com/…" /></Field>
            </div>
          </section>

          <section className="ed-sec">
            <h2>Images <em>first image is the cover · 1080×1080 works best</em></h2>
            <div className="imgs">
              {f.images.map((src, i) => (
                <div className="img" key={src + i}>
                  <img src={src} alt="" />
                  <div className="img-bts">
                    <button type="button" onClick={() => moveIn('images', i, -1)} disabled={i === 0} title="Move left"><I.arrowLeft /></button>
                    <button type="button" onClick={() => moveIn('images', i, 1)} disabled={i === f.images.length - 1} title="Move right"><I.arrowRight /></button>
                    <button type="button" onClick={() => removeImage(i)} title="Remove"><I.close /></button>
                  </div>
                  {i === 0 && <span className="cover-tag">COVER</span>}
                </div>
              ))}
              <label className="img drop">
                <input type="file" accept="image/*" multiple onChange={(e) => { upload([...e.target.files]); e.target.value = '' }} />
                {uploading ? `Uploading ${uploading}…` : <><I.image size={22} /><span>Upload</span></>}
              </label>
            </div>
            <div className="inline">
              <input value={urlDraft} onChange={(e) => setUrlDraft(e.target.value)} placeholder="…or paste an image URL" />
              <button type="button" className="btn" onClick={() => { if (urlDraft.trim()) { addTo('images', urlDraft.trim()); setUrlDraft('') } }}>Add URL</button>
            </div>
          </section>

          <section className="ed-sec">
            <h2>Build notes <em>the “comments” in the post</em></h2>
            {f.build_notes.map((n, i) => (
              <div className="rep" key={i}>
                <input value={n.label || ''} onChange={setIn('build_notes', i, 'label')} placeholder="Frontend" className="sm" />
                <input value={n.text || ''} onChange={setIn('build_notes', i, 'text')} placeholder="React SPA with search and borrow requests" />
                <input value={n.tag || ''} onChange={setIn('build_notes', i, 'tag')} placeholder="stack" className="sm" />
                <button type="button" className="icon" onClick={() => removeFrom('build_notes', i)} title="Remove"><I.close /></button>
              </div>
            ))}
            <button type="button" className="btn" onClick={() => addTo('build_notes', { label: '', text: '', tag: '' })}><I.plus /> Add note</button>
          </section>

          <section className="ed-sec">
            <h2>Case study <em>leave empty to skip — slides show as a story</em></h2>
            <div className="fields">
              <Field label="Problem (reel cover)" wide><input value={f.case_problem} onChange={set('case_problem')} /></Field>
              <Field label="Minutes to read"><input type="number" min={1} value={f.case_minutes} onChange={set('case_minutes')} /></Field>
            </div>
            {f.slides.map((s, i) => (
              <div className="slide-ed" key={i}>
                <div className="slide-hd">
                  <b>Slide {String(i + 1).padStart(2, '0')}</b>
                  <span>
                    <button type="button" className="icon" onClick={() => moveIn('slides', i, -1)} disabled={i === 0}><I.arrowUp /></button>
                    <button type="button" className="icon" onClick={() => moveIn('slides', i, 1)} disabled={i === f.slides.length - 1}><I.arrowDown /></button>
                    <button type="button" className="icon" onClick={() => removeFrom('slides', i)}><I.close /></button>
                  </span>
                </div>
                <div className="fields">
                  <Field label="Step name"><input value={s.kicker || ''} onChange={setIn('slides', i, 'kicker')} placeholder="The problem" /></Field>
                  <Field label="Headline"><input value={s.headline || ''} onChange={setIn('slides', i, 'headline')} /></Field>
                  <Field label="Body" wide><textarea rows={2} value={s.body || ''} onChange={setIn('slides', i, 'body')} /></Field>
                  <Field label="Flow steps" hint="one per line: Title | subtitle"><textarea rows={3} value={s.flowText || ''} onChange={setIn('slides', i, 'flowText')} /></Field>
                  <Field label="Bullet points" hint="one per line"><textarea rows={3} value={s.pointsText || ''} onChange={setIn('slides', i, 'pointsText')} /></Field>
                  <Field label="Callout title"><input value={s.why_title || ''} onChange={setIn('slides', i, 'why_title')} placeholder="WHY THREE STEPS" /></Field>
                  <Field label="Callout text"><input value={s.why || ''} onChange={setIn('slides', i, 'why')} /></Field>
                  <Field label="Image URL" wide hint="optional screenshot"><input value={s.image || ''} onChange={setIn('slides', i, 'image')} /></Field>
                </div>
              </div>
            ))}
            <button
              type="button"
              className="btn"
              onClick={() => addTo('slides', { kicker: ['The problem', 'The approach', 'The build', 'Results & next'][f.slides.length] || '', headline: '', body: '', flowText: '', pointsText: '' })}
            >
              <I.plus /> Add slide
            </button>
          </section>

          <section className="ed-sec">
            <h2>Résumé <em>projects with bullets appear on /resume</em></h2>
            <Field label="Bullets" wide hint="one per line"><textarea rows={3} value={f.resumeText} onChange={set('resumeText')} /></Field>
          </section>
        </div>

        <aside className="ed-side">
          <section className="ed-sec">
            <h2>Look</h2>
            <div className="colors">
              {[['bg', 'Background'], ['bg2', 'Gradient end'], ['accent', 'Accent'], ['text', 'Label text']].map(([k, l]) => (
                <label key={k}><input type="color" value={f.theme[k]} onChange={setTheme(k)} />{l}</label>
              ))}
            </div>
            <Field label="Built-in cover art" hint="used when there are no images">
              <select value={f.art} onChange={set('art')}>
                {ART_OPTIONS.map((a) => <option key={a} value={a}>{a || '(generic — initials)'}</option>)}
              </select>
            </Field>
          </section>
          <section className="ed-sec">
            <h2>Preview</h2>
            <div className="pv-tile" style={{ background: preview.theme.bg }}>
              <ProjectCover project={preview} />
              {preview.status && <span className="badge">{preview.status}</span>}
              <div className="lbl" style={{ color: preview.images.length ? '#fff' : preview.theme.text }}>
                <b>{preview.title}</b>
                <span>{preview.stack.slice(0, 2).join(' · ').toUpperCase()}</span>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </form>
  )
}
