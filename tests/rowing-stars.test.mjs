import test from 'node:test'
import assert from 'node:assert/strict'
import { createRowing, tickRowing, targetCouple, row, createCoupleMotion } from '../src/games/rowing/model.ts'
import { createProgression, upgradeDialogue } from '../src/games/rowing/progression/state.ts'
import { UPGRADE_DIALOGUE, skillAt, practiceAt } from '../src/games/rowing/progression/catalog.ts'
import { captureSave, copySave, newRunIdentity } from '../src/games/rowing/saves/format.ts'
import { IMPACT, recoil, shotLine } from '../src/games/rowing/couple-shot.ts'

const game = level => Object.assign(createRowing(() => .3), {
  effort: true, eveningSeen: true, minutes: 2000, trafficNextAt: 1e6, coupleChatNextAt: 1e6,
  // A steady boat heads away. A randomly distracted couple could independently collide during this test.
  progression: createProgression(level), couples: [{ id: 0, x: 90, y: 160, heading: 0, motion: createCoupleMotion(() => .2) }],
})
const step = (s, frames=1) => { for(let i=0;i<frames;i++) tickRowing(s, .05, () => .4) }
const load = s => copySave(captureSave(newRunIdentity(),s,-1000)).state
const enter = week => {
  const s = game(week-1)
  s.progression.practiceSeconds = practiceAt(week)-.02
  row(s,'shiro')
  step(s)
  return s
}

test('dialogues are exclusive to scripted IDs and use the supplied speakers and emoji', () => {
  assert.deepEqual(Object.keys(UPGRADE_DIALOGUE).map(Number),[3,4,5,6,19,20,21,22])
  assert.deepEqual(UPGRADE_DIALOGUE[3].map(l=>l.who),['shiro','ryo','shiro','ryo'])
  assert.deepEqual(UPGRADE_DIALOGUE[6].map(l=>l.text),['啊！！！！好烦！','同感','啊！！！！！！😡','😡😡😡','好吵'])
  assert.deepEqual(UPGRADE_DIALOGUE[19].map(l=>l.text),['Riding riding～🎶','Riding riding……💤'])
  for (const w of [21,22]) {
    const speaker=UPGRADE_DIALOGUE[w][0]
    assert.equal(speaker.who,skillAt(w).owner)
    assert.equal(speaker.text,skillAt(w).name)
  }
})

test('old saves keep their progress but cannot replay obsolete abilities', () => {
  const s=game(15)
  s.progression.pending=[14,15]
  s.progression.presentation={week:13,phase:'reveal',line:0,age:.6}
  const recovered=load(s)
  assert.equal(recovered.progression.level,15)
  assert.equal(recovered.progression.practiceSeconds,practiceAt(15))
  assert.deepEqual(recovered.progression.pending,[15])
  assert.equal(recovered.progression.presentation,null)
  step(recovered)
  assert.equal(recovered.progression.presentation.week,15)
})

test('the galaxy scene is saved mid-orbit and finishes before the question', () => {
  const s=enter(20)
  step(s,92)
  assert.equal(s.progression.presentation.phase,'stars')
  assert.equal(upgradeDialogue(s.progression),undefined)
  const again=load(s)
  assert.deepEqual(again.progression,s.progression)
  step(again,100)
  assert.deepEqual(upgradeDialogue(again.progression),{who:'ryo',text:'士郎，你会射箭吗？快把天上这个吵到我眼睛的东西打下来？？！？'})
  assert.equal(again.shot,undefined)
})

test('a real visible boat gets one demonstration, one harmless recoil and both replies', () => {
  for(const w of [21,22]){
    const s=enter(w)
    assert.equal(s.shot.who,w===21?'ryo':'shiro')
    assert.equal(shotLine(s.shot).text,skillAt(w).name)
    step(s,16)
    const t=load(s)
    assert.deepEqual(s.shot,t.shot)
    step(t,15)
    assert.equal(shotLine(t.shot).text,'啊！')
    const bump=recoil(t.shot,false)
    assert.ok(Math.hypot(bump.x,bump.y)>5)
    step(t,24)
    assert.equal(shotLine(t.shot).text,'宝贝你没事吧……？！')
    assert.deepEqual(recoil(t.shot,false),{x:0,y:0})
    const boat=t.couples[0], before=[boat.x,boat.y]
    step(t,47)
    assert.equal(t.shot,undefined)
    assert.equal(t.couples[0].id,0)
    assert.ok(!boat.departing && !boat.bumped && boat.splashedAt===undefined)
    assert.notDeepEqual([boat.x,boat.y],before)
  }
})

test('shots alternate after 22, a hold preserves splash and forget, and chief boats stay excluded', () => {
  const s=game(22)
  targetCouple(s,0)
  assert.equal(s.shot.who,'ryo')
  assert.equal(recoil({...s.shot,age:IMPACT-.05},false).x,0)
  step(s,94)
  targetCouple(s,0)
  assert.equal(s.shot.who,'shiro')
  step(s,94)
  targetCouple(s,0,()=>0,true)
  assert.equal(s.coupleChat.kind,'splash')
  step(s,14)
  targetCouple(s,0,()=>0,true)
  assert.equal(s.coupleChat.kind,'forget')
  s.couples[0].chiefSurname='佐藤'
  targetCouple(s,0)
  assert.equal(s.shot,undefined)
})
