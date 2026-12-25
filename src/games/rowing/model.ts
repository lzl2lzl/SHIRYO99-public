import { ACHIEVEMENT } from './ending.ts'
import { IMPACT, launchShot, shotDuration, type CoupleShot } from './couple-shot.ts'
import { GRAPE_DURATION, grapeFrame, grapeVisiting, grapeWindow } from './night-grape.ts'
import { createDailyDialogue, tickDailyDialogue, type DailyDialogue } from './daily-dialogue.ts'
import { calendarAt, CALENDAR_EPOCH } from './calendar.ts'
import { riverHalfWidth } from './river.ts'
import { createRyoMood, openingRyoAction, tickRyoMood, type RyoMood } from './ryo-mood.ts'
import { createCalendarDialogue, tickCalendarDialogue, type CalendarDialogue } from './calendar-dialogue.ts'
import { COUPLE_COUNT, CONTACT_DISTANCE, createCouple, createCoupleMotion, moveCouple, departCouple, hullContact, coupleVisible, coupleTarget, riverCenter, type CoupleBoat } from './couples.ts'
import { COUPLE_LINES, coupleLineSeconds, pickCoupleChat, type CoupleChat } from './couple-dialogue.ts'
import { createProgression, advancePractice, tickProgression, type ProgressionState } from './progression/state.ts'
import { PAIR_WINDOW, createSkillRuntime, strokeTechnique, recordForwardStroke, breakCooperation, skillSpeedLimit, skillSpinDrag, tickSkillRuntime, type SkillRuntime } from './progression/skills.ts'
import { forwardTechnique, movementProfile, tickEvolution, craftScale } from './progression/evolution.ts'
export { COUPLE_COUNT, createCoupleMotion, moveCouple, coupleVisible, riverCenter } from './couples.ts'
export type { CoupleBoat, CoupleMotion } from './couples.ts'

export type Rower = 'shiro' | 'ryo'
export type RowAction = 'rest' | 'stroke' | 'strong' | 'refuse' | 'push' | 'reverse' | 'miss'
export type Period = 'morning' | 'noon' | 'sunset' | 'night'
export const MINUTES_PER_SECOND = 3
export const START_MINUTE = 18 * 60
const FORWARD_RAMP_START = 19 * 60
export const EVENING_MINUTE = 22 * 60
export const EVENING_LINE_SECONDS = 3.2
export const STROKE_COOLDOWN = .55
export const COMPLAINTS = ['啊！', '小心一点，没素质的家伙！', '你撞到我女朋友了！！']
export const APOLOGIES = ['不好意思。', '真的非常不好意思。', '非常抱歉，我们会注意的。']
export const CHIEF_SURNAMES = ['佐藤', '铃木', '高桥', '田中', '渡边', '伊藤', '山本', '中村', '小林', '加藤', '吉田']
export interface Encounter { boatId: number; complaint: string; apology: string; age: number }
export interface ChiefVisit { boatId: number; surname: string; line: number; age: number; masked: boolean; done: boolean; holdX?: number; holdY?: number }
export function chiefLines(surname: string) {
  return [
    { who: 'couple', speaker: surname, text: '咦，这不是宇都木吗？' },
    { who: 'ryo', speaker: '月云了', text: '！' },
    { who: 'shiro', speaker: '宇都木士郎', text: `啊，${surname}课长，晚上好，您辛苦了。` },
    { who: 'couple', speaker: surname, text: '晚上好，下班过来的？' },
    { who: 'shiro', speaker: '宇都木士郎', text: '是的，来稍微换换心情。' },
    { who: 'couple', speaker: surname, text: '这样啊，偶尔这样也挺好的。' },
    { who: 'shiro', speaker: '宇都木士郎', text: '是的，这里很安静。' },
    { who: 'couple', speaker: surname, text: '那明天见。' },
    { who: 'shiro', speaker: '宇都木士郎', text: '好的，那我先告辞了。' },
  ] as const
}
export const EVENING_LINES = [
  { speaker: '宇都木士郎', who: 'shiro' as const, text: '该回家了，明天还有工作。' },
  { speaker: '月云了', who: 'ryo' as const, text: '你以为我不想吗！！！' },
]

export interface RowingState {
  opening: 'ryo' | 'shiro' | 'boarding' | 'guide' | 'guide-gap' | 'guide-start' | null
  openingAge: number
  elapsed: number
  activeSeconds: number
  minutes: number
  x: number
  y: number
  heading: number
  spin: number
  speed: number
  effort: boolean
  eveningSeen: boolean
  dialogue: number | null
  dialogueAge: number
  lastShiro: number
  lastRyo: number
  shiroAction: RowAction
  ryoAction: RowAction
  shiroUntil: number
  ryoUntil: number
  ryoMood: RyoMood
  progression: ProgressionState
  skills: SkillRuntime
  laughUntil: number
  shiroStrokes: number
  ryoStrokes: number
  taps: number
  distance: number
  turnTravel: number
  trail: { x: number; y: number; age: number }[]
  trailTimer: number
  cameraY: number
  cameraX: number
  couples: CoupleBoat[]
  nextCoupleId: number
  encounter: Encounter | null
  chiefVisit: ChiefVisit | null
  firstChiefSeen: boolean
  grapeTime?: number
  endingTime?: number
  shot?: CoupleShot
  lastShotBy?: Rower
  pendingRyo?: 'miss' | 'reverse' | 'refuse' | 'push'
  daily: DailyDialogue
  calendar: CalendarDialogue
  collisionCooldown: number
  collisions: number
  trafficNextAt: number
  coupleChat: CoupleChat | null
  coupleChatNextAt: number
}

