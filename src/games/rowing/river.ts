import { SPACE_MILESTONES, practiceAt } from './progression/catalog.ts'
export const INITIAL_HALF_WIDTH = 169

/** Meet each manoeuvre's space requirement by its upgrade, without widening jumps. */
export function riverScale(practiceSeconds: number) {
  if (!Number.isFinite(practiceSeconds) || practiceSeconds <= 0) return 1
  for (let i = 1; i < SPACE_MILESTONES.length; i++) {
    const a = SPACE_MILESTONES[i - 1], b = SPACE_MILESTONES[i]
    const start = practiceAt(a.week), end = practiceAt(b.week)
    if (practiceSeconds <= end) {
      const t = Math.max(0, Math.min(1, (practiceSeconds - start) / (end - start)))
      const smooth = t * t * (3 - 2 * t)
      return a.scale + (b.scale - a.scale) * smooth
    }
  }
  return SPACE_MILESTONES[SPACE_MILESTONES.length - 1].scale
}

export function riverHalfWidth(practiceSeconds: number) { return INITIAL_HALF_WIDTH * riverScale(practiceSeconds) }
export function riverCenter(y: number) { return 195 + Math.sin(y / 420) * 22 + Math.sin(y / 190) * 12 }

/** Populate a boat-sized neighbourhood, rather than spreading a fixed fleet across the whole river. */
export function trafficCenter(y: number, practiceSeconds: number, cameraX: number) {
  const extra = riverHalfWidth(practiceSeconds) - INITIAL_HALF_WIDTH
  return riverCenter(y) + Math.max(-extra, Math.min(extra, cameraX))
}
