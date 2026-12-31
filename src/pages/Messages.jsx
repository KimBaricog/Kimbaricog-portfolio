import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Avatar from '../components/Avatar'
import { profile } from '../data/profile'
import { supabase } from '../lib/supabase'
import { I } from '../components/icons'

const TOPICS = {
  project: {
    icon: I.skills, color: 'var(--accent-ink)', bg: 'rgba(132,204,22,.16)',
    title: 'Start a project', sub: 'Websites, web apps, redesigns',
    greet: 'Hey! Thanks for stopping by. What are you looking to build?',
    chips: ['New website', 'Web app', 'Redesign', 'Something else'],
    followUp: "Nice, that's right in my lane. A few quick details so I can send you a proper quote:",
    budget: true,
  },
  question: {
    icon: I.question, color: 'var(--accent2-ink)', bg: 'rgba(79,209,255,.15)',
    title: 'Quick question', sub: 'Ask anything about my work',
    greet: 'Sure! Type your question below.',
    chips: [],
    followUp: 'Good question! Leave your name and email so I can reply properly:',
  },
  collab: {
    icon: I.handshake, color: 'var(--pink-ink)', bg: 'rgba(255,106,213,.14)',
    title: 'Collab or hiring', sub: 'Teams, internships, roles',
    greet: 'Hi! What kind of opportunity is it?',
    chips: ['Team project', 'Internship', 'Job role', 'Something else'],
    followUp: "Sounds great. Tell me a bit more and I'll get back to you:",
  },
  email: {
    icon: I.mail, color: 'var(--text)', bg: 'var(--surface)',
    title: 'Email me directly', sub: profile.email,
  },
}

const emptyForm = { name: '', email: '', budget: profile.budgets[1], timeline: profile.timelines[1], body: '' }

// Every conversation starts with my greeting waiting as an unread message, like a new DM.
const newConvo = (k) => ({
  thread: [{
    from: 'k',
    text: k === 'email' ? `You can email me any time at ${profile.email}. I usually reply within a day.` : TOPICS[k].greet,
  }],
  stage: k === 'email' ? 'email' : 'chips',
  picked: null,
  form: emptyForm,
  read: false,
})

const STORE = 'kim.chats.v1'
const loadConvos = () => {
  const fresh = Object.fromEntries(Object.keys(TOPICS).map((k) => [k, newConvo(k)]))
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORE) || 'null')
    if (saved) for (const k of Object.keys(fresh)) if (saved[k]?.thread) fresh[k] = saved[k]
  } catch { /* ignore broken storage */ }
  return fresh
}

const preview = (c) => {
  const last = c.thread[c.thread.length - 1]
  if (c.stage === 'sent') return 'Message sent'
  if (!last) return ''
  return last.from === 'y' ? `You: ${last.text}` : last.text
}

