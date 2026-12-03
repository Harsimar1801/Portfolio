import { getGraphics } from './graphicsSettings.js'
import { residents } from './residents.js'
import { drawResident } from './residentArt.js'
import { painter } from './townArt.js'
import { canStandAt } from './movement.js'
import { canStandInRoom } from './interiors.js'

const atlasKey='town-residents'
const directions=['down','up','left','right']
export function facingToward(dx,dy) {
  return Math.abs(dx)>Math.abs(dy) ? (dx<0?'left':'right') : (dy<0?'up':'down')
}
export function targetScore(player, facing, point) {
  const dx=point.x-player.x,dy=point.y-player.y
  const forward={up:-dy,down:dy,left:-dx,right:dx}[facing]
  return Math.hypot(dx,dy) + (forward<0 ? 6 : 0)
}
function createAtlas(scene) {
  if(scene.textures.exists(atlasKey))return
  const poses=[0,1,-1,'work','sit','sleep','stretch']
  const atlas=scene.textures.createCanvas(atlasKey,24*directions.length*poses.length,34*residents.length)
  residents.forEach((person,row)=>directions.forEach((direction,col)=>poses.forEach((pose,i)=>{
    const x=(col*poses.length+i)*24,y=row*34, ctx=atlas.context
    if(!person.art.cat && i>3)return
    ctx.save();ctx.translate(x,y);drawResident(painter(ctx),person,direction,pose);ctx.restore()
    atlas.add([person.id,direction,pose].join('/'),0,x,y,24,34)
  })))
  atlas.refresh()
}

