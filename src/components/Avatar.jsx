import { profile } from '../data/profile'

// Ring avatar used everywhere. `size` is the outer diameter in px.
export default function Avatar({ size = 150, ring = true, className = '', style }) {
  const pad = Math.max(2, Math.round(size * 0.024))
  const inner = (
    <div className="av" style={{ fontSize: Math.round(size * 0.3) }}>
      {profile.avatar ? <img src={profile.avatar} alt={profile.name} /> : profile.initials}
    </div>
  )
  if (!ring) return <div className={`avatar ${className}`} style={{ width: size, height: size, ...style }}>{inner}</div>
  return (
    <div className={`ring ${className}`} style={{ width: size, height: size, padding: pad, ...style }} aria-hidden={!profile.avatar}>
      <div style={{ padding: pad }}>{inner}</div>
    </div>
  )
}
