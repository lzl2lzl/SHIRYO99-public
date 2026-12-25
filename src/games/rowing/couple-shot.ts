import type { CoupleBoat } from './couples.ts'
import type { Rower, RowingState } from './model.ts'
import { UPGRADE_DIALOGUE } from './progression/catalog.ts'

export interface CoupleShot { boatId: number; who: Rower; age: number; dx: number; dy: number }
export const IMPACT = 1.4
export const SHOT_SECONDS = 4.6

export function launchShot(state: RowingState, boat: CoupleBoat, who: Rower) {
  const dx = boat.x - state.x, dy = boat.y - state.y
  const length = Math.hypot(dx, dy)
  state.shot = { boatId: boat.id, who, age: 0, dx: length ? dx / length : 0, dy: length ? dy / length : -1 }
  state.lastShotBy = who
  state.coupleChat = null
  state.coupleChatNextAt = state.elapsed + SHOT_SECONDS + 1
}

export function shotLine(shot: CoupleShot) {
  if (shot.age < IMPACT) return UPGRADE_DIALOGUE[shot.who === 'ryo' ? 21 : 22]![0]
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