export function createRowing(random: () => number = Math.random, withOpening = false): RowingState {
  return {
    opening: withOpening ? 'ryo' : null, openingAge: 0,
    elapsed: 0, activeSeconds: 0, minutes: START_MINUTE, x: 195, y: withOpening ? 480 : 370, heading: Math.PI, spin: 0, speed: 0,
    effort: false, eveningSeen: false, dialogue: null, dialogueAge: 0,
    lastShiro: -100, lastRyo: -100, shiroAction: 'rest', ryoAction: 'rest',
    shiroUntil: 0, ryoUntil: 0, ryoMood: createRyoMood(), laughUntil: 0, shiroStrokes: 0, ryoStrokes: 0,
    progression: createProgression(), skills: createSkillRuntime(),
    taps: 0, distance: 0, turnTravel: 0, trail: [], trailTimer: 0,
    cameraX: 0, cameraY: 0, couples: [-740, -480, -240, 240, 480, 720, 960].map((offset, id) => createCouple(id, (withOpening ? 480 : 370) + offset, random)),
    nextCoupleId: COUPLE_COUNT, encounter: null, chiefVisit: null, firstChiefSeen: false, daily: createDailyDialogue(), collisionCooldown: 0, collisions: 0,
    trafficNextAt: 3, coupleChat: null, coupleChatNextAt: 3, calendar: createCalendarDialogue(),
  }
}

export function complaintSeconds(encounter: Encounter) { return Math.max(2.6, Array.from(encounter.complaint).length * .15 + 1.2) }

export function coupleAction(state: RowingState, boat: CoupleBoat, hold = false) {
  if (state.endingTime !== undefined || state.opening || state.progression.level < 10 || boat.chiefSurname || boat.chiefTalking
    || boat.departureReason === 'closing' || state.chiefVisit?.boatId === boat.id) return null
  const x = boat.x - state.cameraX, y = boat.y - state.cameraY
  if (x < 0 || x > 390 || y < 0 || y > 700) return null
  if (!hold && state.progression.level >= 21) return 'shoot'
  if (state.progression.level >= 22 && (boat.attackedAt !== undefined
    || (boat.splashedAt !== undefined && state.elapsed - boat.splashedAt >= .6))) return 'forget'
  if (boat.splashedAt !== undefined) return null
  return boat.forgottenAt === undefined || state.elapsed - boat.forgottenAt >= 6 ? 'splash' : null
}

export function targetCouple(state: RowingState, id: number, random = Math.random, hold = false) {
  const boat = state.couples.find(b => b.id === id)
  if (!boat) return
  const kind = coupleAction(state, boat, hold)
  if (!kind) return
  if (state.shot) {
    if (kind !== 'forget' || state.shot.boatId !== id || state.shot.age < IMPACT) return
    // A long press can interrupt the short hit reaction, never the scripted duet.
    if (!state.shot.binary) delete state.shot
  }
  if (kind === 'shoot') {
    if (state.calendar.chat || state.calendar.celebration || state.daily.chat || state.encounter
      || state.ryoMood.speech || state.dialogue !== null || (state.chiefVisit && !state.chiefVisit.done)
      || (state.progression.presentation && state.progression.presentation.phase !== 'reveal')) return
    launchShot(state, boat)
    return
  }
  const hitOnly = boat.attackedAt !== undefined && boat.splashedAt === undefined
  if (kind === 'splash') {
    boat.splashedAt = state.elapsed
    delete boat.forgottenAt
    state.skills.evolution.tailUntil = state.elapsed + .65
    state.ryoAction = 'strong'
    state.ryoUntil = state.elapsed + .65
  } else {
    delete boat.attackedAt
    delete boat.splashedAt
    boat.forgottenAt = state.elapsed
    state.shiroAction = 'stroke'
    state.shiroUntil = state.elapsed + .65
  }
  boat.nextChatAt = state.elapsed + 15
  const choices = COUPLE_LINES[kind]
  const lines = kind === 'forget' && hitOnly ? choices[0] : choices[Math.min(choices.length - 1, Math.floor(random() * choices.length))]
  state.coupleChat = { boatId: id, kind, lines, line: 0, age: 0 }
  state.coupleChatNextAt = state.elapsed + 12
}

