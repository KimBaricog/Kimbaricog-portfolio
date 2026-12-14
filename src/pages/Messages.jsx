import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Avatar from '../components/Avatar'
import { profile } from '../data/profile'
import { supabase } from '../lib/supabase'
import { I } from '../components/icons'

const TOPICS = {
  project: {
    icon: I.skills, color: 'var(--accent)', bg: 'rgba(184,255,92,.15)',
    title: 'Start a project', sub: 'Websites, web apps, redesigns',
    greet: 'Hey! Thanks for stopping by. What are you looking to build?',
    chips: ['New website', 'Web app', 'Redesign', 'Something else'],
    followUp: "Nice, that's right in my lane. A few quick details so I can send you a proper quote:",
    budget: true,
  },
  question: {
    icon: I.question, color: 'var(--accent2)', bg: 'rgba(79,209,255,.13)',
    title: 'Quick question', sub: 'Ask anything about my work',
    greet: 'Sure! Type your question below.',
    chips: [],
    followUp: 'Good question! Leave your name and email so I can reply properly:',
  },
  collab: {
    icon: I.handshake, color: 'var(--pink)', bg: 'rgba(255,106,213,.13)',
    title: 'Collab or hiring', sub: 'Teams, internships, roles',
    greet: 'Hi! What kind of opportunity is it?',
    chips: ['Team project', 'Internship', 'Job role', 'Something else'],
    followUp: "Sounds great. Tell me a bit more and I'll get back to you:",
  },
  email: {
    icon: I.mail, color: 'var(--text)', bg: '#1c1e25',
    title: 'Email me directly', sub: profile.email,
  },
}

const emptyForm = { name: '', email: '', budget: profile.budgets[1], timeline: profile.timelines[1], body: '' }

