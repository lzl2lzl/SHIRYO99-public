import test from 'node:test'
import assert from 'node:assert/strict'
import { placeAside, placeResponse, rowingBounds, overlaps, coupleTextBounds } from '../src/games/rowing/bubble-layout.ts'

test('a couple below the player keeps its dialogue below the player rather than borrowing their speech position', () => {
  const view = { width: 320, height: 844 }, scale = 180 / 220
  const player = rowingBounds({ x: 160, y: 469 }, Math.PI, scale, [{ x: 130, y: 453 }, { x: 190, y: 453 }])
  for (const anchor of [{ x: 234, y: 742 }, { x: 90, y: 650 }]) {
    const source = rowingBounds(anchor, Math.PI, scale, [])
    const bubble = placeResponse(view, anchor, player, 156, 84, source)
    const rect = { ...bubble, right: bubble.left + 156, bottom: bubble.top + 84 }
    assert.equal(overlaps(rect, player), false)
    assert.ok(bubble.top >= player.bottom)
    assert.ok(bubble.top + 84 <= view.height - 12)
  }
})

test('ordinary couple text stays by its moving hull without covering the player', () => {
  const view = { width: 560, height: 844 }, player = { left: 175, right: 385, top: 310, bottom: 560 }
  for (const anchor of [{ x: 90, y: 180 }, { x: 470, y: 180 }, { x: 440, y: 700 }]) {
    const source = coupleTextBounds(anchor, .7, 1)
    const bubble = placeResponse(view, anchor, player, 180, 44, source)
    const rect = { ...bubble, right: bubble.left + 180, bottom: bubble.top + 44 }
    assert.equal(overlaps(rect, player), false)
    assert.ok(Math.max(source.top - rect.bottom, rect.top - source.bottom, 0) <= 14.01)
  }
})

test('passing a boat keeps an aside on one end, fading near the edge without crossing the player', () => {
  const view = { width: 320, height: 640 }
  const player = { left: 55, right: 265, top: 222, bottom: 470 }
  let below
  for (let y = 360; y < 740; y++) {
    const hull = coupleTextBounds({ x: 280, y }, .5, .82)
    const pos = placeAside(view, hull, player, 196, 46, below)
    below = pos.below
    assert.equal(below, true)
    if (pos.opacity) {
      assert.ok(pos.top >= player.bottom && pos.top + 46 <= view.height - 72)
      assert.ok(pos.left + 196 <= view.width - 10)
    }
    if (y > 600) assert.equal(pos.opacity, 0)
  }
})