function collisionLine(state: RowingState, boat: CoupleBoat, accidental: boolean, normal: string) {
  if (boat.chiefSurname) return '啊！'
  if (boat.splashedAt !== undefined) return '泼完水还撞人？！还你！'
  if (boat.bumped && state.progression.level >= 10) return '怎么又是你们！'
  if (state.progression.level >= 24) return '那台机器人也要划桨？！'
  if (state.progression.level >= 20) return '快许愿！……是船啊。'
  if (state.progression.level >= 16) return '云这么厚，你们也看不清吧？'
  if (state.progression.level >= 10 && boat.stopped) return '刚拍的合照全糊了！'
  return accidental ? COUPLE_LINES.distracted[0][0] : normal
}

function updateTraffic(state: RowingState, random: () => number) {
  const hour = state.minutes / 60 % 24
  const late = state.progression.level >= 10
  const target = late && (hour < 6 || hour >= 23.5) ? 0 : coupleTarget(state.minutes)
  const storyBoat = state.chiefVisit?.boatId
  // Do not despawn the speaker if midnight arrives mid-sentence.
  const singingBoat = state.shot?.binary ? state.shot.boatId : undefined
  if (hour < 6 && (late || !calendarAt(state.minutes).allDayRomance)) {
    state.couples = state.couples.filter(boat => boat.id === storyBoat || boat.id === singingBoat)
    if (state.encounter?.boatId !== storyBoat) state.encounter = null
    state.coupleChat = null; return
  }
  if (state.elapsed < state.trafficNextAt) return
  const cruising = late && target > 0 && hour < 23
  state.trafficNextAt = state.elapsed + (cruising ? .65 : 2)
  const active = state.couples.filter(b => !b.departing).sort((a, b) => Math.abs(a.y - state.y) - Math.abs(b.y - state.y))
  for (const boat of active.slice(cruising ? target + 2 : target)) if (boat.id !== storyBoat && (!cruising || state.elapsed - (boat.splashedAt ?? boat.forgottenAt ?? -100) >= 7)) departCouple(boat, state, 'closing')
  state.couples = state.couples.filter(b => b.id === storyBoat || b.id === singingBoat || (b.departing ? coupleVisible(b, state.cameraY, state.cameraX) : b.y >= state.cameraY - 260 && b.y <= state.cameraY + 1250 && b.x >= state.cameraX - 260 && b.x <= state.cameraX + 650))
  if (cruising) {
    const nearby = state.couples.filter(b => !b.departing && b.x >= state.cameraX && b.x <= state.cameraX + 390
      && b.y >= state.cameraY && b.y <= state.cameraY + 700)
    const desired = target <= 3 ? 2 : target >= 9 ? 4 : 3
    if (nearby.length < desired && state.couples.length < target + 3) {
      // Approach from outside the view, in the direction the player is travelling.
      const forward = -Math.cos(state.heading) * state.speed + 6
      const bottom = Math.abs(forward) > 15 ? forward > 0 : state.nextCoupleId % 2 === 0
      const y = state.cameraY + (bottom ? 835 : -135)
      const boat = createCouple(state.nextCoupleId, y, random, state.progression.practiceSeconds, state.cameraX)
      boat.motion!.direction = bottom ? -1 : 1
      boat.motion!.speed = Math.max(boat.motion!.speed, 29)
      boat.heading = bottom ? 0 : Math.PI
      for (const side of [1, -1]) {
        boat.x = state.cameraX + 195 + side * boat.motion!.lane
        if (!state.couples.every(other => hullContact(other, boat).distance > 135)) continue
        boat.motion!.lane *= side
        state.nextCoupleId++
        state.couples.push(boat)
        return
      }
    }
  }
  if (state.couples.length < target) {
    const preferTop = state.nextCoupleId % 2 === 0
    for (const fromTop of [preferTop, !preferTop]) {
      const y = state.cameraY + (fromTop ? -180 : 880)
      const boat = createCouple(state.nextCoupleId, y, random, state.progression.practiceSeconds, state.cameraX)
      boat.motion!.direction = fromTop ? 1 : -1; boat.heading = fromTop ? Math.PI : 0
      if (!state.couples.every(b => hullContact(b, boat).distance > 140)) continue
      state.nextCoupleId++
      state.couples.push(boat)
      break
    }
  }
}

function tickCoupleChat(state: RowingState, dt: number, random: () => number) {
  const busy = state.shot || grapeVisiting(state.grapeTime) || state.progression.presentation || state.calendar.chat || state.dialogue !== null || state.encounter || state.daily.chat || state.ryoMood.speech || (state.chiefVisit && !state.chiefVisit.done)
  const chat = state.coupleChat, boat = state.couples.find(b => b.id === chat?.boatId)
  if (busy && !state.progression.presentation && (chat?.kind === 'splash' || chat?.kind === 'forget')
    && boat && coupleVisible(boat, state.cameraY, state.cameraX)) return
  if (chat && (busy || !boat || !coupleVisible(boat, state.cameraY, state.cameraX))) {
    state.coupleChat = null; state.coupleChatNextAt = state.elapsed + 5
  } else if (chat) {
    chat.age += dt
    if (chat.age >= coupleLineSeconds(chat.lines[chat.line])) {
      chat.line++; chat.age = 0
      if (chat.line >= chat.lines.length) { state.coupleChat = null; state.coupleChatNextAt = state.elapsed + 10 + random() * 8 }
    }
  }
  if (busy || state.progression.pending.length || state.coupleChat || state.ryoMood.pending.length || state.elapsed < state.coupleChatNextAt) return
  const candidates = state.couples.filter(b => !b.chiefSurname && coupleVisible(b, state.cameraY, state.cameraX) && b.y > state.cameraY + 100 && b.y < state.cameraY + 600
    && state.elapsed >= (b.nextChatAt ?? 0) && (!b.departing || (b.departureReason !== 'closing' && !b.departureRemark)))
  const speaker = candidates.find(b => b.departing) ?? candidates[Math.min(candidates.length - 1, Math.floor(random() * candidates.length))]
  if (speaker) {
    state.coupleChat = pickCoupleChat(speaker, state.minutes, random)
    speaker.nextChatAt = state.elapsed + 35 + random() * 20
    if (speaker.departing) speaker.departureRemark = true
  } else state.coupleChatNextAt = state.elapsed + 3
}