export default function Messages() {
  const [params, setParams] = useSearchParams()
  const topicKey = TOPICS[params.get('topic')] ? params.get('topic') : 'project'
  const about = params.get('about')
  const topic = TOPICS[topicKey]

  const [thread, setThread] = useState([])
  const [stage, setStage] = useState('chips') // chips → form → sent
  const [picked, setPicked] = useState(null)
  const [typing, setTyping] = useState(false)
  const [draft, setDraft] = useState('')
  const [form, setForm] = useState(emptyForm)
  const [sending, setSending] = useState(false)
  const [err, setErr] = useState('')
  const endRef = useRef(null)
  const timers = useRef([])

  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms))
  const kimSays = (text, then) => {
    setTyping(true)
    later(() => {
      setTyping(false)
      setThread((t) => [...t, { from: 'k', text }])
      then?.()
    }, 700)
  }

  // Restart the scripted chat when the topic changes
  useEffect(() => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    setThread([])
    setStage('chips')
    setPicked(null)
    setForm({ ...emptyForm, body: about ? `About ${about}: ` : '' })
    setErr('')
    if (topicKey === 'email') {
      setThread([{ from: 'k', text: `You can email me any time at ${profile.email} — I usually reply within a day.` }])
      setStage('email')
    } else {
      kimSays(about && topicKey === 'question' ? `Ask away — what do you want to know about ${about}?` : topic.greet)
    }
    return () => timers.current.forEach(clearTimeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topicKey, about])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [thread, typing, stage])

  const answer = (text) => {
    if (!text.trim()) return
    setThread((t) => [...t, { from: 'y', text }])
    if (stage === 'chips') {
      setPicked(text)
      if (topicKey === 'question') setForm((f) => ({ ...f, body: (f.body ? f.body : '') + text }))
      kimSays(topic.followUp, () => setStage('form'))
    }
  }

  const sendDraft = (e) => {
    e.preventDefault()
    if (stage === 'sent' || stage === 'email') return
    answer(draft)
    setDraft('')
  }

  const submit = async (e) => {
    e.preventDefault()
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
        setErr("Couldn't send right now — please email me directly instead.")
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
        `— ${payload.name} (${payload.email})`,
      ].filter((l) => l !== null && l !== undefined && l !== false)
      window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(payload.topic)}&body=${encodeURIComponent(lines.join('\n'))}`
    }
    setStage('sent')
    kimSays(`Got it, ${form.name.split(' ')[0]}! I'll reply to ${form.email} within a day.`)
  }

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  const pickTopic = (k) => setParams(k === 'project' ? {} : { topic: k })

  return (
    <div className="stage-page msg-page">
      <div className="list">
        <div className="hd"><h2>{profile.handle}</h2><I.compose aria-hidden className="hd-ic" /></div>
        <div className="req">Start a conversation <span>Pick one</span></div>
        {Object.entries(TOPICS).map(([k, t]) => (
          <button key={k} className={`th${k === topicKey ? ' on' : ''}`} onClick={() => pickTopic(k)}>
            <div className="i" style={{ background: t.bg, color: t.color }}><t.icon /></div>
            <div><b>{t.title}</b><p>{t.sub}</p></div>
            {k === topicKey && <span className="u" />}
          </button>
        ))}
        <div className="foot2">Messages go straight to my inbox.<br /><b>Usually replies within a day.</b></div>
      </div>

      <div className="chat">
        <div className="ch">
          <Avatar size={46} />
          <div><b>{profile.name}</b><p><span className="now-dot" />Active · {topic.title}</p></div>
          <div className="ics"><a href={`mailto:${profile.email}`} aria-label="Email"><I.mail /></a></div>
        </div>

        <div className="msgs" aria-live="polite">
          <div className="day">TODAY</div>
          {thread.map((m, i) => (
            <div key={i} className={`m ${m.from}`}>{m.text}</div>
          ))}

          {stage === 'chips' && topic.chips?.length > 0 && thread.length > 0 && !typing && (
            <div className="quick">
              {topic.chips.map((c) => (
                <button key={c} className="q" onClick={() => answer(c)}>{c}</button>
              ))}
            </div>
          )}

          {stage === 'email' && (
            <div className="quick">
              <a className="q sel" href={`mailto:${profile.email}`}>Open email app</a>
              <button className="q" onClick={() => navigator.clipboard?.writeText(profile.email)}>Copy address</button>
            </div>
          )}

          {(stage === 'form' || stage === 'sent') && (
            <form className="form" onSubmit={submit}>
              <fieldset disabled={stage === 'sent' || sending}>
                <div className="r">
                  <label className="f"><small>YOUR NAME</small><input value={form.name} onChange={set('name')} placeholder="Your name" autoComplete="name" required /></label>
                  <label className="f"><small>EMAIL</small><input type="email" value={form.email} onChange={set('email')} placeholder="you@email.com" autoComplete="email" required /></label>
                </div>
                {topic.budget && (
                  <div className="r">
                    <label className="f"><small>BUDGET RANGE</small>
                      <select value={form.budget} onChange={set('budget')}>{profile.budgets.map((b) => <option key={b}>{b}</option>)}</select>
                    </label>
                    <label className="f"><small>TIMELINE</small>
                      <select value={form.timeline} onChange={set('timeline')}>{profile.timelines.map((b) => <option key={b}>{b}</option>)}</select>
                    </label>
                  </div>
                )}
                <div className="r">
                  <label className="f"><small>{topicKey === 'question' ? 'YOUR QUESTION' : 'ANYTHING ELSE?'}</small>
                    <textarea rows={3} value={form.body} onChange={set('body')} placeholder={topic.budget ? 'Links, references, must-have features…' : 'A few details…'} />
                  </label>
                </div>
                {topic.budget && <div className="note">Projects start with a <b>50% deposit</b>, the rest on launch.</div>}
                {err && <div className="err">{err}</div>}
                {stage === 'form' && <button className="btn pri send-btn" type="submit">{sending ? 'Sending…' : <>Send <I.send /></>}</button>}
              </fieldset>
            </form>
          )}

          {typing && <div className="typing" aria-label="Kim is typing"><i /><i /><i /></div>}
          <div ref={endRef} />
        </div>

        <form className="compose" onSubmit={sendDraft}>
          <I.smile aria-hidden className="cmp-ic" />
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={stage === 'sent' ? 'Message sent' : stage === 'form' ? 'Fill in the card above to send' : 'Message…'}
            disabled={stage !== 'chips'}
            aria-label="Message"
          />
          <button className="send" type="submit" disabled={stage !== 'chips' || !draft.trim()}>Send</button>
        </form>
      </div>
    </div>
  )
}
