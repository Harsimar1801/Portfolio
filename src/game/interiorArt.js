import labAtlas from '../assets/lab-items.png'
import developerPortrait from '../assets/harsimar-portrait.png'
import { drawLab } from './labArt.js'
import { drawFurnishedRoom } from './furnishedArt.js'
const urls = import.meta.glob('../assets/room-items/*.png', { eager:true, query:'?url', import:'default' })

// Keep textures for repeat visits. Pending decodes belong to one Phaser game.
const loading = new WeakMap()
function loadRoomAtlas(scene, section) {
  return loadTexture(scene, 'interior-' + section, section === 'skills' ? labAtlas : urls['../assets/room-items/' + section + '.png'])
}

function loadTexture(scene, key, url) {
  const textures = scene.textures
  if (textures.exists(key)) return Promise.resolve(key)
  if (!loading.has(textures)) loading.set(textures,new Map())
  const pending = loading.get(textures)
  if (!pending.has(key)) {
    const image = new Image()
    image.src = url
    pending.set(key,image.decode().then(() => {
      if (!textures.list) throw new Error('Game closed')
      textures.addImage(key,image)
      return key
    }).finally(() => pending.delete(key)))
  }
  return pending.get(key)
}

const portraitWall = [236, 6, 34, 37]

function hangPortrait(scene, key, add) {
  const [x,y,w,h] = portraitWall
  const frame = add(scene.add.graphics().setDepth(6))
  frame.fillStyle(0x342a36).fillRect(x + 2,y + 3,w,h)
  frame.fillStyle(0x4b302a).fillRect(x,y,w,h)
  frame.fillStyle(0xc79a62).fillRect(x + 1,y + 1,w - 2,h - 2)
  frame.fillStyle(0x745041).fillRect(x + 2,y + 2,w - 4,h - 4)
  frame.fillStyle(0x253146).fillRect(x + 4,y + 4,w - 8,h - 8)
  const portrait = add(scene.add.image(x + w / 2,y + h / 2,key).setDepth(7))
  portrait.setScale(Math.min((w - 8) / portrait.width,(h - 8) / portrait.height))
}

