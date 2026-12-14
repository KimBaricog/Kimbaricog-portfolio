import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase, IMAGE_BUCKET, storagePaths } from '../../lib/supabase'
import { useData } from '../../context/DataContext'
import { seedProjects } from '../../data/projects'
import ProjectCover from '../../components/ProjectCover'
import { badgeStyle } from '../../lib/utils'
import ProjectEditor from './ProjectEditor'
import { I } from '../../components/icons'

export default function ProjectsAdmin() {
  const { allProjects, refresh, source, error } = useData()
  const [editing, setEditing] = useState(null) // project object, or {} for new
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')
  const list = source === 'supabase' ? allProjects : []

  const flash = (t) => { setNote(t); setTimeout(() => setNote(''), 2500) }

  const importSeed = async () => {
    setBusy(true)
    const { error } = await supabase.from('projects').upsert(seedProjects, { onConflict: 'slug' })
    setBusy(false)
    if (error) return flash(`Import failed: ${error.message}`)
    await refresh()
    flash('Starter projects imported.')
  }

  const togglePublish = async (p) => {
    const { error } = await supabase.from('projects').update({ published: !p.published }).eq('id', p.id)
    if (error) return flash(error.message)
    refresh()
  }

  const move = async (i, dir) => {
    const j = i + dir
    if (j < 0 || j >= list.length) return
    const order = [...list]
    ;[order[i], order[j]] = [order[j], order[i]]
    setBusy(true)
    const updates = order
      .map((p, idx) => ({ id: p.id, sort_order: (idx + 1) * 10, was: p.sort_order }))
      .filter((u) => u.sort_order !== u.was)
    const results = await Promise.all(updates.map((u) => supabase.from('projects').update({ sort_order: u.sort_order }).eq('id', u.id)))
    setBusy(false)
    const failed = results.find((r) => r.error)
    if (failed) flash(failed.error.message)
    refresh()
  }

  const remove = async (p) => {
    if (!window.confirm(`Delete "${p.title}"? This can't be undone.`)) return
    const { error } = await supabase.from('projects').delete().eq('id', p.id)
    if (error) return flash(error.message)
    const paths = storagePaths(p.images)
    if (paths.length) await supabase.storage.from(IMAGE_BUCKET).remove(paths)
    refresh()
    flash('Deleted.')
  }

  if (editing)
    return (
      <ProjectEditor
        project={editing}
        nextOrder={(list.reduce((m, p) => Math.max(m, p.sort_order), 0) || 0) + 10}
        onClose={(saved) => { setEditing(null); if (saved) { refresh(); flash('Saved — the site is updated.') } }}
      />
    )

  return (
    <div className="adm-wrap">
      <div className="adm-head">
        <div>
          <h1>Projects</h1>
          <p className="muted">Changes go live on the site immediately. Pinned projects always show first.</p>
        </div>
        <button className="btn pri" onClick={() => setEditing({})}><I.plus /> New project</button>
      </div>
      {note && <div className="adm-msg">{note}</div>}
      {error && <div className="adm-msg err">Couldn't load from Supabase: {error}. Did you run supabase/schema.sql?</div>}

      {list.length === 0 && !error && (
        <div className="adm-empty">
          <p>No projects in the database yet.</p>
          <button className="btn pri" disabled={busy} onClick={importSeed}>{busy ? 'Importing…' : 'Import the 6 starter projects'}</button>
          <p className="muted">Or start from scratch with “New project”.</p>
        </div>
      )}

      <div className="adm-list">
        {list.map((p, i) => (
          <div className={`adm-row${p.published ? '' : ' draft'}`} key={p.id}>
            <div className="adm-thumb" style={{ background: p.theme.bg }}><ProjectCover project={p} /></div>
            <div className="adm-info">
              <b>{p.title}</b>
              <span className="muted">/{p.slug} · {p.stack.join(', ')}</span>
              <span className="adm-badges">
                {p.pinned && <span className="tag"><I.pin /> pinned</span>}
                {p.status && <span className="tag" style={badgeStyle(p.status)}>{p.status}</span>}
                {p.case_study.length > 0 && <span className="tag"><I.play /> case study</span>}
                {!p.published && <span className="tag draft-tag">DRAFT</span>}
              </span>
            </div>
            <div className="adm-actions">
              <button className="icon" title="Move up" disabled={busy || i === 0} onClick={() => move(i, -1)}><I.arrowUp /></button>
              <button className="icon" title="Move down" disabled={busy || i === list.length - 1} onClick={() => move(i, 1)}><I.arrowDown /></button>
              <button className="btn" onClick={() => togglePublish(p)}>{p.published ? 'Unpublish' : 'Publish'}</button>
              {p.published && <Link className="btn" to={`/project/${p.slug}`} target="_blank">View</Link>}
              <button className="btn pri" onClick={() => setEditing(p)}>Edit</button>
              <button className="btn danger" onClick={() => remove(p)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
