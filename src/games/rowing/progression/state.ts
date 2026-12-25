import { BRAKE_LINES, IMPLEMENTED_WEEK, MAX_PRACTICE_SECONDS, skillAt, UPGRADE_DIALOGUE, practiceAt, type UpgradeLine } from './catalog.ts'

import { STARS_SECONDS, LEVEL_UP_SECONDS } from './presentation.ts'
export { LEVEL_UP_SECONDS } from './presentation.ts'
export interface UpgradePresentation { week: number; phase: 'brake' | 'stars' | 'dialogue' | 'reveal'; line: number; age: number }
export interface ProgressionState {
  level: number
  practiceSeconds: number
  pending: number[]
  brakeStory?: 'queued' | 'played'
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
    state.level++
    if (skillAt(state.level)) state.pending.push(state.level)
    state.practiceSeconds = Math.max(state.practiceSeconds, practiceAt(state.level))
  }
}

export function upgradeDialogue(state: ProgressionState, lines = UPGRADE_DIALOGUE): UpgradeLine | undefined {
  const current = state.presentation
  if (current?.phase === 'brake') return BRAKE_LINES[current.line]
  return current?.phase === 'dialogue' ? lines[current.week]?.[current.line] : undefined
}

/** Foreground time only. Existing speech and birthdays finish before this non-modal presentation. */
export function tickProgression(state: ProgressionState, dt: number, blocked: boolean, lines = UPGRADE_DIALOGUE) {
  if (!Number.isFinite(dt) || dt <= 0 || blocked) return
  const current = state.presentation
  if (current) {
    current.age += Math.min(dt, .1)
    if (current.phase === 'stars') {
      if (current.age >= STARS_SECONDS) {
        current.phase = 'dialogue'
        current.age = 0
      }
      return
    }
    const dialogue = upgradeDialogue(state, lines)
    const duration = dialogue ? Math.max(3.2, Array.from(dialogue?.text ?? '').length * .15 + 1.2) : LEVEL_UP_SECONDS
    if (current.age >= duration) {
      current.age = 0
      if (current.phase === 'brake') {
        if (++current.line >= BRAKE_LINES.length) state.presentation = null
      } else if (current.phase === 'dialogue') {
        current.line++
        if (current.line >= (lines[current.week]?.length ?? 0)) current.phase = 'reveal'
      } else state.presentation = null
    }
    return
  }
  if (state.brakeStory === 'queued' && !state.pending.includes(7)) {
    state.brakeStory = 'played'
    state.presentation = { week: 7, phase: 'brake', line: 0, age: 0 }
    return
  }
  const week = state.pending.shift()
  if (week && skillAt(week)?.ability) {
    state.presentation = { week, phase: week === 20 ? 'stars' : lines[week]?.length ? 'dialogue' : 'reveal', line: 0, age: 0 }
  }
}