export function periodAt(minutes: number): Period {
  const hour = ((minutes / 60) % 24 + 24) % 24
  return hour < 6 || hour >= 18 ? 'night' : hour < 11 ? 'morning' : hour < 16 ? 'noon' : 'sunset'
}

export function clockAt(minutes: number) {
  const whole = Math.floor(minutes + 1e-7)
  return `${String(Math.floor(whole / 60) % 24).padStart(2, '0')}:${String(whole % 60).padStart(2, '0')}`
}

/** Display-only ten-minute clock; simulation and dialogue keep their exact time. */
export function clockDisplayAt(minutes: number) {
  const shown = Math.floor((minutes + 1e-7) / 10) * 10
  const date = new Date(CALENDAR_EPOCH + shown * 60000)
  const hour = date.getUTCHours(), minute = String(date.getUTCMinutes()).padStart(2, '0')
  const iso = date.toISOString().slice(0, 16)
  return { date: iso.slice(0, 10).replaceAll('-', '/'), time: `${String(hour).padStart(2, '0')}:${minute}`, dateTime: iso }
}

function impulse(state: RowingState, who: Rower, reverse = false, strength = 1, commanded = true, tailDraw = 1) {
  const direction = reverse ? -1 : 1
  const technique = strokeTechnique(state.progression.level, who, reverse)
  state.spin = Math.max(-2.5, Math.min(2.5, state.spin + (who === 'shiro' ? .72 : -.72) * direction * strength * technique.turn))
  state.speed = Math.max(-22, Math.min(skillSpeedLimit(state.progression.level), state.speed + 18 * direction * strength * technique.thrust))
  if (commanded && !reverse) {
    const level = state.progression.level
    forwardTechnique(state.skills.evolution, state, level, who, state.elapsed, tailDraw)
    const danger = level >= 7 && !movementProfile(level, state.skills.evolution, state.elapsed).airborne
      && state.couples.find(b => {
        const dx = b.x - state.x, dy = b.y - state.y
        const ahead = dx * Math.sin(state.heading) - dy * Math.cos(state.heading)
        const offset = dx * Math.cos(state.heading) + dy * Math.sin(state.heading)
        return ahead > 0 && ahead < 210 && Math.abs(offset) < 92 && !b.departing
      })
    const result = recordForwardStroke(state.skills, state, level, who, state.elapsed, Boolean(danger))
    if (result === 'brake' && danger && !danger.chiefSurname && !state.progression.brakeStory) {
      state.progression.brakeStory = 'queued'
    }
  }
  if (who === 'shiro') {
    state.shiroAction = 'stroke'; state.shiroUntil = state.elapsed + .7; state.shiroStrokes++
  } else {
    state.ryoAction = reverse ? 'reverse' : strength > 1 ? 'strong' : 'stroke'; state.ryoUntil = state.elapsed + .7; state.ryoStrokes++
  }
}

/** First evening ramps 25–50%; subsequent daylight is 30% and nights are 50%. */
export function ryoForwardChance(minutes: number) {
  if (minutes < EVENING_MINUTE) return .25 + .25 * Math.max(0, (minutes - START_MINUTE) / (EVENING_MINUTE - START_MINUTE))
  const hour = ((minutes / 60) % 24 + 24) % 24
  return hour >= 6 && hour < 18 ? .3 : .5
}

export function chiefHours(minutes: number) {
  const minute = ((minutes % 1440) + 1440) % 1440
  return minute >= FORWARD_RAMP_START && minute < EVENING_MINUTE
}

/** Success, a wrong stroke and an ineffective stroke are separate outcomes. */
export function chooseRyoAction(minutes: number, effort: boolean, draw: number): RowAction {
  const chance = Math.max(0, Math.min(.9999, draw)), forward = ryoForwardChance(minutes)
  if (chance < forward) return chance >= forward * .8 ? 'strong' : 'stroke'
  if (effort) return chance < forward + .05 ? 'reverse' : 'miss'
  return chance < forward + (1 - forward) / 2 ? 'refuse' : 'push'
}

