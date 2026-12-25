import test from 'node:test'
import assert from 'node:assert/strict'
import { riverScale, riverHalfWidth, riverCenter, trafficCenter } from '../src/games/rowing/river.ts'
import { bankX, bankPath } from '../src/games/rowing/scenery.ts'
import { createRowing, tickRowing, START_MINUTE } from '../src/games/rowing/model.ts'
import { createCouple, coupleTarget, coupleVisible } from '../src/games/rowing/couples.ts'
import { SPACE_MILESTONES, practiceAt } from '../src/games/rowing/progression/catalog.ts'

test('river grows faster toward each skill stage without a jump when the upgrade arrives', () => {
  const at = skill => practiceAt(skill)
  assert.equal(riverScale(at(0)), 1)
  assert.equal(riverScale(-1), 1)
  assert.ok(riverScale(at(1)) === 1.8)
  assert.ok(riverScale(at(4)) > 2)
  assert.ok(riverScale(at(26) * 2) === riverScale(at(26)))
  for (const milestone of SPACE_MILESTONES.slice(1)) {
    assert.equal(riverScale(practiceAt(milestone.week)), milestone.scale)
    assert.ok(Math.abs(riverScale(practiceAt(milestone.week) + .001) - riverScale(practiceAt(milestone.week) - .001)) < .00001)
  }
  let previous = 1
  for (let seconds = 0; seconds <= at(26); seconds += .5) { const scale = riverScale(seconds); assert.ok(scale >= previous); previous = scale }
  for (const y of [-1000, 0, 370, 6000]) for (const right of [false, true]) {
    const shift = bankX(y, right, at(4)) - bankX(y, right, at(0))
    assert.ok(Math.abs(shift - (right ? 1 : -1) * 169 * (riverScale(at(4)) - 1)) < 1e-9)
    assert.ok(!/NaN|Infinity/.test(bankPath(y, right, 12, at(26), 250)))
  }
})

test('wider physical river permits lateral travel and the camera follows instead of losing the boat', () => {
  for (const side of [-1, 1]) {
    const s = createRowing(() => .7)
    s.progression.practiceSeconds = practiceAt(3); s.eveningSeen = true
    s.x = riverCenter(s.y) + side * 210; s.couples = []; s.trafficNextAt = Infinity
    const initialX = s.x
    for (let i = 0; i < 100; i++) tickRowing(s, .05, () => .7)
    assert.ok(Math.abs(s.x - initialX) < 1, 'No old narrow-bank correction')
    assert.ok(Math.abs(s.cameraX) > 100)
    assert.ok(s.x - s.cameraX >= 139 && s.x - s.cameraX <= 251)
    assert.ok(Math.abs(s.x - riverCenter(s.y)) < riverHalfWidth(s.progression.practiceSeconds) - 74)
    const visible = { x: s.cameraX + 195, y: s.cameraY + 350, heading: 0, id: 100 }
    assert.equal(coupleVisible(visible, s.cameraY, s.cameraX), true)
    assert.equal(coupleVisible({ ...visible, x: s.cameraX - 170 }, s.cameraY, s.cameraX), false)
  }
})

test('traffic keeps the same neighbourhood size and target across both calendar and skill stages', () => {
  for (const day of [0, 7, 21, 84, 182]) {
    const minutes = START_MINUTE + day * 1440
    const practice = day * 5
    assert.equal(coupleTarget(minutes), 7)
    for (const cameraX of [-220, 0, 220]) {
      const boat = createCouple(0, 500, () => .7, practice, cameraX)
      assert.ok(Math.abs(boat.x - trafficCenter(500, practice, cameraX)) <= 100)
      assert.ok(Math.abs(boat.x - riverCenter(500)) < riverHalfWidth(practice) - 57)
    }
  }
  const s = createRowing(() => .7)
  s.progression.practiceSeconds = practiceAt(5); s.eveningSeen = true; s.couples = []
  s.x = 410; s.cameraX = 160; s.trafficNextAt = 0
  tickRowing(s, .01, () => .7)
  assert.equal(s.couples.length, 1)
  assert.ok(s.couples[0].x > 300, 'New boats arrive near the moved camera, not the old river centre')
  assert.equal(coupleVisible(s.couples[0], s.cameraY, s.cameraX), false, 'Arrivals remain offscreen')
})

test('growth freezes with background time and restarting restores initial river and camera', () => {
  const s = createRowing(); s.progression.practiceSeconds = practiceAt(1); s.cameraX = 110
  const width = riverHalfWidth(s.progression.practiceSeconds)
  tickRowing(s, 0); tickRowing(s, NaN)
  assert.equal(riverHalfWidth(s.progression.practiceSeconds), width)
  const fresh = createRowing()
  assert.equal(riverHalfWidth(fresh.progression.practiceSeconds), 169)
  assert.equal(fresh.cameraX, 0)
})

test('simulated nearby traffic density stays stable as river width grows', () => {
  // Model a loaded game at each width. Starting at level 0 would replay old dialogues and change the traffic RNG.
  const averages = [[0, 0, 0], [7, 60, 1], [21, 143, 3]].map(([day, practice, level]) => {
    let total = 0, samples = 0
    for (const seed of [1, 7, 19]) {
      let value = seed
      const random = () => ((value = (value * 1664525 + 1013904223) >>> 0) / 4294967296)
      const s = createRowing(random); s.minutes += day * 1440; s.progression.level = level; s.progression.practiceSeconds = practice; s.eveningSeen = true
      for (let i = 0; i < 2400; i++) {
        tickRowing(s, .1, random)
        if (i > 600 && i % 10 === 0) {
          total += s.couples.filter(b => Math.abs(b.x - s.x) < 230 && Math.abs(b.y - s.y) < 350).length
          samples++
        }
      }
    }
    return total / samples
  })
  assert.ok(averages[0] > .4, 'The samples include actual nearby traffic')
  for (const average of averages.slice(1)) assert.ok(Math.abs(average - averages[0]) < .1, String(averages))
})
