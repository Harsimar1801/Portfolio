import test from 'node:test'
import assert from 'node:assert/strict'
import { residents } from './residents.js'
import { conversation } from './residentDialogue.js'
import { drawResident } from './residentArt.js'
import { drawPlayer, playerPoses } from './playerArt.js'
import { canStandAt } from './movement.js'
import { canStandInRoom, createRoom } from './interiors.js'
import { BUILDINGS, RESUME_POINT } from './townMap.js'

test('resident patrols and assigned stations clear authored solids and entrances',()=>{
  const ids=new Set(residents.map(p=>p.id))
  assert.equal(ids.size,residents.length)
  for(const p of residents){
    const room=p.location==='town'?null:createRoom(p.location)
    const safe=room?(x,y)=>canStandInRoom(room,x,y):canStandAt
    const doors=room?[room.exit,room.spawn]:[RESUME_POINT,...BUILDINGS.map(b=>b.door)]
    let [x,y]=p.spawn
    for(const [tx,ty] of [...p.route??[],p.spawn]){
      const steps=Math.max(1,Math.ceil(Math.hypot(tx-x,ty-y)))
      for(let i=0;i<=steps;i++){
        const px=x+(tx-x)*i/steps,py=y+(ty-y)*i/steps
        assert.ok(safe(px,py),p.id+' solid')
        assert.ok(doors.every(d=>Math.hypot(px-d.x,py-d.y)>17),p.id+' doorway')
      }
      x=tx;y=ty
    }
    if(room)assert.ok(room.exhibits.every(e=>Math.hypot(e.x-x,e.y-y)>14),p.id+' exhibit approach')
  }
})

test('every resident conversation resolves its choices and provides an exit',()=>{
  for(const p of residents){
    const tree=conversation(p)
    const seen=new Set()
    function visit(id){
      if(seen.has(id))return
      seen.add(id)
      const node=tree[id]
      assert.ok(node?.text,p.id+' '+id)
      assert.ok(node.choices.some(c=>c.end))
      for(const c of node.choices){
        assert.equal([c.node,c.section,c.href,c.exhibit,c.end].filter(Boolean).length,1)
        if(c.node)visit(c.node)
        if(c.href)assert.match(c.href,/^(https:\/\/|mailto:|tel:|\/)/)
        if(c.exhibit)assert.ok(c.exhibit.id && c.exhibit.section)
      }
    }
    visit('start')
    assert.equal(seen.size,Object.keys(tree).length)
  }
})
test('native actor frames stay in bounds with stable dastar and face registration',()=>{
  const grid=()=>new Uint32Array(24*34)
  let pixels
  const p={rect(x,y,w,h,color){
    assert.ok([x,y,w,h].every(Number.isInteger) && x>=0&&y>=0&&x+w<=24&&y+h<=34)
    for(let row=y;row<y+h;row++)pixels.fill(parseInt(color.slice(1,7),16),row*24+x,row*24+x+w)
  }}
  p.oval=(x,y,w,h,c)=>p.rect(x,y,w,h,c)
  for(const dir of ['up','down','left','right']){
    let reference
    for(const pose of playerPoses){
      pixels=grid();drawPlayer(p,dir,pose)
      reference??=pixels.slice(0,24*14);assert.deepEqual(pixels.slice(0,24*14),reference)
    }
    for(const person of residents){
      reference=null
      for(const pose of person.art.cat?[0,1,-1,'sit','sleep','stretch']:[0,1,-1,'work']){
        pixels=grid();drawResident(p,person,dir,pose)
        if(person.art.wrap){reference??=pixels.slice(0,24*14);assert.deepEqual(pixels.slice(0,24*14),reference)}
      }
    }
  }
})
