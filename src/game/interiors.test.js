import test from 'node:test'
import assert from 'node:assert/strict'
import { canStandInRoom,createRoom,moveInRoom,nearbyExhibit,roomExhibits } from './interiors.js'
import { roomLayouts } from './roomLayouts.js'

for (const section of Object.keys(roomLayouts)) {
  test(section + ' has walkable approaches, blocked furniture and a reachable exit', () => {
    const room=createRoom(section), visited=new Set(), queue=[room.spawn], seen=new Set()
    let reachedExit=false
    for(let i=0;i<queue.length;i++) {
      const p=queue[i]
      const near=nearbyExhibit(room,p)
      if(near) seen.add(near.id)
      if(Math.hypot(p.x-room.exit.x,p.y-room.exit.y)<12) reachedExit=true
      for(const [dx,dy] of [[4,0],[-4,0],[0,4],[0,-4]]) {
        const next=moveInRoom(room,p,dx,dy), key=next.x+','+next.y
        if(!visited.has(key)) { visited.add(key);queue.push(next) }
      }
    }
    assert.ok(reachedExit)
    assert.ok(canStandInRoom(room,room.spawn.x,room.spawn.y))
    assert.equal(nearbyExhibit(room,room.spawn),undefined)
    for(const station of room.exhibits) {
      assert.ok(seen.has(station.id),station.id+' unreachable')
      assert.ok(canStandInRoom(room,station.x,station.y),station.id+' obstructed')
    }
    for(const [x,y,w,h] of room.layout.obstacles) assert.equal(canStandInRoom(room,x+w/2,y+h/2),false)
    const presented=room.exhibits.flatMap(e=>e.records??[e]).map(e=>e.id)
    for(const record of roomExhibits(section)) assert.ok(presented.includes(record.id),record.id+' omitted')
  })
}
test('new project records automatically appear on the folio workbench',()=>{
  const projects=Array.from({length:12},(_,i)=>({id:'qa-'+i,title:'Test '+i,technologies:[]}))
  const room=createRoom('projects',{projects})
  assert.equal(room.width,320)
  assert.deepEqual(room.exhibits.flatMap(e=>e.records??[e]).map(e=>e.project),projects)
})
test('skill branches use documented stack entries and preserve project status',()=>{
  const groups=roomExhibits('skills')
  const react=groups.flatMap(g=>g.skills??[]).find(s=>s.name==='React.js')
  assert.ok(react.projects.some(p=>p.id==='deployx'&&p.status==='IN DEVELOPMENT'))
  assert.deepEqual(roomExhibits('skills',{skills:[{id:'x',name:'Test',category:'New branch'}]})[0].skills[0].projects,[])
})
test('post office stations expose the supplied contact methods',()=>{
  const room=createRoom('contact')
  const station=id=>room.exhibits.find(e=>e.id==='contact:'+id)
  assert.match(station('email').links[0].url,/^mailto:/)
  assert.match(station('phone').links[0].url,/^tel:/)
  assert.match(station('linkedin').links[0].url,/^https:\/\/www.linkedin.com\//)
  assert.equal(station('github'),undefined)
})
