import test from 'node:test'
import assert from 'node:assert/strict'
import { advance, progress, restoreJourney, recordFacts } from './journey.js'
import { createRoom } from '../game/interiors.js'
import { CRYSTALS } from '../game/townMap.js'

test('exploration works before introductions and duplicate records give no extra XP',()=>{
  let facts=advance([],['clock','room:skills'])
  const [first,second]=createRoom('skills').exhibits
  facts=advance(facts,recordFacts(first))
  assert.equal(advance(facts,recordFacts(first)),facts)
  assert.equal(progress(facts).xp,0)
  facts=advance(facts,recordFacts(second))
  assert.equal(progress(facts).level.number,2)
  assert.equal(progress(facts).xp,150)
  assert.equal(progress(facts).finished,false)
})

test('real portfolio exhibits and a fresh clock visit complete seven chapters without crystals',()=>{
  let facts=[]
  for(const section of ['projects','about','contact','achievements','skills']){
    facts=advance(facts,['room:'+section])
    for(const station of createRoom(section).exhibits){
      facts=advance(facts,recordFacts(station))
      for(const entry of station.records??[])facts=advance(facts,recordFacts(entry))
    }
    if(section==='projects')assert.equal(progress(facts).xp,200)
    if(section==='contact')assert.equal(progress(facts).level.number,3)
    if(section==='skills')assert.equal(progress(facts).level.number,4)
  }
  facts=advance(facts,['clock','talk:guide'])
  assert.equal(progress(facts).entries[0].status,'Active')
  facts=advance(facts,['intro'])
  assert.equal(progress(facts).xp,700)
  assert.equal(progress(facts).finished,false)
  facts=advance(facts,['clock'])
  const result=progress(restoreJourney({version:2,facts}))
  assert.equal(result.xp,1000)
  assert.equal(result.level.title,'Developer Legend')
  assert.equal(result.completed.length,7)
  assert.equal(result.badges.length,7)
  assert.equal(advance(facts,['clock','intro']),facts)
})

test('migration keeps valid crystals, rejects invalid saves and derives rewards from evidence',()=>{
  for(const bad of [null,{},42,{version:99,facts:['intro']},{version:2,facts:'bad'}])
    assert.deepEqual(restoreJourney(bad),[])
  const ids=CRYSTALS.map(c=>c.id)
  const facts=restoreJourney({version:1,collected:[...ids,...ids,'bad'],facts:['return','unknown'],xp:9999})
  assert.deepEqual(progress(facts).collected,ids)
  assert.deepEqual(progress(facts).badges,['Crystal Keeper'])
  assert.equal(progress(facts).xp,0)
  assert.equal(facts.includes('return'),false)
})