/** Admit one complete exchange; ambient collision speech cannot interrupt a conversation. */
function canStartBoatSpeech(state: RowingState) {
  return !state.opening && !state.shot && !grapeVisiting(state.grapeTime) && !state.progression.presentation && !state.calendar.chat && state.dialogue === null && !state.encounter && !state.ryoMood.speech
    && (!state.daily.chat || state.daily.chat.kind === 'random')
    && (!state.chiefVisit || state.chiefVisit.done)
}

/** Once cooperation is learned, leave one pair window for the other paddle
 * before committing an uncooperative solo action. Either input order works. */
export function row(state: RowingState, who: Rower, random: () => number = Math.random): RowAction | null {
  if (state.endingTime !== undefined || state.opening) return null
  const since = state.elapsed - (who === 'shiro' ? state.lastShiro : state.lastRyo)
  if (since < STROKE_COOLDOWN) return null
  state.taps++
  if (who === 'shiro') {
    state.lastShiro = state.elapsed
    if (state.pendingRyo) {
      const pending = state.pendingRyo
      delete state.pendingRyo
      if (state.elapsed - state.lastRyo <= PAIR_WINDOW) impulse(state, 'ryo', false, 1, true, state.progression.level >= 10 ? random() : 1)
      else soloRyo(state, pending)
    }
    impulse(state, who)
    return 'stroke'
  }
  state.lastRyo = state.elapsed
  const paired = state.skills.waiting?.who === 'shiro' && state.elapsed - state.skills.waiting.at <= PAIR_WINDOW
  const action = paired ? 'stroke' : state.minutes < EVENING_MINUTE && !state.effort
    ? openingRyoAction(state.ryoMood, state.elapsed, random, ryoForwardChance(state.minutes))
    : chooseRyoAction(state.minutes, state.effort, random())
  if (action === 'stroke' || action === 'strong') {
    impulse(state, who, false, action === 'strong' ? 1.45 : 1, true, state.progression.level >= 10 ? random() : 1)
    return state.ryoAction
  }
  if (state.progression.level >= 3 && (action === 'reverse' || action === 'miss' || action === 'refuse' || action === 'push')) {
    state.pendingRyo = action
    return action
  }
  return soloRyo(state, action)
}

function soloRyo(state: RowingState, action: RowAction): RowAction {
  breakCooperation(state.skills)
  if (action === 'reverse') {
    impulse(state, 'ryo', true)
    if (!state.ryoMood.reverseSpoken) {
      state.ryoMood.reverseSpoken = true
      if (canStartBoatSpeech(state) && !state.coupleChat) {
        state.ryoMood.speech = 'huff'; state.ryoMood.age = 0
      } else state.ryoMood.pending.push('huff')
    }
    return state.ryoAction
  }
  if (action === 'miss') {
    state.ryoAction = 'miss'; state.ryoUntil = state.elapsed + .7; state.ryoStrokes++
    return 'miss'
  }
  if (action === 'refuse') {
    // Repeated refusals must not postpone queued speech or create a fake stroke animation.
    state.ryoAction = 'refuse'; state.ryoUntil = state.elapsed
    return 'refuse'
  }
  state.ryoAction = 'push'; state.ryoUntil = state.elapsed + .8
  impulse(state, 'shiro', false, 1, false)
  if (periodAt(state.minutes) === 'morning') state.laughUntil = state.elapsed + 1.8
  return 'push'
}

