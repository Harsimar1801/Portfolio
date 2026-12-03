import { BUILDINGS, LANDMARK, WORLD } from './townMap.js'

export const LAMPS = [[113,246],[215,308],[413,310],[548,235],[260,477],[490,477]]
export const CLOCK_CENTER = { x: LANDMARK.x + 36, y: LANDMARK.y - 20 }

export const PALETTES = {
  morning: { ambient: [1,.96,.83], power: .31, shade: .18 },
  afternoon: { ambient: [.96,1,.96], power: .13, shade: .17 },
  sunset: { ambient: [.81,.72,.84], power: .87, shade: .23 },
  night: { ambient: [.49,.59,.76], power: 1.22, shade: .12 },
}
const WARM = [255,191,86]
const CYAN = [111,213,255]
const identities = {
  about: [WARM,WARM],
  skills: [[108,206,243],[98,150,255]],
  projects: [[255,174,96],[177,127,235]],
  achievements: [[255,213,130],[255,192,95]],
  contact: [[250,197,116],[106,209,204]],
}
const lights = [
  ...BUILDINGS.flatMap(b => {
    const [window, door] = identities[b.id]
    return [
      [b.x+27,b.y+64,27,32,window,.52],
      [b.x+b.w-27,b.y+64,25,32,window,.50],
      [b.door.x,b.door.y-3,38,29,door,.90],
    ]
  }),
  [336,285,65,40,CYAN,.73],
  [336,247,30,33,WARM,.57],
  [CLOCK_CENTER.x,CLOCK_CENTER.y,30,27,CYAN,.72],
  [278,80,35,19,CYAN,.41],
]

function lightStamp(rgb) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 48
  const ctx = canvas.getContext('2d')
  const gradient = ctx.createRadialGradient(24,24,0,24,24,24)
  for (const [offset,alpha] of [[0,.88],[.27,.56],[.51,.29],[.76,.10],[1,0]]) {
    gradient.addColorStop(offset,`rgba(${rgb.join(',')},${alpha})`)
  }
  ctx.fillStyle = gradient
  ctx.fillRect(0,0,48,48)
  return canvas
}

const LIGHT_MAP = 'town-surface-light'
const SAMPLE = 2

export function createTownLighting(scene) {
  const texture = scene.textures.createCanvas(LIGHT_MAP,WORLD.width/SAMPLE,WORLD.height/SAMPLE)
  const ctx = texture.context
  // A single world-space multiplier shades the real pixels of every surface and
  // the avatar. Signs draw afterward. Lamps restore their own wavelengths.
  scene.add.image(0,0,LIGHT_MAP).setOrigin(0).setScale(SAMPLE).setDepth(9000).setBlendMode(2)
  const stamps = new Map()
  function stamp(color) {
    const key = color.join(',')
    if (!stamps.has(key)) stamps.set(key,lightStamp(color))
    return stamps.get(key)
  }

  const playerShadow = scene.add.ellipse(0,0,18,7,0x101e30,.48)
  let previousKey
  let nextRefresh = 0
  scene.events.once('shutdown', () => {
    if (scene.textures.exists(LIGHT_MAP)) scene.textures.remove(LIGHT_MAP)
  })

  return {
    shadow(player) {
      playerShadow.setPosition(Math.round(player.x)+3,Math.round(player.y)+1).setDepth(player.y+4)
    },
    draw(preset, settings, time, motion) {
      const low = settings.quality === 'low'
      const dynamic = settings.lighting && !low
      const refresh = dynamic && motion ? Math.floor(time / (settings.quality === 'high' ? 90 : 145)) : 0
      const ambient = preset.ambient.map((channel,i) => Math.round(255*channel*(settings.weather==='rain' ? [.91,.94,.995][i] : 1)))
      const key = [refresh, ...ambient, Math.round(preset.power*80), settings.quality, dynamic, settings.weather, motion, scene.crystalSprites.size].join('/')
      if (key === previousKey || time < nextRefresh) return
      previousKey = key
      nextRefresh = time+45
      ctx.globalCompositeOperation = 'copy'
      ctx.fillStyle = `rgb(${ambient.join(',')})`
      ctx.fillRect(0,0,texture.width,texture.height)
      // Diagonal color wash suggests the remaining light above the north-west ridge.
      ctx.globalCompositeOperation = 'source-over'
      const wash = ctx.createLinearGradient(0,0,texture.width,texture.height)
      wash.addColorStop(0,`rgba(255,218,171,${preset.shade})`)
      wash.addColorStop(.48,'rgba(220,215,228,0)')
      wash.addColorStop(1,`rgba(84,97,154,${preset.shade})`)
      ctx.fillStyle=wash
      ctx.fillRect(0,0,texture.width,texture.height)
      if (dynamic) {
        ctx.globalCompositeOperation = 'lighter'
        const paint = ([x,y,rx,ry,color,power]) => {
          ctx.globalAlpha = Math.min(1,power*preset.power)
          ctx.drawImage(stamp(color),(x-rx)/SAMPLE,(y-ry)/SAMPLE,rx,ry)
        }
        lights.forEach(paint)
        LAMPS.forEach(([x,y],i) => {
          const flicker = motion ? 1 + .07*Math.sin(time/119+i*2) + .04*Math.sin(time/233+i) : 1
          paint([x,y-7,49,49,WARM,.82*flicker])
        })
        if (settings.quality === 'high') {
          paint([548,235,74,36,[246,163,79],.17])
          paint([570,174,47,21,[114,196,226],.17])
        }
        // Pickups remain readable even in darker pockets.
        for (const sprite of scene.crystalSprites.values()) paint([sprite.x,sprite.y,18,15,CYAN,.55])
        ctx.globalAlpha = 1
      }
      texture.refresh()
    },
  }
}
