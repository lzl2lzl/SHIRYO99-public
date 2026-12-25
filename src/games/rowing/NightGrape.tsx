import type { CSSProperties } from 'react'
import type { Rower } from './model'
import { grapeFrame } from './night-grape'

const berries = [
  [41, 34, '#8c64bc'], [31, 51, '#7449a8'], [52, 51, '#7645a0'],
  [42, 78, '#a77ae0'], [31, 64, '#bc8ee5'], [53, 64, '#9362c6'],
  [21, 39, '#be92ed'], [62, 39, '#905dc8'], [41, 39, '#a171d5'],
  [23, 54, '#ac7de2'], [59, 54, '#ad7edc'], [41, 55, '#c299f0'],
] as const

function Bunch() {
  return <svg viewBox="0 0 84 94" width="100%" height="100%" aria-hidden="true">
    <path d="M42 32Q38 13 26 7" fill="none" stroke="#bd9967" strokeWidth="6" strokeLinecap="round"/>
    <path d="M38 22Q44 2 73 6Q64 30 38 22Z" fill="#9acd89" stroke="#374852" strokeWidth="2.5"/>
    <path d="M40 22L59 13" fill="none" stroke="#598460" strokeWidth="2.5" strokeLinecap="round"/>
    {berries.map(([x, y, color]) => <g key={x + '-' + y}>
      <circle cx={x} cy={y} r="11.5" fill={color} stroke="#44355f" strokeWidth="2.5"/>
      <ellipse cx={x-4} cy={y-4} rx="3.3" ry="2.6" fill="#f9e4ff" opacity=".8"/>
    </g>)}
  </svg>
}

const names = { grape: '葡萄', ryo: '月云了', shiro: '宇都木士郎' }
type Seat = { who: Rower; x: number; y: number }

export function NightGrape({ time, size, seats, reduced }: {
  time: number; size: { width: number; height: number }; seats: Seat[]; reduced: boolean
}) {
  const frame = grapeFrame(time)
  if (!frame) return null
  const { line, offset } = frame
  const { width, height } = size
  const fruit = Math.min(90, height * .105)
  const center = width / 2, y = height * .4
  const x = center + offset * (center + fruit / 2)
  const below = line?.who !== 'grape'
  const anchor = seats.find(seat => seat.who === line?.who)?.x ?? center
  const bubble = Math.min(width - 32, 300, Math.max(100, (line?.text.length ?? 0) * 16 + 32))
  const left = Math.max(16, Math.min(width - bubble - 16, anchor - bubble / 2))
  const bubbleHeight = 38 + 23 * Math.ceil((line?.text.length ?? 0) * 16 / (bubble - 28))
  const top = below
    ? Math.min(height - 72 - bubbleHeight, Math.max(...seats.map(s => s.y)) + 56)
    : y - fruit / 2 - 14
  return <>
    {offset < 1 && (!reduced || offset === 0) && <div className="rowing-grape" aria-hidden="true"
      style={{ width: fruit, height: fruit, top: y, left: x }}><Bunch/></div>}
    {line && <div className="rowing-dialogue rowing-response rowing-grape-response" role="status"
      data-chat="grape" data-speaker={line.who} data-below={below}
      style={{ top, left, width: bubble, '--row-tail-x': Math.max(16, Math.min(bubble - 16, anchor - left)) + 'px' } as CSSProperties}>
      <span>{names[line.who]}</span><p>{line.text}</p>
    </div>}
  </>
}