export default function Messages() {
  const [params, setParams] = useSearchParams()
  const active = TOPICS[params.get('topic')] ? params.get('topic') : null
  const about = params.get('about')

  const [convos, setConvos] = useState(loadConvos)
  const [typing, setTyping] = useState({})
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const [err, setErr] = useState('')
  const [copied, setCopied] = useState(false)
  const endRef = useRef(null)
  const inputRef = useRef(null)
  const timers = useRef([])
  const activeRef = useRef(active)
  activeRef.current = active

  const patch = (k, fn) => setConvos((all) => ({ ...all, [k]: { ...all[k], ...fn(all[k]) } }))

  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  useEffect(() => { sessionStorage.setItem(STORE, JSON.stringify(convos)) }, [convos])

  // Opening a chat marks it read; links like "Ask me about React" tailor an untouched chat.
  useEffect(() => {
    setErr('')
    setDraft('')
    if (!active) return
    patch(active, (c) => {
      const p = { read: true }
      if (about && c.stage === 'chips' && c.thread.length === 1) {
        if (active === 'question') p.thread = [{ from: 'k', text: `Ask away! What do you want to know about ${about}?` }]
        p.form = { ...c.form, body: `About ${about}: ` }
      }
      return p
    })
    if (window.matchMedia('(min-width: 768px)').matches) inputRef.current?.focus()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, about])

  const convo = active ? convos[active] : null
  const topic = active ? TOPICS[active] : null
  const isTyping = active && typing[active]

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [convo?.thread.length, convo?.stage, isTyping])

  const kimSays = (k, text, extra) => {
    setTyping((t) => ({ ...t, [k]: true }))
    timers.current.push(setTimeout(() => {
      setTyping((t) => ({ ...t, [k]: false }))
      patch(k, (c) => ({ thread: [...c.thread, { from: 'k', text }], read: activeRef.current === k, ...extra }))
    }, 800))
  }

  const answer = (text) => {
    if (!text.trim() || !active) return
    const k = active
    const wasChips = convo.stage === 'chips'
    patch(k, (c) => ({
      thread: [...c.thread, { from: 'y', text }],
      ...(wasChips && {
        picked: text,
        stage: 'waiting',
        form: k === 'question' ? { ...c.form, body: c.form.body + text } : c.form,
      }),
    }))
    if (wasChips) kimSays(k, TOPICS[k].followUp, { stage: 'form' })
  }

  const sendDraft = (e) => {
    e.preventDefault()
    if (convo?.stage !== 'chips') return
    answer(draft)
    setDraft('')
  }

  const setField = (f) => (e) => patch(active, (c) => ({ form: { ...c.form, [f]: e.target.value } }))

  const submit = async (e) => {
    e.preventDefault()
    const k = active
    const { form, picked, thread } = convo
    setErr('')
    if (!form.name.trim() || !/^\S+@\S+\.\S+$/.test(form.email)) {
      setErr('Please add your name and a valid email.')
      return
    }
    const payload = {
      topic: `${topic.title}${picked ? ` · ${picked}` : ''}`.slice(0, 60),
      name: form.name.trim(),
      email: form.email.trim(),
      budget: topic.budget ? form.budget : null,
      timeline: topic.budget ? form.timeline : null,
      body: form.body.trim(),
      transcript: thread,
    }
    setSending(true)
    if (supabase) {
      const { error } = await supabase.from('messages').insert(payload)
      setSending(false)
      if (error) {
        setErr("Couldn't send right now. Please email me directly instead.")
        return
      }
    } else {
      // No backend connected: open the visitor's email app with everything filled in
      setSending(false)
      const lines = [
        `Topic: ${payload.topic}`,
        payload.budget && `Budget: ${payload.budget}`,
        payload.timeline && `Timeline: ${payload.timeline}`,
        '',
        payload.body,
        '',
        `${payload.name} (${payload.email})`,
      ].filter((l) => l !== null && l !== undefined && l !== false)
      window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(payload.topic)}&body=${encodeURIComponent(lines.join('\n'))}`
    }
    patch(k, () => ({ stage: 'sent' }))
    kimSays(k, `Got it, ${form.name.split(' ')[0]}! I'll reply to ${form.email} within a day.`)
  }

  const restart = () => patch(active, () => ({ ...newConvo(active), read: true }))
  const open = (k) => setParams({ topic: k })
  const close = () => setParams({})
  const unread = Object.values(convos).filter((c) => !c.read).length

  return (
    <div className={`stage-page msg-page${active ? ' has-chat' : ''}`}>
      <div className="list">
        <div className="hd">
          <h2>{profile.handle}</h2>
          <button className="hd-btn" onClick={() => open('project')} aria-label="New message"><I.compose className="hd-ic" /></button>
        </div>
        <div className="req">Messages {unread > 0 && <span>{unread} new</span>}</div>
        <div className="rows">
          {Object.entries(TOPICS).map(([k, t]) => {
            const c = convos[k]
            return (
              <button key={k} className={`th${k === active ? ' on' : ''}${c.read ? '' : ' unread'}`} onClick={() => open(k)}>
                <div className="i" style={{ background: t.bg, color: t.color }}><t.icon /></div>
                <div className="tx">
                  <b>{t.title}</b>
                  <p>{typing[k] ? <em>typing…</em> : preview(c)}</p>
                </div>
                {!c.read && <span className="u" aria-label="Unread" />}
              </button>
            )
          })}
        </div>
        <div className="foot2">Messages go straight to my inbox.<br /><b>Usually replies within a day.</b></div>
      </div>

      {!convo ? (
        <div className="chat-empty">
          <div className="ce-ic"><I.messages strokeWidth={1.4} /></div>
          <h3>Your messages</h3>
          <p>Pick a conversation to talk about a project, ask a question or reach out about a role.</p>
          <button className="btn pri" onClick={() => open('project')}>Send message</button>
        </div>
      ) : (
        <div className="chat" key={active}>
          <div className="ch">
            <button className="ch-back" onClick={close} aria-label="Back to messages"><I.prev /></button>
            <Avatar size={44} />
            <div className="who"><b>{profile.name}</b><p><span className="now-dot" />Active now · {topic.title}</p></div>
            <div className="ics"><a href={`mailto:${profile.email}`} aria-label="Email"><I.mail /></a></div>
          </div>

          <div className="msgs" aria-live="polite">
            <div className="intro">
              <Avatar size={84} />
              <b>{profile.name}</b>
              <span>{profile.handle} · {topic.title}</span>
            </div>
            <div className="day">TODAY</div>
            {convo.thread.map((m, i) => {
              const next = convo.thread[i + 1]
              const tail = !next || next.from !== m.from
              return (
                <div key={i} className={`mrow ${m.from}${tail ? ' tail' : ''}`}>
                  {m.from === 'k' && (tail ? <Avatar size={28} /> : <span className="av-sp" />)}
                  <div className={`m ${m.from}`}>{m.text}</div>
                </div>
              )
            })}

            {convo.stage === 'chips' && topic.chips?.length > 0 && !isTyping && (
              <div className="quick">
                {topic.chips.map((c) => (
                  <button key={c} className="q" onClick={() => answer(c)}>{c}</button>
                ))}
              </div>
            )}

            {convo.stage === 'email' && (
              <div className="quick">
                <a className="q sel" href={`mailto:${profile.email}`}>Open email app</a>
                <button className="q" onClick={() => { navigator.clipboard?.writeText(profile.email); setCopied(true); setTimeout(() => setCopied(false), 1500) }}>
                  {copied ? 'Copied' : 'Copy address'}
                </button>
              </div>
            )}

            {(convo.stage === 'form' || convo.stage === 'sent') && (
              <form className="form" onSubmit={submit}>
                <fieldset disabled={convo.stage === 'sent' || sending}>
                  <div className="r">
                    <label className="f"><small>YOUR NAME</small><input value={convo.form.name} onChange={setField('name')} placeholder="Your name" autoComplete="name" required /></label>
                    <label className="f"><small>EMAIL</small><input type="email" value={convo.form.email} onChange={setField('email')} placeholder="you@email.com" autoComplete="email" required /></label>
                  </div>
                  {topic.budget && (
                    <div className="r">
                      <label className="f"><small>BUDGET RANGE</small>
                        <select value={convo.form.budget} onChange={setField('budget')}>{profile.budgets.map((b) => <option key={b}>{b}</option>)}</select>
                      </label>
                      <label className="f"><small>TIMELINE</small>
                        <select value={convo.form.timeline} onChange={setField('timeline')}>{profile.timelines.map((b) => <option key={b}>{b}</option>)}</select>
                      </label>
                    </div>
                  )}
                  <div className="r">
                    <label className="f"><small>{active === 'question' ? 'YOUR QUESTION' : 'ANYTHING ELSE?'}</small>
                      <textarea rows={3} value={convo.form.body} onChange={setField('body')} placeholder={topic.budget ? 'Links, references, must-have features…' : 'A few details…'} />
                    </label>
                  </div>
                  {topic.budget && <div className="note">Projects start with a <b>50% deposit</b>, the rest on launch.</div>}
                  {err && <div className="err">{err}</div>}
                  {convo.stage === 'form' && <button className="btn pri send-btn" type="submit">{sending ? 'Sending…' : <>Send <I.send /></>}</button>}
                </fieldset>
              </form>
            )}

            {convo.stage === 'sent' && !isTyping && (
              <div className="quick"><button className="q" onClick={restart}>Start a new message</button></div>
            )}

            {isTyping && (
              <div className="mrow k tail"><Avatar size={28} /><div className="typing" aria-label="Kim is typing"><i /><i /><i /></div></div>
            )}
            <div ref={endRef} />
          </div>

          <form className="compose" onSubmit={sendDraft}>
            <I.smile aria-hidden className="cmp-ic" />
            <input
              ref={inputRef}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={convo.stage === 'sent' ? 'Message sent' : convo.stage === 'email' ? 'Use the buttons above to email me' : convo.stage === 'chips' ? 'Message…' : 'Fill in the card above to send'}
              disabled={convo.stage !== 'chips'}
              aria-label="Message"
            />
            <button className="send" type="submit" disabled={convo.stage !== 'chips' || !draft.trim()}>Send</button>
          </form>
        </div>
      )}
    </div>
  )
}