export function createResidents(scene, location) {
  createAtlas(scene)
  const actors=residents.filter(person=>person.location===location).map(person=>{
    const [x,y]=person.spawn
    const sprite=scene.add.image(x,y,atlasKey,[person.id,person.facing,0].join('/')).setOrigin(.5,29/34).setDepth(y+5)
    const actor={person,sprite,x,y,facing:person.facing,phase:0,distance:0,index:0,wait:1000,state:'idle',trail:[],socialCycle:-1}
    sprite.setInteractive({pixelPerfect:true,alphaTolerance:200,useHandCursor:true})
    sprite.on('pointerdown',pointer=>{if(pointer.button===0)scene.talkTo(actor)})
    return actor
  })
  const indicator=scene.add.text(0,0,'···',{fontFamily:'monospace',fontStyle:'bold',fontSize:'10px',color:'#ffe3ac',backgroundColor:'#223044',padding:{x:2,y:0}}).setOrigin(.5,1).setVisible(false)
  const safe=(x,y)=>scene.room?canStandInRoom(scene.room,x,y):canStandAt(x,y)
  function render(a,pose=0) {
    const frame=[a.person.id,a.facing,pose].join('/')
    if(a.sprite.frame.name!==frame)a.sprite.setFrame(frame)
    if(a.sprite.x!==Math.round(a.x)||a.sprite.y!==Math.round(a.y))a.sprite.setPosition(Math.round(a.x),Math.round(a.y))
    if(a.sprite.depth!==a.y+5)a.sprite.setDepth(a.y+5)
  }
  function overlaps(point,a) {
    const box=a.person.footprint
    return box && Math.abs(point.x-a.x)<box[0]/2+6 && Math.abs(point.y-a.y)<box[1]/2+4
  }
  function advance(a,x,y,dt) {
    const dx=x-a.x,dy=y-a.y,len=Math.hypot(dx,dy)
    if(len<.4)return 'arrived'
    const step=Math.min(len,a.person.speed*dt/1000)
    const next={x:a.x+dx/len*step,y:a.y+dy/len*step}
    if(!safe(next.x,next.y) || overlaps(scene.player,{...a,...next}) ||
      actors.some(other=>other!==a&&overlaps(next,other)))return 'blocked'
    Object.assign(a,next)
    a.facing=facingToward(dx,dy)
    a.distance+=step
    return step===len?'arrived':'walking'
  }
  // The cat retraces short pursuit segments before resuming its safe authored route.
  function catVisit(a,dt,shelter) {
    const cycle=Math.floor(a.phase/15000),p=scene.player
    const distance=Math.hypot(a.x-p.x,a.y-p.y)
    if(!shelter && cycle>a.socialCycle && distance>13 && distance<38 && !a.trail.length){
      a.socialCycle=cycle;a.followUntil=a.phase+1400;a.trail.push([a.x,a.y])
    }
    if(a.followUntil>a.phase && !shelter && distance>12){
      const last=a.trail.at(-1)
      if(Math.hypot(last[0]-a.x,last[1]-a.y)>3)a.trail.push([a.x,a.y])
      if(advance(a,p.x,p.y,dt)!=='blocked'){a.state='following';return true}
    }
    if(a.trail.length){
      a.followUntil=0
      const [x,y]=a.trail.at(-1)
      if(advance(a,x,y,dt)==='arrived')a.trail.pop()
      a.state='returning';return true
    }
    return false
  }
  return {
    actors,
    allows(from,to) {
      return !actors.some(a=>overlaps(to,a) && (!overlaps(from,a) || Math.hypot(from.x-a.x,from.y-a.y)>Math.hypot(to.x-a.x,to.y-a.y)))
    },
    nearest(player,facing,limit=Infinity) {
      let best=null
      for(const a of actors) {
        if(Math.hypot(player.x-a.x,player.y-a.y)>a.person.radius)continue
        const score=targetScore(player,facing,a)
        if(score<limit){best=a;limit=score}
      }
      return best
    },
    mark(a,quest) {
      indicator.setText(quest?' ! ':'···')
      indicator.setVisible(Boolean(a))
      if(a)indicator.setPosition(a.sprite.x,a.sprite.y-30).setDepth(a.y+6)
    },
    greet(a) {
      a.facing=facingToward(scene.player.x-a.x,scene.player.y-a.y);a.state='interacting';render(a)
      indicator.setVisible(false)
    },
    tick(delta,reduced) {
      const settings=getGraphics()
      const resting=settings.weather==='rain'||scene.atmosphere?.timeOfDay==='night'
      for(const a of actors) {
        const view=scene.cameras.main.worldView
        if(a.x<view.left-48||a.x>view.right+48||a.y<view.top-48||a.y>view.bottom+48)continue
        const dt=Math.min(delta,40)
        a.phase+=dt
        const {route,art,shelter}=a.person
        const atShelter=resting && shelter && Math.hypot(a.x-shelter[0],a.y-shelter[1])<.5
        let pose=0
        if(art.cat && catVisit(a,dt,resting)){
          pose=[0,1,0,-1][Math.floor(a.distance/4)%4]
        } else if(route && !atShelter && a.wait<=0) {
          const [x,y]=route[a.index]
          const result=advance(a,x,y,dt)
          a.state=result==='walking'?'walking':'waiting'
          if(result==='arrived'){a.index=(a.index+1)%route.length;a.wait=art.cat?2600:1600}
          if(result==='blocked')a.wait=250
          pose=[0,1,0,-1][Math.floor(a.distance/4)%4]
        } else {
          a.wait-=dt
          const beat=Math.floor(a.phase/1500)%6
          a.state=atShelter?'sheltering':beat===3?'looking':'idle'
          if(art.cat) {
            pose=atShelter?'sleep':beat===3?'stretch':beat===5?'sleep':'sit'
            if(Math.hypot(scene.player.x-a.x,scene.player.y-a.y)<30)a.facing=facingToward(scene.player.x-a.x,scene.player.y-a.y)
          } else if(beat===3){a.facing=a.person.look??a.person.facing;pose='work'}
          else if(beat===0)a.facing=a.person.facing
        }
        render(a,reduced && typeof pose==='number'?0:pose)
      }
    },
    destroy(){indicator.destroy();actors.forEach(a=>a.sprite.destroy())}
  }
}
