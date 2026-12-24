import { IMPLEMENTED_WEEK, MAX_PRACTICE_SECONDS, SKILLS, UPGRADE_DIALOGUE, practiceAt, type UpgradeLine } from './catalog.ts'

import { LEVEL_UP_SECONDS } from './presentation.ts'
export { LEVEL_UP_SECONDS } from './presentation.ts'
export interface UpgradePresentation { week: number; phase: 'dialogue' | 'reveal'; line: number; age: number }
export interface ProgressionState {
  level: number
  practiceSeconds: number
  pending: number[]
  presentation: UpgradePresentation | null
}
export function createProgression(completedWeek = 0): ProgressionState {
  const level = Math.min(IMPLEMENTED_WEEK, Math.max(0, Math.floor(completedWeek)))
  return { level, practiceSeconds: practiceAt(level), pending: [], presentation: null }
}

// Looking around between strokes counts as part of practice. An unattended boat merely drifts.
const PRACTICE_GRACE_SECONDS = 12

export function advancePractice(state: ProgressionState, dt: number, timeSinceInput: number) {
  if (state.level >= IMPLEMENTED_WEEK) return
  const active = Math.max(0, Math.min(dt, PRACTICE_GRACE_SECONDS - timeSinceInput + dt))
  state.practiceSeconds = Math.min(MAX_PRACTICE_SECONDS, state.practiceSeconds + active)
  while (state.level < IMPLEMENTED_WEEK && state.practiceSeconds + 1e-7 >= practiceAt(state.level + 1)) {
    state.pending.push(++state.level)
    state.practiceSeconds = Math.max(state.practiceSeconds, practiceAt(state.level))
  }
}

export function upgradeDialogue(state: ProgressionState, lines = UPGRADE_DIALOGUE): UpgradeLine | undefined {
  const current = state.presentation
  return current?.phase === 'dialogue' ? lines[current.week]?.[current.line] : undefined
}

/** Foreground time only. Existing speech and birthdays finish before this non-modal presentation. */
export function tickProgression(state: ProgressionState, dt: number, blocked: boolean, lines = UPGRADE_DIALOGUE) {
  if (!Number.isFinite(dt) || dt <= 0 || blocked) return
  const current = state.presentation
  if (current) {
    current.age += Math.min(dt, .1)
    const dialogue = upgradeDialogue(state, lines)
    const duration = current.phase === 'dialogue' ? Math.max(3.2, Array.from(dialogue?.text ?? '').length * .15 + 1.2) : LEVEL_UP_SECONDS
    if (current.age >= duration) {
      current.age = 0
      if (current.phase === 'dialogue') {
        current.line++
        if (current.line >= (lines[current.week]?.length ?? 0)) current.phase = 'reveal'
      } else state.presentation = null
    }
    return
  }
  const week = state.pending.shift()
  if (week && SKILLS[week - 1]?.ability) {
    state.presentation = { week, phase: lines[week]?.length ? 'dialogue' : 'reveal', line: 0, age: 0 }
  }
}
