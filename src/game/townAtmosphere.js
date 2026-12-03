import { LANDMARK, WORLD, riverBands, isRoadAt } from './townMap.js'
import { CLOCK_CENTER, LAMPS, PALETTES, createTownLighting } from './townLighting.js'
import { getGraphics, TIMES } from './graphicsSettings.js'

const DAY_INTERVAL = 60000
const TRANSITION = 1300
const mix = (a,b,t) => a+(b-a)*t
const wrap = (value,range) => ((value % range)+range)%range
const seeds = Array.from({length:86}, (_,i) => ({
  x: (i*173+71)%WORLD.width, y: (i*131+37)%WORLD.height,
  phase: i*2.39996, rate: 1+i%5*.13,
}))
const woodlands = [[69,265],[166,182],[208,321],[317,389],[523,312],[553,211],[52,459]]
const chimneys = [[77,44],[428,41],[445,36]]

export function createTownAtmosphere(scene, art) {
  const lighting = createTownLighting(scene)
  const river = scene.add.graphics().setDepth(-73)
  const air = scene.add.graphics().setDepth(9100)
  const monument = scene.add.graphics().setDepth(8990)
  let settings
  let time = 0
  let cycleStarted = 0
  let night = false
  let nextDraw = 0
  let waterFrame = -1
  let target
  let from
  let current
  let transitionStart = 0
  let motionWasAllowed

  function pixel(graphics, x,y,w,h,color,alpha=1) {
    graphics.fillStyle(color,alpha).fillRect(Math.round(x),Math.round(y),w,h)
  }

  function drawWater(settings, moving, high) {
    const frame = moving ? Math.floor(time/(settings.quality === 'low' ? 420 : 170)) % 4 : 0
    if (frame !== waterFrame) {
      art.water.forEach(band => band.setFrame(`water-${frame}`))
      waterFrame = frame
    }
    river.clear()
    const falls = riverBands[12]
    for(let i=0;i<10;i++) {
      const x=falls.x+4+i*4
      const y=95+(moving?Math.floor(time/32+i*3)%15:i%15)
      pixel(river,x,y,1,4+i%3,0xd1eece,.54)
      pixel(river,x-2,114+(i*3)%7,3+(i%3),1,0xaecfc5,.46)
    }
    for(let i=0;i<6;i++) {
      const y=40+wrap(i*81+(moving?time*.017:0),440)
      const band=riverBands[Math.floor(y/8)]
      if(band.bridge)continue
      pixel(river,band.x+4,y,2,2,0x8fb2a5,.48)
      pixel(river,band.x+band.w-6,y+1,3,1,0xb5c6a7,.41)
      if(i%3===0)pixel(river,band.x+band.w/2+Math.sin(y/13)*7,y+2,3,2,0xbea065,.77)
    }
    if(high && settings.lighting){
      for(const [anchor,color] of [[184,0x83dbdd],[225,0xffc77f],[312,0x7fc3d7]]){
        for(let i=0;i<10;i++){
          const y=anchor+i*3
          const band=riverBands[Math.floor(y/8)]
          if(band.bridge)continue
          const ripple=moving?Math.sin(time*.005+i*1.9):.35
          pixel(river,band.x+10+ripple*5+i*.7,y,5+i%5*2,1,color,(night?.27:.18)*(1-i/13))
        }
      }
    }
  }

  function drawClock(moving, low) {
    monument.clear()
    const {x,y}=CLOCK_CENTER
    const tick=moving?time:0
    const bob=moving&&!low ? Math.round(Math.sin(tick*.002)*3) : 0
    art.clockGem.setPosition(x-8,y-13+bob)
    if (!low) {
      for(let i=0;i<33;i++){
        const angle=i*.19
        const orbit=angle+tick*.0011
        const px=x+Math.cos(angle)*19
        const py=y+Math.sin(angle)*8+Math.cos(angle)*3
        pixel(monument,px,py,1+(i%8===0),1,i%9===0?0xfce0a1:0xaee0d8,.15+(.22*(1+Math.cos(orbit))))
      }
    }
    const dialX=x-1,dialY=LANDMARK.y+11
    const now=new Date()
    for(const [angle,length,width] of [[(now.getMinutes()/60)*Math.PI*2,7,1],[((now.getHours()%12+now.getMinutes()/60)/12)*Math.PI*2,5,2]]){
      for(let distance=0;distance<=length;distance++)pixel(monument,dialX+Math.sin(angle)*distance,dialY-Math.cos(angle)*distance,width,1,0x544151)
    }
    pixel(monument,dialX,dialY,2,2,0xd5a76b)
  }

  function drawAir(settings, moving, low, high) {
    air.clear()
    const view=scene.cameras.main.worldView
    const visible=(x,y,pad=16)=>!view.width||(x>=view.x-pad&&x<=view.right+pad&&y>=view.y-pad&&y<=view.bottom+pad)
    if(settings.weather==='rain'){
      if(!low){
        for(const [x,y,w] of [[127,226,9],[215,236,5],[305,327,7],[367,343,6],[461,264,10],[534,252,7]]){
          if (isRoadAt(x,y)) pixel(air,x,y,w,1,0xb4cccb,.22)
        }
      }
      const count=low?32:high?86:62
      for(let i=0;i<count;i++){
        const s=seeds[i]
        const x=wrap(s.x-(moving?time*.073*s.rate:0),WORLD.width)
        const y=wrap(s.y+(moving?time*.23*s.rate:0),WORLD.height)
        if(!visible(x,y))continue
        pixel(air,x,y,1,4,0xb0d2db,.52)
        pixel(air,x-1,y+4,1,2,0xb0d2db,.33)
        if(!low && i%5===0){
          const ripple=1+(Math.floor(((moving?time:0)/90+i)%5))
          const bank=riverBands[Math.floor(s.y/8)]
          const rx=i%2?bank.x+10+s.x%20:s.x
          if(!bank.bridge || i%2===0){
            pixel(air,rx-ripple,s.y,ripple*2,1,0xa9d8de,.22)
            pixel(air,rx-ripple-1,s.y-1,1,1,0xd4e5dc,.29)
          }
        }
      }
    }
    if(settings.weather==='mist'){
      for (let i=0;i<(low?3:7);i++){
        const x=wrap(i*183+(moving?time*.009:0),WORLD.width+180)-90
        const y=104+i*59
        for(let j=0;j<5;j++)pixel(air,x+j*11,y+j*2,94-j*9,6,0xbfcbd2,.045)
      }
    }
    if(!settings.particles || !moving)return
    if(high && settings.weather==='clear' && (target==='morning'||target==='afternoon')){
      // Slow broad shadows under the atmosphere. Low alpha preserves terrain detail.
      const drift=wrap(time*.004,920)-140
      air.fillStyle(0x152b47,.075).fillEllipse(Math.round(drift),175,133,42,18)
      air.fillStyle(0x152b47,.05).fillEllipse(Math.round(drift+134),411,102,33,16)
    }
    for(let i=0;i<(low?5:high?16:11);i++){
      const [cx,cy]=woodlands[i%woodlands.length]
      const seed=seeds[i]
      const x=cx+Math.cos(time*.00055*seed.rate+seed.phase)*(12+i%4*4)
      const y=cy+Math.sin(time*.0008+seed.phase)*11+(i>=7?10:-4)
      if(!visible(x,y))continue
      if(night){
        const alpha=.19+.63*((1+Math.sin(time*.002+seed.phase))/2)**2
        pixel(air,x,y,2,2,0xf5d991,alpha)
        if(high)pixel(air,x-1,y-1,4,4,0xcab977,alpha*.19)
      }else if(target==='sunset'){
        pixel(air,x,y,1,1,0xf5ce92,.38)
      }else{
        const flap=1+Math.round(Math.abs(Math.sin(time*.014+seed.phase))*2)
        pixel(air,x-flap,y-1,flap,2,i%2?0xf8d09c:0xcfb9e6,.7)
        pixel(air,x+1,y-1,flap,2,i%2?0xf8d09c:0xcfb9e6,.7)
        pixel(air,x,y,1,2,0x6d6177,.78)
      }
    }
    if(!low)chimneys.forEach(([x,y],i)=>{
      if(!visible(x,y,35))return
      for(let j=0;j<4;j++){
        const rise=wrap(time*.009+j*8+i*19,31)
        const drift=rise*.4+Math.sin(rise*.24+i)*2
        const w=3+Math.floor(rise/7)
        pixel(air,x+drift,y-rise,w,2+j%2,0xced1d2,.26*(1-rise/33))
      }
    })
    const leafAge=wrap(time,12300)
    if(!low && leafAge<4500){
      const x=370+leafAge*.009,y=105+leafAge*.016
      if(visible(x,y))pixel(air,x,y,3,2,0xb7ad72,.75)
    }
    for(let i=0;i<(low?2:5);i++){
      const step=wrap(time*.012+i*11,44), x=CLOCK_CENTER.x+Math.sin(time*.001+i*2)*19
      pixel(air,x,CLOCK_CENTER.y+19-step,1+(i===0),1,0xb7e9d4,(1-step/44)*.62)
    }
  }

  return {
    get timeOfDay(){return target},
    update(delta, systemReduced) {
      time += Math.min(delta,50)
      const next = getGraphics()
      if (next.time !== settings?.time || next.cycle !== settings?.cycle) cycleStarted = time
      const moving = !next.reducedMotion && !systemReduced
      const low = next.quality === 'low'
      const high = next.quality === 'high'
      const index = TIMES.indexOf(next.time)
      const preset = TIMES[(index+(next.cycle ? Math.floor((time-cycleStarted)/DAY_INTERVAL) : 0)) % TIMES.length]
      if(preset!==target) {
        target=preset
        from=current ?? PALETTES[target]
        transitionStart=time
      }
      const blend = moving ? Math.min(1,(time-transitionStart)/TRANSITION) : 1
      const t = blend*blend*(3-2*blend)
      current = { ambient: from.ambient.map((channel,i)=>mix(channel,PALETTES[target].ambient[i],t)),
        power: mix(from.power,PALETTES[target].power,t), shade: mix(from.shade,PALETTES[target].shade,t) }
      night = target==='night'
      lighting.shadow(scene.player)
      if (next===settings && moving===motionWasAllowed && time<nextDraw) return
      settings=next
      motionWasAllowed=moving
      nextDraw=time+(low?85:high?32:50)
      lighting.draw(current,settings,time,moving)
      drawWater(settings,moving,high)
      drawAir(settings,moving,low,high)
      drawClock(moving,low)
      art.breeze.forEach(({sprite,x,y,i,tree})=>{
        const offset = moving && (!low || !tree) ? Math.round(Math.sin(time*.0015 + i*2.13)) : 0
        sprite.setPosition(x+offset,y)
      })
      for(const [id,sprite] of scene.crystalSprites) {
        const bob=moving&&!low ? Math.round(Math.sin(time*.003+id.length)*2):0
        sprite.y=sprite.getData('restY')+bob
      }
    },
  }
}