/** Foreground simulation only; a suspended tab never catches up wall-clock time. */
export function tickRowing(state: RowingState, dt: number, random: () => number = Math.random) {
  if (!Number.isFinite(dt) || dt <= 0) return
  dt = Math.min(dt, .1)
  if (state.endingTime !== undefined) {
    const step = Math.min(dt, ACHIEVEMENT - state.endingTime)
    state.endingTime += step
    state.activeSeconds += step
    return
  }
  state.activeSeconds += dt
  if (state.opening) {
    state.openingAge += dt
    const duration = { ryo: 3.2, shiro: 1.8, boarding: 1.2, guide: 2, 'guide-gap': .3, 'guide-start': 1.8 }[state.opening]
    if (state.openingAge >= duration) {
      state.opening = state.opening === 'ryo' ? 'shiro' : state.opening === 'shiro' ? 'boarding' : state.opening === 'boarding' ? 'guide' : state.opening === 'guide' ? 'guide-gap' : state.opening === 'guide-gap' ? 'guide-start' : null
      state.openingAge = 0
    }
    return
  }
  state.elapsed += dt
  if (state.pendingRyo && state.elapsed - state.lastRyo > PAIR_WINDOW) {
    soloRyo(state, state.pendingRyo)
    delete state.pendingRyo
  }
  if (state.elapsed >= state.shiroUntil) state.shiroAction = 'rest'
  if (state.elapsed >= state.ryoUntil) state.ryoAction = 'rest'
  if (state.dialogue !== null) {
    state.dialogueAge += dt
    if (state.dialogueAge >= EVENING_LINE_SECONDS) {
      state.dialogueAge -= EVENING_LINE_SECONDS
      if (state.dialogue === 0) { state.dialogue = 1; state.effort = true }
      else state.dialogue = null
    }
  }
  const previousMinutes = state.minutes
  state.minutes += dt * MINUTES_PER_SECOND
  advancePractice(state.progression, dt, state.elapsed - Math.max(state.lastShiro, state.lastRyo))
  if (!state.eveningSeen && state.minutes >= EVENING_MINUTE) {
    state.eveningSeen = true; state.dialogue = 0; state.dialogueAge = 0; state.laughUntil = 0; state.encounter = null
  }
  tickEvolution(state.skills.evolution, state.progression.level, state.elapsed, dt, state)
  const profile = movementProfile(state.progression.level, state.skills.evolution, state.elapsed)
  state.spin *= Math.exp(-(skillSpinDrag(state.progression.level, state.elapsed >= Math.max(state.shiroUntil, state.ryoUntil), state.elapsed < state.skills.dashUntil) + (state.elapsed < state.skills.evolution.starUntil ? .45 : 0)) * dt)
  state.speed *= Math.exp(-profile.drag * dt)
  state.heading += state.spin * dt
  state.turnTravel += Math.abs(state.spin * dt)
  // A tight turn spends force on circling, not forward travel.
  const travel = state.speed * dt / (1 + Math.abs(state.spin) * profile.turnLoss)
  const previousX = state.x, previousY = state.y
  const previousCameraX = state.cameraX, previousCameraY = state.cameraY
  state.x += Math.sin(state.heading) * travel
  state.y += -Math.cos(state.heading) * travel + 6 * dt
  // Paddle-driven travel only: no passive current, camera movement, turn angle or bank correction.
  state.distance += Math.abs(travel)
  // The river is unbounded longitudinally; a following camera replaces the old invisible end wall.
  const center = riverCenter(state.y)
  const limit = riverHalfWidth(state.progression.practiceSeconds) - 74
  state.x += (Math.max(center - limit - state.x, 0) - Math.max(state.x - center - limit, 0)) * dt * 2
  // Frame the visitor just above the bow without moving the actual boat.
  const visitor = grapeFrame(state.grapeTime)
  const lookAhead = visitor ? 108 * (1 - Math.abs(visitor.offset)) : 0
  state.cameraY += (state.y - 370 - lookAhead - state.cameraY) * (1 - Math.exp(-3 * dt))
  const horizontalTarget = state.x - 195 - Math.max(-55, Math.min(55, state.x - 195))
  state.cameraX += (horizontalTarget - state.cameraX) * (1 - Math.exp(-3 * dt))
  const movingPlayer = { x: state.x, y: state.y, heading: state.heading, scale: craftScale(state.skills.evolution), velocityX: (state.x - previousX) / dt, velocityY: (state.y - previousY) / dt }
  state.collisionCooldown = Math.max(0, state.collisionCooldown - dt)
  if (state.encounter) {
    state.encounter.age += dt
    if (state.encounter.age >= complaintSeconds(state.encounter) + 3.2) state.encounter = null
  }
  updateTraffic(state, random)
  if (state.shot) {
    const shot = state.shot
    const before = shot.age
    if (!state.calendar.chat && !state.calendar.celebration) shot.age += dt
    if (before < IMPACT && shot.age >= IMPACT) {
      const victim = state.couples.find(b => b.id === shot.boatId)
      if (victim) {
        victim.attackedAt = state.elapsed
        delete victim.forgottenAt
      }
    }
    if (state.shot.age >= shotDuration(state.shot) || !state.couples.some(boat => boat.id === state.shot!.boatId)) delete state.shot
  }
  const presenting = Boolean(state.shot || state.progression.presentation) || grapeVisiting(state.grapeTime)
  tickCalendarDialogue(state.calendar, previousMinutes, state.minutes, dt,
    presenting || state.dialogue !== null || Boolean(state.encounter) || Boolean(state.daily.chat) || Boolean(state.chiefVisit && !state.chiefVisit.done))
  if (state.calendar.chat) state.laughUntil = 0
  for (const boat of state.couples) {
    const talking = state.chiefVisit?.boatId === boat.id && !state.chiefVisit.done
    boat.chiefTalking = talking
    let hold: { x: number; y: number } | undefined
    const actionAt = boat.attackedAt ?? boat.splashedAt ?? boat.forgottenAt
    const reacting = actionAt !== undefined && state.elapsed - actionAt < 7
    const targeted = state.shot?.boatId === boat.id
    if (!talking && state.progression.level >= 10) {
      // Limit relative speed so passing boats remain reachable under propulsion.
      const dx = state.cameraX - previousCameraX, dy = state.cameraY - previousCameraY
      const pace = reacting || targeted ? 1 : Math.max(0, 1 - 55 * dt / Math.max(.001, Math.hypot(dx, dy)))
      boat.x += dx * pace
      boat.y += dy * pace
      if (reacting || (targeted && state.shot?.binary) || (targeted && (boat.y - state.cameraY < 105 || boat.y - state.cameraY > 590))) hold = {
        x: state.cameraX + Math.max(52, Math.min(338, boat.x - state.cameraX)),
        y: state.cameraY + Math.max(120, Math.min(560, boat.y - state.cameraY)),
      }
    }
    if (talking) {
      const visit = state.chiefVisit!
      visit.holdX ??= Math.max(60, Math.min(330, boat.x - previousCameraX))
      visit.holdY ??= Math.max(140, Math.min(560, boat.y - previousCameraY))
      boat.x += state.cameraX - previousCameraX; boat.y += state.cameraY - previousCameraY
      hold = { x: state.cameraX + visit.holdX, y: state.cameraY + visit.holdY }
    }
    moveCouple(boat, { ...movingPlayer, spin: state.spin }, state.elapsed, dt, state.couples, state.progression.practiceSeconds, state.cameraX, hold)
    // Later evenings redraw once per visible boat per night, never every frame.
    const night = Math.floor(state.minutes / 1440)
    if (night > 0 && chiefHours(state.minutes) && coupleVisible(boat, state.cameraY, state.cameraX)) {
      if (boat.chiefNight !== undefined && boat.chiefNight !== night && state.chiefVisit?.boatId !== boat.id) {
        boat.chiefChecked = false; boat.chiefSurname = undefined; boat.chiefGreeted = false
      }
      boat.chiefNight = night
      if (!boat.chiefChecked) {
        boat.chiefChecked = true
        if (boat.splashedAt === undefined && boat.forgottenAt === undefined && random() < .1) boat.chiefSurname = CHIEF_SURNAMES[Math.max(0, Math.min(CHIEF_SURNAMES.length - 1, Math.floor(random() * CHIEF_SURNAMES.length)))]
      }
    }
    const hit = hullContact(movingPlayer, boat)
    if (!profile.airborne && hit.distance < CONTACT_DISTANCE) {
      const nx = hit.distance > .01 ? hit.dx / hit.distance : 1
      const ny = hit.distance > .01 ? hit.dy / hit.distance : 0
      const overlap = CONTACT_DISTANCE - hit.distance
      boat.x += nx * (overlap + .5); boat.y += ny * (overlap + .5)
      state.speed *= .7
      const accidental = boat.motion?.style === 'distracted' && !boat.accidentalContact
      boat.accidentalContact = true
      departCouple(boat, state, 'collision')
      if (canStartBoatSpeech(state) && state.collisionCooldown === 0) {
        const pick = (choices: string[]) => choices[Math.min(choices.length - 1, Math.max(0, Math.floor(random() * choices.length)))]
        state.encounter = { boatId: boat.id, complaint: collisionLine(state, boat, accidental, boat.chiefSurname || accidental ? '' : pick(COMPLAINTS)), apology: boat.chiefSurname ? APOLOGIES[2] : pick(APOLOGIES), age: 0 }
        if (!boat.chiefSurname && state.progression.level >= 10) {
          if (boat.splashedAt !== undefined) {
            // They splash back. The extra spray reaches the player's boat.
            state.speed *= .75
            state.ryoAction = 'miss'
            state.ryoUntil = state.elapsed + .8
          } else if (state.progression.level >= 20) {
            state.skills.evolution.starUntil = state.elapsed + 2.2
          } else if (state.progression.level >= 16) {
            state.skills.evolution.airUntil = state.elapsed + 1.4
          }
        }
        boat.bumped = true
        state.collisionCooldown = 9; state.collisions++; state.laughUntil = 0
        state.spin = Math.max(-2.5, Math.min(2.5, state.spin + nx * .22))
      }
    }
    if (talking || (targeted && state.shot?.binary)) {
      // Edge guard also covers collision separation: finish talking before leaving the view.
      boat.x = Math.max(state.cameraX + 30, Math.min(state.cameraX + 360, boat.x))
      boat.y = Math.max(state.cameraY + 100, Math.min(state.cameraY + 600, boat.y))
    }
  }
  const speakingBoat = state.couples.find(candidate => candidate.id === state.encounter?.boatId)
  if (!speakingBoat || !coupleVisible(speakingBoat, state.cameraY, state.cameraX)) state.encounter = null
  tickDailyDialogue(state.daily, previousMinutes, state.minutes, dt,
    presenting || Boolean(state.calendar.chat) || state.dialogue !== null || Boolean(state.encounter) || Boolean(state.ryoMood.speech) || Boolean(state.chiefVisit && !state.chiefVisit.done), random)
  if (state.daily.chat) state.laughUntil = 0
  const visit = state.chiefVisit
  if (visit) {
    const boat = state.couples.find(candidate => candidate.id === visit.boatId)
    if (!boat || !coupleVisible(boat, state.cameraY, state.cameraX)) {
      state.chiefVisit = null
      if (state.encounter?.boatId === visit.boatId) state.encounter = null
    } else if (!visit.done && !state.calendar.chat && state.dialogue === null && !state.encounter && !state.daily.chat) {
      visit.age += dt
      if (visit.age >= (visit.line === 1 ? 1.2 : 3.6)) {
        visit.age = 0; visit.line++
        if (visit.line >= 2) visit.masked = true
        if (visit.line >= chiefLines(visit.surname).length) {
          visit.done = true; boat.chiefTalking = false; boat.departing = false
          departCouple(boat, state, 'closing')
        }
      }
    }
  }
  const firstNight = state.minutes < 1440
  // The first encounter waits until around 22:00, after the existing go-home exchange.
  const chiefWindow = firstNight ? state.minutes >= EVENING_MINUTE && state.minutes < 23.5 * 60 : chiefHours(state.minutes)
  if (!presenting && !state.progression.pending.length && !state.calendar.chat && !state.chiefVisit && state.dialogue === null && !state.encounter && !state.daily.chat && !state.ryoMood.speech && chiefWindow) {
    const boat = state.couples.filter(candidate => !candidate.departing && candidate.x >= state.cameraX + 30 && candidate.x <= state.cameraX + 360 && candidate.y >= state.cameraY + 100 && candidate.y <= state.cameraY + 600
      && (firstNight ? !state.firstChiefSeen : candidate.chiefSurname && !candidate.chiefGreeted))
      .sort((a, b) => Math.abs(a.y - state.y) - Math.abs(b.y - state.y))[0]
    if (boat) {
      if (firstNight) {
        boat.chiefSurname = CHIEF_SURNAMES[Math.max(0, Math.min(CHIEF_SURNAMES.length - 1, Math.floor(random() * CHIEF_SURNAMES.length)))]
        boat.chiefChecked = true; boat.chiefNight = 0; state.firstChiefSeen = true
      }
      boat.chiefGreeted = true
      boat.chiefTalking = true
      state.chiefVisit = { boatId: boat.id, surname: boat.chiefSurname!, line: 0, age: 0, masked: false, done: false }
      state.laughUntil = 0
    }
  }
  tickCoupleChat(state, dt, random)
  tickRyoMood(state.ryoMood, dt, state.elapsed, state.ryoUntil,
    Boolean(presenting || state.calendar.chat || state.encounter || state.daily.chat || state.coupleChat || (state.chiefVisit && !state.chiefVisit.done)) || state.dialogue !== null,
    state.effort || state.minutes >= EVENING_MINUTE)
  if (grapeVisiting(state.grapeTime)) {
    state.grapeTime = Math.min(GRAPE_DURATION, state.grapeTime + dt)
  } else if (state.grapeTime === undefined && grapeWindow(state.minutes) && !state.couples.length
    && !state.shot && !state.progression.presentation && !state.progression.pending.length && !progressionBlocked(state)) {
    state.grapeTime = 0
  }
  const previousShow = state.progression.presentation
  tickProgression(state.progression, dt, progressionBlocked(state) || Boolean(state.shot && !previousShow))
  const unlocked = state.progression.presentation?.week
  if (!previousShow && unlocked === 26) {
    state.progression.presentation = null
    state.endingTime = 0
    return
  }
  // One scripted shot at unlock. Reuse an ordinary couple, or bring the pair into
  // the scene for this encounter when there is no traffic. Later taps stay short.
  if (!previousShow && unlocked === 23) {
    let pair = state.couples.find(b => !b.departing && coupleAction(state, b) === 'shoot'
      && b.y - state.cameraY > 100 && b.y - state.cameraY < 600)
    if (!pair) {
      // Keep the save format's vessel limit even in a fully populated imported river.
      if (state.couples.length >= 32) {
        const far = state.couples.findIndex(b => b.id !== state.chiefVisit?.boatId && !coupleVisible(b, state.cameraY, state.cameraX))
        state.couples.splice(far >= 0 ? far : state.couples.findIndex(b => b.id !== state.chiefVisit?.boatId), 1)
      }
      pair = createCouple(state.nextCoupleId++, state.cameraY + 165, random, state.progression.practiceSeconds, state.cameraX)
      pair.x = state.cameraX + (state.x > state.cameraX + 195 ? 100 : 290)
      state.couples.push(pair)
    }
    launchShot(state, pair, true)
  }
  // Demonstrate a newly learned shot once, only if an ordinary boat is already on screen.
  if (!previousShow && unlocked === 21) {
    const target = state.couples.filter(b => coupleAction(state, b) === 'shoot' && !b.departing)
      .sort((a,b) => Math.hypot(a.x-state.x, a.y-state.y) - Math.hypot(b.x-state.x, b.y-state.y))[0]
    if (target) launchShot(state, target)
  }
  tickSkillRuntime(state.skills, dt, state.elapsed, state)
  for (const point of state.trail) point.age += dt
  state.trail = state.trail.filter(point => point.age < 3)
  state.trailTimer += dt
  if (state.trailTimer >= .4 && (Math.abs(state.speed) > 1 || Math.abs(state.spin) > .1)) {
    state.trailTimer = 0
    state.trail.push({ x: state.x - Math.sin(state.heading) * 72, y: state.y + Math.cos(state.heading) * 72, age: 0 })
  }
}

/** Shared by presentation and scheduling so an interrupted reveal is hidden as well as frozen. */
export function progressionBlocked(state: RowingState) {
  return Boolean(state.opening || grapeVisiting(state.grapeTime) || state.calendar.chat || state.calendar.celebration || state.daily.chat || state.encounter
    || state.coupleChat || state.ryoMood.speech || (state.chiefVisit && !state.chiefVisit.done)
    || state.dialogue !== null || state.laughUntil > state.elapsed)
}
