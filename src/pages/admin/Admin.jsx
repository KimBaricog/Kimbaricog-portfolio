import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase, hasSupabase } from '../../lib/supabase'
import { Logo } from '../../components/Layout'
import { I } from '../../components/icons'
import ProjectsAdmin from './ProjectsAdmin'
import MessagesAdmin from './MessagesAdmin'

function Setup() {
  return (
    <div className="adm-center">
      <div className="adm-card">
        <h1>Connect Supabase first</h1>
        <p>The admin page saves projects to Supabase. The site is running on the starter data in <code>src/data/projects.js</code> until you connect it.</p>
        <ol>
          <li>Create a project at <a href="https://supabase.com" target="_blank" rel="noreferrer">supabase.com</a>.</li>
          <li>Open <b>SQL Editor</b>, paste <code>supabase/schema.sql</code> and run it.</li>
          <li>Under <b>Authentication → Users</b>, add a user with the email listed in the <code>admins</code> insert in that file.</li>
          <li>Copy <code>.env.example</code> to <code>.env.local</code> and fill in the URL and anon key from <b>Project Settings → API</b>.</li>
          <li>Restart <code>npm run dev</code>.</li>
        </ol>
        <Link className="btn" to="/"><I.prev /> Back to site</Link>
      </div>
    </div>
  )
}

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  const signIn = async (e) => {
    e.preventDefault()
    setBusy(true)
    setMsg('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    setBusy(false)
    if (error) setMsg(error.message)
  }
  const reset = async () => {
    if (!email) return setMsg('Type your email first.')
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/admin` })
    setMsg(error ? error.message : 'Check your inbox for a reset link.')
  }

  return (
    <div className="adm-center">
      <form className="adm-card login" onSubmit={signIn}>
        <div className="logo"><Logo /></div>
        <h1>Admin login</h1>
        <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required /></label>
        <label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required /></label>
        {msg && <div className="adm-msg">{msg}</div>}
        <button className="btn pri" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <button type="button" className="linkish" onClick={reset}>Forgot password?</button>
        <Link className="linkish" to="/"><I.prev /> Back to site</Link>
      </form>
    </div>
  )
}

function NewPassword({ onDone }) {
  const [pw, setPw] = useState('')
  const [msg, setMsg] = useState('')
  const save = async (e) => {
    e.preventDefault()
    const { error } = await supabase.auth.updateUser({ password: pw })
    if (error) setMsg(error.message)
    else onDone()
  }
  return (
    <div className="adm-center">
      <form className="adm-card login" onSubmit={save}>
        <h1>Set a new password</h1>
        <label>New password<input type="password" minLength={8} value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" required /></label>
        {msg && <div className="adm-msg">{msg}</div>}
        <button className="btn pri">Save password</button>
      </form>
    </div>
  )
}

export default function Admin() {
  const [session, setSession] = useState(undefined)
  const [isAdmin, setIsAdmin] = useState(null)
  const [recovery, setRecovery] = useState(false)
  const [tab, setTab] = useState('projects')

  useEffect(() => {
    document.title = 'Admin · kim.dev'
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s)
      if (event === 'PASSWORD_RECOVERY') setRecovery(true)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!session) return setIsAdmin(null)
    supabase.rpc('is_admin').then(({ data, error }) => setIsAdmin(!error && data === true))
  }, [session])

  if (!hasSupabase) return <Setup />
  if (recovery) return <NewPassword onDone={() => setRecovery(false)} />
  if (session === undefined) return <div className="adm-center"><p className="muted">Loading…</p></div>
  if (!session) return <Login />
  if (isAdmin === null) return <div className="adm-center"><p className="muted">Checking access…</p></div>
  if (!isAdmin)
    return (
      <div className="adm-center">
        <div className="adm-card">
          <h1>Not an admin</h1>
          <p>You're signed in as <b>{session.user.email}</b>, but that email isn't in the <code>admins</code> table. Add it in Supabase (see <code>supabase/schema.sql</code>) and reload.</p>
          <button className="btn" onClick={() => supabase.auth.signOut()}>Sign out</button>
        </div>
      </div>
    )

  return (
    <div className="admin">
      <header className="adm-top">
        <Link to="/" className="logo"><Logo /></Link>
        <span className="adm-tag">ADMIN</span>
        <nav>
          <button className={tab === 'projects' ? 'on' : ''} onClick={() => setTab('projects')}>Projects</button>
          <button className={tab === 'messages' ? 'on' : ''} onClick={() => setTab('messages')}>Messages</button>
        </nav>
        <div className="adm-user">
          <Link to="/" target="_blank">View site <I.external /></Link>
          <span className="muted">{session.user.email}</span>
          <button className="btn" onClick={() => supabase.auth.signOut()}>Sign out</button>
        </div>
      </header>
      <div className="adm-body">{tab === 'projects' ? <ProjectsAdmin /> : <MessagesAdmin />}</div>
    </div>
  )
}
