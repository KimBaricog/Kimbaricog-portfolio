import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { I } from '../../components/icons'

export default function MessagesAdmin() {
  const [items, setItems] = useState(null)
  const [err, setErr] = useState('')
  const [open, setOpen] = useState(null)

  const load = useCallback(async () => {
    const { data, error } = await supabase.from('messages').select('*').order('created_at', { ascending: false })
    if (error) setErr(error.message)
    else setItems(data)
  }, [])

  useEffect(() => { load() }, [load])

  const toggleRead = async (m) => {
    await supabase.from('messages').update({ read: !m.read }).eq('id', m.id)
    load()
  }
  const remove = async (m) => {
    if (!window.confirm(`Delete the message from ${m.name}?`)) return
    await supabase.from('messages').delete().eq('id', m.id)
    load()
  }
  const expand = async (m) => {
    setOpen(open === m.id ? null : m.id)
    if (!m.read) { await supabase.from('messages').update({ read: true }).eq('id', m.id); load() }
  }

  const unread = items?.filter((m) => !m.read).length || 0

  return (
    <div className="adm-wrap">
      <div className="adm-head">
        <div>
          <h1>Messages {unread > 0 && <span className="count">{unread} new</span>}</h1>
          <p className="muted">Sent from the contact chat on /messages.</p>
        </div>
        <button className="btn" onClick={load}><I.refresh /> Refresh</button>
      </div>
      {err && <div className="adm-msg err">{err}</div>}
      {items === null && !err && <p className="muted">Loading…</p>}
      {items?.length === 0 && <div className="adm-empty"><p>No messages yet.</p></div>}

      <div className="adm-list">
        {items?.map((m) => (
          <div key={m.id} className={`msg-row${m.read ? '' : ' unread'}`}>
            <button className="msg-sum" onClick={() => expand(m)}>
              <span className="u" />
              <b>{m.name}</b>
              <span className="muted">{m.topic}</span>
              <span className="muted when">{new Date(m.created_at).toLocaleString()}</span>
            </button>
            {open === m.id && (
              <div className="msg-detail">
                <div className="kv">
                  <span>Email</span><a href={`mailto:${m.email}?subject=${encodeURIComponent('Re: ' + (m.topic || 'your message'))}`}>{m.email}</a>
                  {m.budget && <><span>Budget</span><b>{m.budget}</b></>}
                  {m.timeline && <><span>Timeline</span><b>{m.timeline}</b></>}
                </div>
                {m.body && <p className="msg-body">{m.body}</p>}
                {Array.isArray(m.transcript) && m.transcript.length > 0 && (
                  <details>
                    <summary>Chat transcript</summary>
                    {m.transcript.map((t, i) => <div key={i} className={`tr ${t.from}`}>{t.from === 'k' ? 'You' : m.name}: {t.text}</div>)}
                  </details>
                )}
                <div className="row-btns">
                  <a className="btn pri" href={`mailto:${m.email}?subject=${encodeURIComponent('Re: ' + (m.topic || 'your message'))}`}>Reply by email</a>
                  <button className="btn" onClick={() => toggleRead(m)}>Mark {m.read ? 'unread' : 'read'}</button>
                  <button className="btn danger" onClick={() => remove(m)}>Delete</button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
