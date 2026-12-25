import { STARS_SECONDS } from './presentation'

type Size = { width: number; height: number }
const clamp = (n: number) => Math.max(0, Math.min(1, n))
function smooth(n: number) {
  const x = clamp(n)
  return x * x * (3 - 2 * x)
}

function glyph(key: string, symbol: string, x: number, y: number, size: number, opacity = 1, glow = 0) {
  return <span key={key} style={{ fontSize: size, opacity, transform: `translate3d(${x}px, ${y}px, 0) translate(-50%,-50%)`,
    textShadow: glow ? `0 0 ${glow}px #ffe6ab` : undefined }}>{symbol}</span>
}

/** All cues share the saved presentation clock. Nothing advances behind a menu. */
export function StarMeeting({ age, size, reduced }: { age: number; size: Size; reduced: boolean }) {
  const { width, height } = size
  const unit = Math.min(width * .134, height * .073, 64)
  const t = age
  const contact = smooth((t - 3.1) / .38)
  const orbit = smooth((t - 4.45) / 4.75)
  const lift = smooth((t - 6.15) / (STARS_SECONDS - 6.15))
  const fade = 1 - smooth((t - 8.55) / .8)
  const x = width * .5 + (reduced ? 0 : width * .21 * lift)
  const y = height * .316 - (reduced ? 0 : (height * .316 + unit * 2.6) * lift)
  const approach = smooth(t / 3.15)
  const angle = reduced ? 0 : orbit * Math.PI * 4
  const radius = unit * (.46 + .5 * contact + (reduced ? 0 : .49 * Math.sin(orbit * Math.PI)))
  const dx = (reduced ? 1 : approach) * Math.cos(angle) * radius
  const dy = Math.sin(angle) * radius * .87
  const gap = reduced ? 0 : 1 - approach
  const visible = reduced ? smooth(t / 1.2) : 1
  const sparkle = (i: number) => reduced ? 1 : .82 + .18 * Math.sin(i * 2.3 + t * 4)
  return <div className="rowing-star-meeting" aria-hidden="true" style={{ opacity: fade }}>
    {Array.from({ length: 18 }, (_, i) => {
      const outer = i >= 7
      const appear = smooth((t - (outer ? 3.15 : .65) - (i % 7) * .19) / .85)
      if (!appear) return null
      const a = i * 2.4 + (reduced ? 0 : t * (outer ? -.36 : .55))
      const d = unit * ((outer ? 2.68 : 1.69) + (i % 3) * .26 + contact * .25)
      const symbol = outer && i % 3 === 0 ? (i % 2 ? '🎶' : '🎵') : i === 1 || i === 5 ? '🌌' : '✨'
      const bright = sparkle(i)
      const scale = symbol === '🌌' ? .59 : .33 + (i % 3) * .07
      return glyph('sky'+i, symbol, x + Math.cos(a)*d, y + Math.sin(a)*d*.62,
        unit * scale * bright, appear * (.45 + contact * .55) * bright, contact * 10)
    })}
    {glyph('snow', '❄️', x - dx, y - dy - gap * (height * .316 + unit), unit, visible, contact * 11)}
    {glyph('peach', '🍑', x + dx, y + dy + gap * (height * .684 + unit), unit, visible, contact * 11)}
    {contact > 0 && glyph('heart', '💕', x, y, unit * .7 * (reduced ? 1 : contact), contact, 9)}
  </div>
}
