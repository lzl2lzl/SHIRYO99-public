import test from 'node:test'
import assert from 'node:assert/strict'
import { acquiredSkills, skillTone, skillTitle, IMPLEMENTED_WEEK, practiceAt } from '../src/games/rowing/progression/catalog.ts'
import { createRowing, tickRowing, row } from '../src/games/rowing/model.ts'
import { captureSave, copySave } from '../src/games/rowing/saves/format.ts'
import { noteFrame, LEVEL_UP_SECONDS } from '../src/games/rowing/progression/presentation.ts'

test('tree derives all and only awarded, implemented abilities with effects and ownership colors',()=>{
  assert.deepEqual(acquiredSkills(0),[])
  for(let level=1;level<=IMPLEMENTED_WEEK;level++){
    const skills=acquiredSkills(level)
    assert.deepEqual(skills.map(s=>s.week),Array.from({length:level},(_,i)=>i+1))
    assert.ok(skills.every(s=>skillTitle(s)&&s.ability.summary&&s.ability.usage))
  }
  assert.equal(acquiredSkills(26).length,IMPLEMENTED_WEEK)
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
