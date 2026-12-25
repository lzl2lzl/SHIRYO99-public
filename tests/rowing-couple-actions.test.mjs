import test from 'node:test'
import assert from 'node:assert/strict'
import { createRowing, coupleAction, row, targetCouple, tickRowing } from '../src/games/rowing/model.ts'
import { createProgression } from '../src/games/rowing/progression/state.ts'
import { captureSave, copySave } from '../src/games/rowing/saves/format.ts'

function daytime(level) {
  const s = createRowing(() => .4)
  s.minutes = 1440 + 9 * 60
  s.effort = s.eveningSeen = true
  s.progression = createProgression(level)
  s.couples = [{ id: 0, x: 85, y: 160, heading: 0 }, { id: 1, x: 280, y: 550, heading: 0 }]
  return s
}

test('only the targeted couple remembers the splash, even across saves', () => {
  const s = daytime(9)
  targetCouple(s, 0)
  assert.equal(s.coupleChat, null)
  s.progression = createProgression(10)
  targetCouple(s, 0)
  assert.equal(s.coupleChat.kind, 'splash')
  s.elapsed = 1
  assert.equal(coupleAction(s, s.couples[0]), null)
  assert.equal(coupleAction(s, s.couples[1]), 'splash')
  const identity = { runId: 'couples', startedAt: '2026-01-01T00:00:00Z' }
  const loaded = copySave(captureSave(identity, s, 480)).state
  loaded.progression = createProgression(17)
  assert.equal(coupleAction(loaded, loaded.couples[0]), null)
  loaded.progression = createProgression(21)
  assert.equal(coupleAction(loaded, loaded.couples[0],true), null)
  loaded.progression = createProgression(22)
  assert.equal(coupleAction(loaded, loaded.couples[0],true), 'forget')
  targetCouple(loaded, 0, Math.random, true)
  assert.equal(loaded.coupleChat.kind, 'forget')
  assert.equal(copySave(captureSave(identity, loaded, 480)).state.couples[0].splashedAt, undefined)
  assert.equal(coupleAction(loaded, loaded.couples[0],true), null)
  loaded.couples[1].chiefSurname = '佐藤'
  assert.equal(coupleAction(loaded, loaded.couples[1]), null)
})

test('wet couples retaliate on contact, but forget the incident after Shiro intervenes', () => {
  for (const erase of [false,true]) {
    const s = daytime(22)
    targetCouple(s, 0,Math.random,true)
    s.elapsed = 1
    if (erase) targetCouple(s, 0,Math.random,true)
    Object.assign(s.couples[0], { x:s.x, y:s.y })
    tickRowing(s,.05,()=>.4)
    assert.equal(s.encounter.complaint.includes('还你'), !erase)
    assert.equal(s.skills.evolution.starUntil > s.elapsed, erase)
  }
})

test('galaxy traffic returns after night and stays within reach during fast travel', () => {
  const s = daytime(26)
  s.minutes = 1440 + 5 * 60
  tickRowing(s,.05)
  assert.equal(s.couples.length, 0)
  s.minutes = 1440 + 6 * 60
  let seed = 99, visible = 0
  const random = () => (seed = (Math.imul(seed,1664525) + 1013904223) >>> 0) / 2**32
  for (let i=0; i<2400; i++) {
    row(s,'shiro',random)
    row(s,'ryo',random)
    tickRowing(s,.05,random)
    if (s.couples.some(b => coupleAction(s,b))) visible++
    assert.ok(s.couples.length <= 12)
  }
  assert.ok(visible > 1800, String(visible))
  s.minutes = 2880
  tickRowing(s,.05)
  assert.equal(s.couples.length,0)
})
