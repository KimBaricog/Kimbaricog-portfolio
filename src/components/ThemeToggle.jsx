import { useTheme } from '../context/ThemeContext'
import { I } from './icons'

/** Sun/moon button. `label` shows text next to the icon (desktop side menu). */
export default function ThemeToggle({ label = false, className = '' }) {
  const { theme, toggle } = useTheme()
  const next = theme === 'dark' ? 'light' : 'dark'
  const Icon = theme === 'dark' ? I.sun : I.moon
  return (
    <button
      type="button"
      className={`theme-btn ${className}`}
      onClick={toggle}
      aria-label={`Switch to ${next} mode`}
      title={`Switch to ${next} mode`}
    >
      <Icon className="ic" aria-hidden strokeWidth={1.9} />
      {label && <span>{next === 'light' ? 'Light mode' : 'Dark mode'}</span>}
    </button>
  )
}