export function drawInterior(scene,room,inspect,exit,onReady,onError) {
  const objects = [], frames = []
  const add = object => { objects.push(object); return object }
  let alive = true, nearest, hovered, effects, tooltip, lastFrame = -1
  const { light, lights } = room.layout
  const surround = add(scene.add.graphics().setDepth(-6))
  function highlight() {
    for (const frame of frames) frame.marker.setTint(frame.entry === (hovered ?? nearest) ? 0xffce83 : light)
    if (!tooltip) return
    const entry = hovered ?? nearest
    tooltip.setVisible(Boolean(entry))
    if (entry) {
      tooltip.setText(entry.stationTitle)
      const [x,y,w,h] = entry.rect, half = tooltip.width / 2
      tooltip.setPosition(Math.round(Math.max(half+3,Math.min(room.width-half-3,x+w/2))),y+h+3)
    }
  }
  function zone(rect, select, entry) {
    const [x,y,w,h] = rect
    const target = add(scene.add.zone(x,y,w,h).setOrigin(0).setDepth(600).setInteractive({useHandCursor:true}))
    target.on('pointerdown',pointer => { if (pointer.button === 0) select() })
    target.on('pointerover',() => { hovered = entry; highlight() })
    target.on('pointerout',() => { hovered = null; highlight() })
  }
  const message = add(scene.add.text(240,145,'Opening ' + room.title + '…',{fontFamily:'monospace',fontSize:'12px',color:'#bed4d3'}).setOrigin(.5))
  loadRoomAtlas(scene,room.section).then(key => {
    if (!alive || !scene.sys.isActive()) return
    message.setVisible(false)
    if (room.section === 'skills') drawLab(scene,key,add)
    else drawFurnishedRoom(scene,room,key,add)
    for (const entry of room.exhibits) {
      const [x,y,w,h] = entry.rect
      // A small enamel diamond stays legible against both brass and steel.
      const marker = add(scene.add.text(Math.round(x+w/2),Math.round(y+h-6),'◆',{resolution:3,fontFamily:'monospace',fontSize:'10px',color:'#fff',stroke:'#112533',strokeThickness:2}).setOrigin(.5).setDepth(501))
      frames.push({entry,marker})
      zone(entry.rect,() => inspect(entry),entry)
    }
    const portraitExhibit = room.exhibits.find(entry => entry.id === 'profile:portrait')
    if (portraitExhibit) {
      loadTexture(scene,'developer-portrait',developerPortrait).then(key => {
        if (!alive || !scene.sys.isActive()) return
        hangPortrait(scene,key,add)
        zone(portraitWall,() => inspect(portraitExhibit),portraitExhibit)
      }).catch(() => { /* The existing profile exhibit remains available at the shelf. */ })
    }
    tooltip = add(scene.add.text(0,0,'',{resolution:3,fontFamily:'monospace',fontSize:'10px',color:'#f4dcac',backgroundColor:'#142634',padding:{x:4,y:2}}).setOrigin(.5,0).setDepth(550))
    highlight()
    const signY=room.exit.y-47
    add(scene.add.text(room.exit.x,signY,'EXIT',{resolution:3,fontFamily:'monospace',fontStyle:'bold',fontSize:'8px',color:'#f4dcac',backgroundColor:'#152539',padding:{x:3,y:1}}).setOrigin(.5).setDepth(502))
    zone([room.exit.x-28,signY-6,56,room.exit.y-signY+17],exit)
    effects = add(scene.add.graphics().setDepth(490))
    onReady()
  }).catch(() => { if (alive) onError() })
  return {
    frame({ x, y, width, height }) {
      surround.clear()
      surround.fillStyle(0x202c3b).fillRect(x - 1, y - 1, width + 2, height + 2)
      // Recessed wall panels fill the space beyond the walkable room.
      for (let panelX = Math.floor(x / 32) * 32; panelX < x + width; panelX += 32) {
        surround.fillStyle(0x1a2534).fillRect(panelX, y, 2, height)
        surround.fillStyle(0x2b3848).fillRect(panelX + 2, y, 1, height)
      }
      surround.fillStyle(0x101a27).fillRect(-4, -4, room.width + 8, room.height + 8)
      surround.lineStyle(1, light, 0.28).strokeRect(-3, -3, room.width + 6, room.height + 6)
    },
    select(entry) { if (nearest !== entry) { nearest = entry; highlight() } },
    animate(time,settings,still) {
      if (!effects) return
      const active = settings.lighting && !still && settings.quality !== 'low'
      effects.setVisible(active)
      const frame = Math.floor(time/120)
      if (!active || frame === lastFrame) return
      lastFrame = frame
      effects.clear()
      lights.forEach(([x,y],i) => {
        const phase = time/950 + i*2.3, pulse = (Math.sin(phase)+1)/2
        effects.fillStyle(light,0.18+pulse*0.33).fillRect(x,y,3,1)
        if (settings.particles && settings.quality === 'high') effects.fillStyle(light,pulse*.6).fillRect(x+2,y-2-Math.floor(time/550+i)%6,1,1)
      })
      if (room.section === 'skills') {
        const y = 120 - frame%12
        effects.fillStyle(light,.5).fillRect(171,y,1,1).fillRect(173,y+3,1,1)
      }
      if (room.layout.dial) {
        const [x,y,r] = room.layout.dial, angle = Math.floor(time/600)*Math.PI/30
        effects.lineStyle(1,light,.8).lineBetween(x,y,x+Math.round(r*Math.sin(angle)),y-Math.round(r*Math.cos(angle)))
      }
    },
    destroy() { alive = false; for (const object of objects) object.destroy() },
  }
}
