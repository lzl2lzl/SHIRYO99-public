import test from 'node:test'
import assert from 'node:assert/strict'
import { createRowing, tickRowing, targetCouple, row } from '../src/games/rowing/model.ts'
import { createProgression } from '../src/games/rowing/progression/state.ts'
import { practiceAt, SKILLS } from '../src/games/rowing/progression/catalog.ts'
import { captureSave, copySave, newRunIdentity, validateSave, SAVE_VERSION, checkpointKey } from '../src/games/rowing/saves/format.ts'
import { shotLine, BINARY_SECONDS } from '../src/games/rowing/couple-shot.ts'
import { ACHIEVEMENT, HEARTS, EPILOGUE, endingCue, endingHeartFrame } from '../src/games/rowing/ending.ts'

const setup = level => Object.assign(createRowing(() => .2), {
  effort: true, eveningSeen: true, minutes: 2000, trafficNextAt: 1e6, coupleChatNextAt: 1e6,
  progression: createProgression(level), couples: [],
})
const step = (s,n=1) => { for(let i=0;i<n;i++) tickRowing(s,.05,()=>.41) }
const save = s => captureSave(newRunIdentity(),s,-1000)
const enter = week => {
  const s = setup(week-1)
  s.progression.practiceSeconds = practiceAt(week)-.02
  row(s,'shiro')
  step(s)
  return s
}

test('Binary Idiot plays all five beats even without traffic or while crossing midnight, then releases the target',()=>{
  let s=enter(23)
  assert.equal(s.shot.binary,true)
  s.minutes=1439
  const read=[]
  for(let i=0;i<340;i++){
    if(s.shot && s.shot.age>=1.4) {
      const {who,text} = shotLine(s.shot)
      if (read.at(-1)?.[0]!==who || read.at(-1)?.[1]!==text) {
        read.push([who,text])
        s=copySave(save(s)).state
      }
    }
    step(s)
  }
  const phrase='I wanna spend my days with you'
  assert.deepEqual(read,[['couple',phrase],['shiro',phrase],['ryo',phrase],['ryo','咦，为什么要说这么恶心的话？'],['shiro','不知道，不自觉就说出口了？']])
  assert.equal(s.shot,undefined)
  assert.equal(s.couples.length,0)
})

test('a second attack after Binary returns to the short reactions',()=>{
  const s=enter(23)
  step(s,Math.ceil(BINARY_SECONDS*20)+1)
  const pair=s.couples[0]
  Object.assign(pair,{x:s.cameraX+75,y:s.cameraY+190})
  targetCouple(s,pair.id)
  assert.ok(s.shot && !s.shot.binary)
  step(s,31)
  assert.equal(shotLine(s.shot).text,'啊！')
})

test('the final crossing waits for current speech and has one resumable clock through the last step',()=>{
  let s=setup(26)
  s.progression.pending=[26]
  s.dialogue=0
  step(s)
  assert.equal(s.endingTime,undefined)
  s.dialogue=null
  step(s)
  assert.equal(s.endingTime,0)
  const {minutes,elapsed,x,y}=s
  const seen=[]
  let key
  for(let i=0;i<Math.ceil(ACHIEVEMENT * 20) + 10;i++){
    if(checkpointKey(s)!==key){
      key=checkpointKey(s)
      seen.push(endingCue(s.endingTime))
      s=copySave(save(s)).state
    }
    assert.equal(row(s,'ryo'),null)
    step(s)
  }
  assert.deepEqual(seen,EPILOGUE)
  assert.deepEqual(seen.filter(c=>c.speaker).map(c=>[c.speaker,c.lines[0]]),[['ryo','好无聊，我要划船'],['shiro','好的']])
  assert.equal(s.endingTime,ACHIEVEMENT)
  assert.deepEqual({minutes,elapsed,x,y},{minutes:s.minutes,elapsed:s.elapsed,x:s.x,y:s.y})
  const final=structuredClone(s)
  step(s,200)
  assert.deepEqual(s,final)
  s.endingTime=ACHIEVEMENT+1
  assert.throws(()=>save(s))
  const invalid=setup(25)
  invalid.endingTime=0
  assert.throws(()=>save(invalid))
})

test('old saves keep their progress and previously maxed boats see both new scenes exactly once',()=>{
  const original=save(setup(23))
  original.version=3
  original.state.progression.practiceSeconds=967.5
  const migrated=validateSave(original)
  assert.equal(migrated.version,SAVE_VERSION)
  assert.equal(migrated.state.progression.practiceSeconds,(practiceAt(23)+practiceAt(24))/2)
  assert.deepEqual(migrated.state.progression.pending,[23])
  assert.equal(original.state.progression.practiceSeconds,967.5)
  assert.equal(SKILLS.length,19)
  const maxed=save(setup(26))
  maxed.version=3
  Object.assign(maxed.state.progression,{practiceSeconds:1055,pending:[24,26]})
  const s=copySave(validateSave(maxed)).state
  assert.deepEqual(s.progression.pending,[23,26])
  step(s)
  assert.equal(s.shot.binary,true)
  step(s,360)
  assert.ok(s.endingTime>0)
  assert.deepEqual(copySave(save(s)).state.progression.pending,[])
})

test('rowing lights the fishing hearts after both exits, completes one turn and restores the final controls',()=>{
  assert.equal(endingHeartFrame(HEARTS-.01), null)
  assert.equal(endingHeartFrame(36).phase, 'lighting')
  assert.equal(endingHeartFrame(HEARTS+.91).lights.every(l=>l===1), true)
  assert.equal(endingHeartFrame(HEARTS+1.26).core, 1)
  const s=setup(26)
  s.endingTime=HEARTS+2.16
  const middle=endingHeartFrame(copySave(save(s)).state.endingTime)
  assert.ok(Math.abs(middle.rotation-Math.PI/2)<1e-6)
  assert.equal(middle.ready,false)
  assert.equal(endingHeartFrame(HEARTS+2.99).ready,false)
  assert.equal(endingHeartFrame(HEARTS+3).rotation, Math.PI*2)
  assert.equal(endingHeartFrame(HEARTS+3).ready,true)
  step(s,52)
  assert.equal(s.endingTime,ACHIEVEMENT)
  assert.equal(endingHeartFrame(s.endingTime).actions,1)
  assert.deepEqual(endingHeartFrame(HEARTS,true),endingHeartFrame(ACHIEVEMENT))
})
