import test from 'node:test'
import assert from 'node:assert/strict'
import { acquiredSkills, skillTone, skillTitle, IMPLEMENTED_WEEK, practiceAt } from '../src/games/rowing/progression/catalog.ts'
import { createRowing, tickRowing, row } from '../src/games/rowing/model.ts'
import { upgradeDialogue } from '../src/games/rowing/progression/state.ts'
import { captureSave, copySave, checkpointKey } from '../src/games/rowing/saves/format.ts'
import { noteFrame, LEVEL_UP_SECONDS } from '../src/games/rowing/progression/presentation.ts'

test('tree derives all and only awarded, implemented abilities with effects and ownership colors',()=>{
  assert.deepEqual(acquiredSkills(0),[])
  for(let level=1;level<=IMPLEMENTED_WEEK;level++){
    const skills=acquiredSkills(level)
    assert.deepEqual(skills.map(s=>s.week),Array.from({length:level},(_,i)=>i+1).filter(w=>![8,9,13,14,15,17,24].includes(w)))
    assert.ok(skills.every(s=>skillTitle(s)&&s.ability.usage && !('summary' in s.ability)))
  }
  assert.equal(acquiredSkills(26).length,19)
  assert.deepEqual(acquiredSkills(4).map(s=>skillTone(s.owner)),['silver','violet','woven','woven'])
})

test('margin note fades on the game clock and respects reduced motion', () => {
  assert.equal(noteFrame(0).opacity, 0)
  assert.equal(noteFrame(1.5).opacity, 1)
  assert.equal(noteFrame(LEVEL_UP_SECONDS).opacity, 0)
  for (let age=0; age<LEVEL_UP_SECONDS; age+=.02) {
    assert.equal(noteFrame(age,true).rise,0)
    assert.equal(noteFrame(age,true).ink,1)
  }
})

test('notes survive saves, dialogue interruptions and continued rowing without a second award',()=>{
  for(const age of [.7,3.05,3.7,4.1]){
    const s=createRowing(()=>.99);s.eveningSeen=true;s.effort=true
    s.couples=[];s.trafficNextAt=Infinity;s.coupleChatNextAt=Infinity
    s.progression={level:4,practiceSeconds:practiceAt(4),pending:[],presentation:{week:4,phase:'reveal',line:0,age}}
    const restored=copySave(captureSave({runId:'tree-test',startedAt:'2026-10-26T00:00:00Z'},s,480,'2026-10-26T01:00:00Z')).state
    assert.deepEqual(acquiredSkills(restored.progression.level),acquiredSkills(s.progression.level))
    assert.deepEqual(noteFrame(restored.progression.presentation.age),noteFrame(age))
    restored.daily.chat={kind:'tired',day:28,lines:[{who:'ryo',text:'我累了。'}],line:0,age:0}
    tickRowing(restored,.1,()=>.99);assert.equal(restored.progression.presentation.age,age)
    restored.daily.chat=null;assert.equal(row(restored,'shiro'),'stroke')
    for(let i=0;i<Math.ceil((LEVEL_UP_SECONDS-age)*10)+2;i++)tickRowing(restored,.1,()=>.99)
    assert.equal(restored.progression.presentation,null);assert.equal(restored.progression.level,4)
    assert.deepEqual(restored.progression.pending,[])
  }
})

test('好想回家！ plays only the supplied lines, keeping its note and restoring each speaker across saves',()=>{
  let s=createRowing(()=>.99)
  Object.assign(s,{eveningSeen:true,effort:true,minutes:1380,couples:[],trafficNextAt:1e6,coupleChatNextAt:1e6})
  s.progression={level:3,practiceSeconds:practiceAt(4)-.01,pending:[],presentation:null}
  assert.equal(row(s,'shiro'),'stroke')
  tickRowing(s,.03,()=>.99)
  assert.equal(s.progression.level,4)
  assert.equal(skillTitle(acquiredSkills(4)[3]),'好想回家！')
  assert.equal(skillTitle(acquiredSkills(5)[4]),'好想上班！')
  const lines=[
    ['shiro','了く你不觉得很奇怪吗'],
    ['ryo','这难道还需要问？？'],
    ['shiro','……'],
    ['ryo','这条河的一切都简直不能更荒谬！'],
    ['shiro','好想打车回家，就算要花掉我一个月的工资……'],
    ['ryo','说到底为什么无法靠岸啊？？？'],
    ['shiro','同感'],
  ]
  const checkpoints=new Set()
  for(const [n,[who,text]] of lines.entries()){
    assert.deepEqual(upgradeDialogue(s.progression),{who,text})
    const key=checkpointKey(s)
    assert.equal(checkpoints.has(key),false)
    checkpoints.add(key)
    tickRowing(s,.09,()=>.99)
    const saved=copySave(captureSave({runId:'skill-4',startedAt:'2026-12-24T00:00:00Z'},s,480,'2026-12-24T00:00:30Z')).state
    assert.deepEqual(saved.progression,s.progression)
    s=saved
    assert.deepEqual(upgradeDialogue(s.progression),{who,text})
    if(n===4){
      const age=s.progression.presentation.age
      s.calendar.celebration={birthday:'shiro',age:0}
      tickRowing(s,.05,()=>.99)
      assert.equal(s.progression.presentation.age,age)
      s.calendar.celebration=null
      assert.equal(row(s,'shiro'),'stroke')
    }
    for(let j=0;j<65 && s.progression.presentation?.line===n;j++)tickRowing(s,.1,()=>.99)
  }
  assert.equal(s.progression.presentation.phase,'reveal')
  assert.equal(upgradeDialogue(s.progression),undefined)
  assert.equal(noteFrame(0,false,false,true).opacity,1)
  assert.equal(noteFrame(4.4,false,true,true).opacity,1)
  for(let i=0;i<50;i++)tickRowing(s,.1,()=>.99)
  assert.equal(s.progression.presentation,null)
  assert.equal(s.progression.level,4)
  assert.deepEqual(s.progression.pending,[])
})

test('好想上班！ keeps Shiro’s line separate from the previous conversation',()=>{
  const s=createRowing()
  s.progression={level:5,practiceSeconds:practiceAt(5),pending:[5],presentation:null}
  tickRowing(s,.1)
  assert.deepEqual(upgradeDialogue(s.progression),{who:'shiro',text:'我明明只是一个职场新人，为什么要这样对我……'})
  const loaded=copySave(captureSave({runId:'skill-5',startedAt:'2026-12-24T00:00:00Z'},s,480,'2026-12-24T00:00:30Z')).state
  for(let i=0;i<50;i++)tickRowing(loaded,.1)
  assert.equal(loaded.progression.presentation.phase,'reveal')
  assert.equal(upgradeDialogue(loaded.progression),undefined)
})
