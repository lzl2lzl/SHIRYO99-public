import test from 'node:test'
import assert from 'node:assert/strict'
import { createRowing, row, tickRowing } from '../src/games/rowing/model.ts'
import { GRAPE_DURATION, grapeFrame } from '../src/games/rowing/night-grape.ts'
import { createProgression, upgradeDialogue } from '../src/games/rowing/progression/state.ts'
import { captureSave, checkpointKey, copySave, newRunIdentity } from '../src/games/rowing/saves/format.ts'

function night() {
  const s = createRowing(() => .5)
  s.minutes = 2 * 1440 + 60
  s.eveningSeen = s.effort = true
  return s
}
const step = s => tickRowing(s, .1, () => .5)

test('the first night stays intact, then one visitor arrives between the midnight and 04:00 stories', () => {
  const s = createRowing(() => .5)
  let previous, visits = 0
  const speech = []
  for (let i = 0; i < 11100; i++) {
    if (i % 9 === 0) row(s, 'shiro')
    step(s)
    if (s.grapeTime === 0) {
      visits++
      assert.ok(Math.abs(s.minutes - 2940) < .31)
      assert.equal(s.couples.length, 0)
    }
    const frame = grapeFrame(s.grapeTime)
    if (!frame) continue
    assert.ok(!s.daily.chat && !s.progression.presentation && !s.coupleChat && !s.ryoMood.speech)
    if (frame.line && frame.line !== previous) {
      assert.equal(frame.offset, speech.length === 4 ? 1 : 0)
      speech.push([frame.line.who, frame.line.text])
    }
    previous = frame.line
  }
  assert.equal(visits, 1)
  assert.deepEqual(speech, [
    ['grape', '你好'], ['ryo', '哈？'], ['shiro', '你好，请问你知道怎么离开这条河吗？'],
    ['grape', '不知道哦～'], ['ryo', '骗子！！！！'],
  ])
})

test('the bunch slides at constant speed, pauses in the middle and leaves a silent beat after exiting', () => {
  const offset = t => grapeFrame(t).offset
  for (let i = 0; i <= 8; i++) {
    assert.ok(Math.abs(offset(i * .2) - (i / 8 - 1)) < 1e-8)
    assert.ok(Math.abs(offset(10.8 + i * .2) - i / 8) < 1e-8)
  }
  assert.equal(offset(6), 0)
  for (const t of [0, 1.7, 11, 12.5, 12.9]) assert.equal(grapeFrame(t).line, undefined)
  assert.equal(offset(12.5), 1)
  assert.equal(grapeFrame(GRAPE_DURATION), null)
})

test('paddling and unlocks continue, but skill dialogue waits for the last reply', () => {
  const s = night()
  s.progression = createProgression(3)
  s.progression.practiceSeconds = 164.85
  row(s, 'shiro')
  step(s)
  assert.equal(s.grapeTime, 0)
  for (let i = 0; i < 100; i++) {
    if (i % 8 === 0) row(s, 'shiro')
    step(s)
  }
  assert.ok(s.distance > 0 && s.shiroStrokes > 10)
  assert.equal(s.progression.level, 4)
  assert.deepEqual(s.progression.pending, [4])
  assert.equal(s.progression.presentation, null)
  for (let i = 0; i < 56; i++) step(s)
  assert.equal(upgradeDialogue(s.progression).text, '了く你不觉得很奇怪吗')
})

test('a pre-visit save waits for a quiet gap, and restoring during or after the visit never restarts it', () => {
  const id = newRunIdentity()
  const restored = state => copySave(captureSave(id, state, -1000)).state
  const s = restored(night())
  s.progression = createProgression(4)
  s.progression.presentation = { week: 4, phase: 'dialogue', line: 0, age: 0 }
  step(s)
  assert.equal(s.grapeTime, undefined)
  s.progression.presentation = null
  for (let i = 0; i < 65; i++) step(s)
  const mid = restored(s)
  assert.equal(grapeFrame(mid.grapeTime).line.who, 'shiro')
  assert.equal(mid.grapeTime, s.grapeTime)
  const checkpoint = checkpointKey(mid)
  for (let i = 0; i < 30; i++) step(mid)
  assert.notEqual(checkpointKey(mid), checkpoint)
  assert.equal(grapeFrame(mid.grapeTime).line.text, '不知道哦～')
  for (let i = 0; i < 90; i++) step(mid)
  const done = restored(mid)
  done.minutes += 1440
  step(done)
  assert.equal(done.grapeTime, GRAPE_DURATION)
  assert.throws(() => restored({ ...done, grapeTime: -1 }))
})
