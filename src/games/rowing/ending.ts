import { REPLAY_DURATION, replayFrame } from '../../app/heart-motion.ts'

// Every beat follows foreground game time. Save, pause and resume use this same clock.
export const FRACTURE = 5.2
export const VOID = 7.6
export const LAST_WORDS = 26.6
export const WALK = LAST_WORDS + 3.2 + 1.8
export const HEARTS = WALK + 4.4
export const ACHIEVEMENT = HEARTS + REPLAY_DURATION / 1000
export function endingHeartFrame(time: number, reduced = false) {
  // Old completed saves stopped at HEARTS. Play the new closing beat on resume.
  if (time < HEARTS) return null
  return replayFrame(reduced || time >= ACHIEVEMENT ? 1 : (time - HEARTS) * 1000 / REPLAY_DURATION, 1)
}
export const EPILOGUE = [
  { at: 0, lines: ['永不完结的彼岸'] },
  { at: 2.6, lines: ['祖鲁之神'] },
  { at: FRACTURE, lines: [] },
  { at: VOID, lines: ['祖鲁之神将游戏世界打碎了……', '船消失了，情侣也消失了……'] },
  { at: 12.2, lines: ['现在，宇都木士郎和月云了，', '进入了时间的裂缝。'] },
  { at: 16.2, lines: ['这里哪里也去不了，哪里也无法抵达——', '就像是他们的人生。'] },
  { at: 21, lines: ['什么是划船，什么时候可以再次划船？', '在无限可能的、永不完结的平行宇宙中，', '谁也不知道答案。'] },
  { at: LAST_WORDS, lines: ['好无聊，我要划船'], speaker: 'ryo' },
  { at: LAST_WORDS + 3.2, lines: ['好的'], speaker: 'shiro' },
  { at: WALK, lines: [] },
  { at: HEARTS, lines: [] },
  { at: ACHIEVEMENT, lines: ['讨厌划船', '已达成', 'BREAK THE LIMITATION', '成就'] },
] as const

export function endingCue(time: number) {
  for (let i = EPILOGUE.length - 1; i >= 0; i--) if (time >= EPILOGUE[i].at) return EPILOGUE[i]
  return EPILOGUE[0]
}
