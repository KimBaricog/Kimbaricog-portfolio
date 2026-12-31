import { createContext, useCallback, useContext, useEffect, useState } from 'react'

// The theme follows the device (prefers-color-scheme) until the visitor picks one.
// Their pick is saved; picking the same theme as the device goes back to following the device.
const KEY = 'theme'
const COLORS = { dark: '#0b0c0f', light: '#f5f6f8' }
const mq = () => window.matchMedia('(prefers-color-scheme: light)')
const systemTheme = () => (mq().matches ? 'light' : 'dark')
const saved = () => {
  try { const t = localStorage.getItem(KEY); return t === 'light' || t === 'dark' ? t : null } catch { return null }
}
const save = (t) => {
  try { t ? localStorage.setItem(KEY, t) : localStorage.removeItem(KEY) } catch { /* private mode */ }
}

function apply(theme, animate) {
  const root = document.documentElement
  if (animate) {
    root.classList.add('theme-anim')
    clearTimeout(apply.t)
    apply.t = setTimeout(() => root.classList.remove('theme-anim'), 350)
  }
  root.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', COLORS[theme])
}

const ThemeContext = createContext({ theme: 'dark', toggle: () => {} })

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || saved() || systemTheme())

  useEffect(() => {
    const m = mq()
    const onChange = () => {
      if (saved()) return // the visitor chose a theme: keep it
      const t = systemTheme()
      apply(t, true)
      setTheme(t)
    }
    m.addEventListener('change', onChange)
    return () => m.removeEventListener('change', onChange)
  }, [])

  const toggle = useCallback(() => {
    setTheme((cur) => {
      const next = cur === 'dark' ? 'light' : 'dark'
      save(next === systemTheme() ? null : next)
      apply(next, true)
      return next
    })
  }, [])

  return <ThemeContext.Provider value={{ theme, toggle }}>{children}</ThemeContext.Provider>
}

export const useTheme = () => useContext(ThemeContext)
