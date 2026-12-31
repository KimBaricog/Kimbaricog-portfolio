import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { profile } from '../data/profile'
import Avatar from './Avatar'
import { I } from './icons'
import ThemeToggle from './ThemeToggle'

export const NAV = [
  { to: '/', icon: I.projects, label: 'Projects', match: (p) => p === '/' || p.startsWith('/project') },
  { to: '/case-studies', icon: I.cases, label: 'Case studies', match: (p) => p.startsWith('/case-studies') },
  { to: '/skills', icon: I.skills, label: 'Skills', match: (p) => p.startsWith('/skills') },
  { to: '/about', icon: I.about, label: 'About', match: (p) => p.startsWith('/about') },
  { to: '/messages', icon: I.messages, label: 'Messages', match: (p) => p.startsWith('/messages') },
  { to: '/resume', icon: I.resume, label: 'Résumé', match: (p) => p.startsWith('/resume') },
]

export const Logo = () => (
  <span className="logo-text">
    kim<b>.</b>dev
  </span>
)

export default function Layout({ children }) {
  const { pathname } = useLocation()
  const [menu, setMenu] = useState(false)
  useEffect(() => setMenu(false), [pathname])

  return (
    <>
      <a href="#content" className="skip">Skip to content</a>
      <aside className="rail" aria-label="Main navigation">
        <Link to="/" className="logo"><Logo /></Link>
        <nav className="rail-nav">
          {NAV.map((n) => {
            const on = n.match(pathname)
            return (
              <NavLink key={n.to} to={n.to} className={() => `nav${on ? ' on' : ''}`} aria-current={on ? 'page' : undefined}>
                <n.icon className="ic" aria-hidden strokeWidth={on ? 2.4 : 1.9} />
                {n.label}
              </NavLink>
            )
          })}
        </nav>
        <ThemeToggle label className="nav" />
        <div className="foot">
          <span className="dot" />Open for freelance
          <br />
          {profile.location} · {profile.timezone}
        </div>
      </aside>

      <header className="topbar">
        <Link to="/" className="logo-sm"><Logo /></Link>
        <div className="top-acts">
          <ThemeToggle className="top-theme" />
          <button className="menu-btn" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu((m) => !m)}>
            {menu ? <I.close /> : <I.menu />}
          </button>
        </div>
        {menu && (
          <nav className="menu-drop">
            {NAV.map((n) => (
              <Link key={n.to} to={n.to} className={n.match(pathname) ? 'on' : ''}>
                <n.icon aria-hidden /> {n.label}
              </Link>
            ))}
          </nav>
        )}
      </header>

      <main className="main" id="content">{children}</main>

      <nav className="bottomnav" aria-label="Quick navigation">
        {NAV.filter((n) => n.to !== '/resume' && n.to !== '/about').map((n) => {
          const on = n.match(pathname)
          return (
            <Link key={n.to} to={n.to} aria-label={n.label} className={on ? 'on' : ''}>
              <n.icon strokeWidth={on ? 2.4 : 1.9} />
            </Link>
          )
        })}
        <Link to="/about" aria-label="About" className={`me${pathname.startsWith('/about') ? ' on' : ''}`}>
          <Avatar size={28} ring={false} />
        </Link>
      </nav>
    </>
  )
}
