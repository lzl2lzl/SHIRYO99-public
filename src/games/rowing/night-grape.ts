// Times are seconds of foreground play. Only the playhead is stored in the save.
const SLIDE = 1.6
const LEAVE = 10.8
const GONE = LEAVE + SLIDE
export const GRAPE_DURATION = GONE + 3
const lines = [
  { at: 2, who: 'grape', text: '你好' },
  { at: 3.7, who: 'ryo', text: '哈？' },
  { at: 5.1, who: 'shiro', text: '你好，请问你知道怎么离开这条河吗？' },
  { at: 8.9, who: 'grape', text: '不知道哦～' },
  { at: GONE + .55, who: 'ryo', text: '骗子！！！！' },
] as const

export function grapeVisiting(time?: number): time is number {
  return time !== undefined && time < GRAPE_DURATION
}

export function grapeWindow(minutes: number) {
  // Leave the first night intact. A busy night can defer the visit to a later gap.
  const minute = minutes % 1440
  return minutes >= 2 * 1440 && minute >= 60 && minute < 180
}

export function grapeFrame(time?: number) {
  if (!grapeVisiting(time)) return null
  // -1 and 1 put the whole bunch outside the frame. No easing or bobbing.
  const offset = time < SLIDE ? time / SLIDE - 1 : Math.min(1, Math.max(0, (time - LEAVE) / SLIDE))
  let line: typeof lines[number] | undefined
  for (const cue of lines) {
    if (time < cue.at) break
    line = cue
  }
  if (time >= LEAVE && line?.who === 'grape') line = undefined
  return { offset, line }
}
