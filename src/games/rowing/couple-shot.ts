import type { CoupleBoat } from './couples.ts'
import type { Rower, RowingState } from './model.ts'
import { UPGRADE_DIALOGUE } from './progression/catalog.ts'

export interface CoupleShot { boatId: number; who: Rower; age: number; dx: number; dy: number; binary?: boolean }
export const IMPACT = 1.4
export const SHOT_SECONDS = 4.6
const echo = 'I wanna spend my days with you'
export const BINARY_LINES = [
  { at: IMPACT, who: 'couple', text: echo },
  { at: 4.1, who: 'shiro', text: echo },
  { at: 6.5, who: 'ryo', text: echo },
  { at: 9.1, who: 'ryo', text: '咦，为什么要说这么恶心的话？' },
  { at: 12.4, who: 'shiro', text: '不知道，不自觉就说出口了？' },
] as const
export const BINARY_SECONDS = 15.8
export const shotDuration = (shot: CoupleShot) => shot.binary ? BINARY_SECONDS : SHOT_SECONDS

export function launchShot(state: RowingState, boat: CoupleBoat, who: Rower, binary = false) {
  const dx = boat.x - state.x, dy = boat.y - state.y
  const length = Math.hypot(dx, dy)
  state.shot = { boatId: boat.id, who, age: 0, dx: length ? dx / length : 0, dy: length ? dy / length : -1 }
  if (binary) state.shot.binary = true
  state.lastShotBy = who
  state.coupleChat = null
  state.coupleChatNextAt = state.elapsed + shotDuration(state.shot) + 1
}

export function shotLine(shot: CoupleShot) {
  if (shot.age < IMPACT) return UPGRADE_DIALOGUE[shot.who === 'ryo' ? 21 : 22]![0]
  if (shot.binary) {
    for (let i = BINARY_LINES.length - 1; i >= 0; i--) {
      if (shot.age >= BINARY_LINES[i].at) return BINARY_LINES[i]
    }
  }
  return { who: 'couple', text: shot.age < 2.5 ? '啊！' : '宝贝你没事吧……？！' } as const
}

// Recoil is a short offset from the boat's normal path. It cannot cause a second collision.
export function recoil(shot: CoupleShot, reduced: boolean) {
  const t = (shot.age - IMPACT) / .72
  if (t < 0 || t >= 1) return { x: 0, y: 0 }
  const kick = (reduced ? 5 : 29) * Math.min(1, t * 5) * (1 - t) ** 1.4
  const wobble = reduced ? 0 : Math.sin(t * 6 * Math.PI) * (1 - t) * 6
  return { x: shot.dx * kick - shot.dy * wobble, y: shot.dy * kick + shot.dx * wobble }
}
