import type { CSSProperties } from 'react'
import type { Point } from './bubble-layout'
import { IMPACT, shotLine, type CoupleShot } from './couple-shot'

export function ShotEffect({ shot, source, target, size, reduced }: {
  shot: CoupleShot; source: Point; target: Point; size: { width: number; height: number }; reduced: boolean
}) {
  if (shot.age < IMPACT) {
    const launch = IMPACT - .6
    if (shot.age < launch) return null
    const t = reduced ? .85 : (shot.age - launch) / (IMPACT - launch)
    const dx = target.x - source.x, dy = target.y - source.y
    return <i className="rowing-shot" data-who={shot.who} aria-hidden="true" style={{
      left: source.x + dx * t, top: source.y + dy * t,
      transform: `translate(-50%,-50%) rotate(${Math.atan2(dy, dx)}rad)`,
    }}/>
  }
  const line = shotLine(shot)
  if (line.who !== 'couple') return null
  const below = target.y < 190
  const width = shot.binary ? Math.min(264, size.width - 42) : line.text === '啊！' ? 62 : 187
  const left = Math.max(10, Math.min(size.width - width - 32, target.x - width / 2))
  const top = below ? target.y + 42 : Math.min(size.height - 78, target.y - 42)
  return <div className="rowing-dialogue rowing-response rowing-shot-response" role="status"
    data-chat="shot" data-speaker="couple" data-below={below}
    style={{ left, top, width, '--row-tail-x': Math.max(14, Math.min(width - 14, target.x - left)) + 'px' } as CSSProperties}>
    <p>{line.text}</p>
  </div>
}
