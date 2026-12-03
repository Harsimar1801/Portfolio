import { CLOCK_CENTER, LAMPS } from './townLighting.js'
import { roof, clockTower } from './townArchitecture.js'
import { drawGround, drawRiver } from './townLandscape.js'
import { phoneSign } from './townSigns.js'
import { drawPlayer, playerPoses } from './playerArt.js'
import { BUILDINGS, FENCES, LANDMARK, TREES, FURNISHINGS, riverBands } from './townMap.js'

// Original artwork, authored in logical pixels. The atlas is shared by all town sprites.
// Terrain variation is deterministic decoration of the existing map, not world generation.
export const TOWN_ATLAS = 'original-town-atlas'
const INK = '#172338'
const GLYPHS = {
  A: ['01110','10001','10001','11111','10001','10001','10001'], B: ['11110','10001','10001','11110','10001','10001','11110'],
  C: ['01111','10000','10000','10000','10000','10000','01111'], D: ['11110','10001','10001','10001','10001','10001','11110'],
  E: ['11111','10000','10000','11110','10000','10000','11111'], F: ['11111','10000','10000','11110','10000','10000','10000'],
  G: ['01111','10000','10000','10111','10001','10001','01111'], H: ['10001','10001','10001','11111','10001','10001','10001'],
  I: ['11111','00100','00100','00100','00100','00100','11111'], J: ['00111','00010','00010','00010','10010','10010','01100'],
  K: ['10001','10010','10100','11000','10100','10010','10001'], L: ['10000','10000','10000','10000','10000','10000','11111'],
  M: ['10001','11011','10101','10101','10001','10001','10001'], N: ['10001','11001','11001','10101','10011','10011','10001'],
  O: ['01110','10001','10001','10001','10001','10001','01110'], P: ['11110','10001','10001','11110','10000','10000','10000'],
  Q: ['01110','10001','10001','10001','10101','10010','01101'], R: ['11110','10001','10001','11110','10100','10010','10001'],
  S: ['01111','10000','10000','01110','00001','00001','11110'], T: ['11111','00100','00100','00100','00100','00100','00100'],
  U: ['10001','10001','10001','10001','10001','10001','01110'], V: ['10001','10001','10001','10001','10001','01010','00100'],
  W: ['10001','10001','10001','10101','10101','10101','01010'], X: ['10001','10001','01010','00100','01010','10001','10001'],
  Y: ['10001','10001','01010','00100','00100','00100','00100'], Z: ['11111','00001','00010','00100','01000','10000','11111'],
}

export function painter(context) {
  const rect = (x, y, w, h, color) => { context.fillStyle = color; context.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)) }
  // Scanline polygons have staircase edges, with no antialiased half-pixels.
  const polygon = (points, color) => {
    const top = Math.min(...points.map((p) => p[1])), bottom = Math.max(...points.map((p) => p[1]))
    for (let y = top; y < bottom; y++) {
      const intersections = []
      for (let i = 0; i < points.length; i++) {
        const a = points[i], b = points[(i + 1) % points.length]
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) intersections.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]))
      }
      intersections.sort((a, b) => a - b)
      for (let i = 0; i < intersections.length; i += 2) rect(Math.ceil(intersections[i]), y, Math.ceil(intersections[i + 1]) - Math.ceil(intersections[i]), 1, color)
    }
  }
  const text = (value, x, y, color) => {
    for (const [index, letter] of [...value].entries()) GLYPHS[letter]?.forEach((row, yy) => [...row].forEach((pixel, xx) => { if (pixel === '1') rect(x + index * 6 + xx, y + yy, 1, 1, color) }))
  }
  const oval = (x, y, w, h, color) => {
    for (let row = 0; row < h; row++) {
      const inset = Math.round(w / 2 * (1 - Math.sqrt(Math.max(0, 1 - ((row + .5 - h / 2) / (h / 2)) ** 2))))
      rect(x + inset, y + row, w - inset * 2, 1, color)
    }
  }
  return { rect, polygon, text, oval }
}

const architecture = {
  house: { roof: '#a45b52', light: '#d18b69', dark: '#693b4a', wall: '#d3b48a', shade: '#a17f71', trim: '#e8c99a' },
  lab: { roof: '#3f6687', light: '#83b4c1', dark: '#2c3c60', wall: '#afbec9', shade: '#77899e', trim: '#d5ded1' },
  hq: { roof: '#796393', light: '#b19cc4', dark: '#493c66', wall: '#c2b4ba', shade: '#8a7d98', trim: '#ead7bd' },
  hall: { roof: '#99664d', light: '#d5a06a', dark: '#613b4b', wall: '#d7c093', shade: '#a38e76', trim: '#f0dca9' },
  comms: { roof: '#3e7c83', light: '#84bcb1', dark: '#30485f', wall: '#b3b9b1', shade: '#788d91', trim: '#e0cfad' },
}

function buildingArt(p, b) {
  const { rect: r, polygon: poly } = p
  const colors = architecture[b.kind], x = 12, y = 30, w = b.w, h = b.h
  r(x - 2,y + 25,w + 4,h - 20,INK)
  r(x,y + 26,w,h - 26,colors.shade)
  r(x + 5,y + 29,w - 11,h - 31,colors.wall)
  r(x+5,y+26,w-11,14,colors.shade)
  r(x+w-12,y+36,7,h-40,colors.shade)
  for (let yy=y+48; yy<y+h-4; yy+=9) {
    r(x+7,yy,w-19,1,colors.shade)
    for(let xx=x+9+((yy-y)%2)*8;xx<x+w-16;xx+=19){
      r(xx,yy+1,1,7,colors.shade)
      r(xx+1,yy+1,3,1,colors.trim)
    }
  }
  r(x - 2,y + h - 5,w + 4,5,'#7d777d')
  r(x - 3,y + h,w + 6,3,'#bbab91')
  roof(p,b,colors)
  // Illuminated windows, shutters, window boxes, and a recessed entrance.
  for (const wx of [x + 18,x + w - 36]) {
    if(b.kind === 'lab'){
      poly([[wx-5,y+52],[wx,y+47],[wx+20,y+47],[wx+24,y+51],[wx+24,y+70],[wx-5,y+70]],INK)
      r(wx-2,y+52,23,15,'#3c646f');r(wx,y+53,18,9,'#7aaea9')
      for(let i=0;i<4;i++)r(wx+2+4*i,y+54,2,4+i%3,'#b3d6c6')
      r(wx-2,y+66,23,2,'#93a6ad');r(wx+1,y+76,14,2,'#758598')
      continue
    }
    if(b.kind === 'hq'){
      r(wx-3,y+48,24,26,'#594550')
      for(let i=0;i<3;i++)for(let j=0;j<3;j++) {
        r(wx-1+i*7,y+50+j*7,6,6,(i+j)%3?'#bc925e':'#eac48c')
      }
      r(wx-4,y+73,26,3,'#bd8c68')
      continue
    }
    r(wx - 3,y + 48,24,24,colors.dark); r(wx,y + 50,18,19,'#8b674f')
    r(wx + 2,y + 51,14,15,'#e6ad68'); r(wx + 3,y + 52,6,8,'#ffe0a0')
    r(wx + 8,y + 50,2,18,colors.dark); r(wx,y + 59,18,2,colors.dark)
    r(wx - 4,y + 47,26,3,colors.trim); r(wx - 3,y + 70,24,3,colors.trim)
    if (b.kind === 'house' || b.kind === 'comms') {
      r(wx - 1,y + 72,20,5,'#754f4b'); r(wx,y + 71,18,2,'#628466')
      for (let xx = wx + 2; xx < wx + 19; xx += 6) { r(xx,y + 69,3,3,'#cf8295'); r(xx + 1,y + 69,1,1,'#f4cf92') }
    }
  }
  const doorX = x + w / 2 - 10
  r(doorX - 3,y + h - 31,26,31,colors.dark); r(doorX,y + h - 28,20,28,'#5b4550')
  r(doorX + 2,y + h - 26,16,11,'#91b4b6'); r(doorX + 4,y + h - 24,5,6,'#d5dbbc')
  r(doorX + 2,y + h - 11,16,8,'#866053'); r(doorX + 14,y + h - 13,2,3,'#efd193')
  if(b.kind==='comms'){
    r(x+w-11,y+h-19,12,18,INK);r(x+w-13,y+h-22,15,14,'#945650')
    r(x+w-11,y+h-19,11,2,'#4a3e45');r(x+w-11,y+h-15,7,2,'#debb8d')
  }
  r(doorX - 5,y + h + 3,30,4,'#e2c7a2'); r(doorX - 8,y + h + 7,36,3,'#8e8390')
}

export function createTownAtlas(scene) {
  if (scene.textures.exists(TOWN_ATLAS)) return
  const atlas = scene.textures.createCanvas(TOWN_ATLAS,1024,1024)
  const ctx = atlas.context
  ctx.imageSmoothingEnabled = false
  let cursorX = 0, cursorY = 0, rowHeight = 0
  function frame(name,w,h,draw) {
    if (cursorX + w > 1024) { cursorX = 0; cursorY += rowHeight + 2; rowHeight = 0 }
    ctx.save(); ctx.translate(cursorX,cursorY)
    ctx.beginPath(); ctx.rect(0,0,w,h); ctx.clip()
    draw(painter(ctx)); ctx.restore()
    atlas.add(name,0,cursorX,cursorY,w,h)
    cursorX += w + 2; rowHeight = Math.max(rowHeight,h)
  }
  for (let phase = 0; phase < 4; phase++) frame(`water-${phase}`,32,32,({rect:r}) => {
    r(0,0,32,32,'#285b78'); r(0,13,32,8,'#2b6380'); r(0,27,32,3,'#244f70')
    for (let i = 0; i < 4; i++) {
      const x = (i * 13 + phase * 2) % 32, y = (i * 9 + 3) % 30
      r(x,y,6,1,'#50949f'); r((x + 3) % 32,y + 1,7,1,'#36788b')
      if (i === phase) r((x + 2) % 32,y - 1,2,1,'#87b8b7')
    }
  })
  for (const variant of ['tree','tree-purple','tree-cedar']) frame(variant,48,58,({rect:r,oval}) => {
    r(21,32,9,21,'#453e42'); r(23,33,4,20,'#9b7755'); r(27,40,2,12,'#6a5148')
    r(17,50,7,4,'#6a5148'); r(29,50,6,3,'#6a5148')
    const shades = variant === 'tree-purple' ? ['#2c304e','#48435f','#686080','#8c7998','#a18aa6'] : ['#172f38','#245044','#3d6e50','#58865c','#7b9b69']
    const clusters = [[12,2,24,20],[5,12,24,23],[24,13,21,22],[2,27,27,21],[20,29,26,20],[11,20,27,25]]
    if(variant==='tree-cedar')clusters.splice(0,clusters.length,[17,3,17,19],[8,15,24,21],[23,15,20,24],[4,28,28,19],[21,26,23,22],[14,22,23,20])
    for (const [x,y,w,h] of clusters) {
      oval(x,y,w,h,shades[0]); oval(x + 1,y,w - 3,h - 4,shades[1]); oval(x + 2,y + 1,w - 6,h - 8,shades[2]); oval(x + 4,y + 2,w - 12,6,shades[3])
    }
    for (let i = 0; i < 11; i++) {
      const x = 8 + i * 17 % 31, y = 8 + i * 13 % 32
      r(x,y,3,1,shades[i % 3 + 2]); r(x + 1,y - 1,2,1,shades[i % 3 + 2])
    }
  })
  for (let color = 0; color < 3; color++) frame(`flowers-${color}`,18,14,({rect:r}) => {
    for (let i = 0; i < 3; i++) {
      const x = 2 + i * 6, y = i % 2 ? 2 : 5
      r(x + 1,y + 4,1,6,'#5b8054'); r(x - 1,y + 7,2,1,'#77a16b')
      r(x - 1,y + 1,5,3,['#d78d9e','#deba75','#a797ce'][color]); r(x,y,3,5,['#c4748d','#cf9a5f','#9384ba'][color]); r(x + 1,y + 2,1,1,'#f9df9e')
    }
  })
  for(const [name,base,tip,bloom] of [
    ['bush','#35594a','#688261','#d4a6ac'],
    ['juniper','#304e4b','#54776b','#92a6aa'],
    ['gold-shrub','#495c48','#879067','#dfc58b'],
  ]) frame(name,26,20,({rect:r,oval})=>{
    oval(1,12,24,7,'#233939')
    oval(2,6,22,11,base)
    oval(4,3,10,10,tip)
    oval(13,6,10,8,tip)
    for(const [x,y] of [[6,7],[11,5],[17,10],[20,8]])r(x,y,2,2,bloom)
  })
  frame('grass-blades',10,8,({rect:r})=>{
    r(1,3,1,4,'#586e50'); r(2,4,1,3,'#718462')
    r(4,1,1,6,'#627958'); r(5,4,1,3,'#718462')
    r(7,2,1,5,'#586e50'); r(8,3,1,3,'#718462')
  })
  frame('reeds',15,23,({rect:r}) => {
    for (let i = 0; i < 4; i++) { const x = 2 + i * 3, y = i % 2 * 5; r(x,y + 4,1,18 - y,'#789578'); r(x - 1,y,3,7,'#b2a47b'); r(x + 1,y + 12,2,1,'#4d7368') }
  })
  frame('lantern',32,46,({rect:r,oval}) => {
    oval(1,30,30,12,'#d5a05a12'); oval(6,32,20,8,'#e3b86817')
    r(15,12,3,28,INK); r(16,15,1,22,'#93807a'); r(11,39,11,3,'#343c4d')
    r(10,7,13,15,INK); r(12,8,9,11,'#b47c4f'); r(13,9,7,9,'#efbe74'); r(14,10,3,6,'#ffe4a7')
    r(9,6,15,3,'#55506a'); r(12,3,9,3,'#7d7485'); r(16,1,2,3,'#d4ad70'); r(10,21,13,2,'#766276')
  })
  frame('crystal',18,23,({rect:r,polygon:p,oval}) => {
    oval(2,18,14,4,'#14283c99'); p([[9,1],[15,8],[13,16],[9,20],[4,16],[2,8]],INK)
    p([[9,3],[13,8],[11,16],[9,18],[5,15],[4,8]],'#66b9c4'); p([[9,3],[9,17],[5,14],[4,8]],'#b7e4d4')
    r(7,6,2,4,'#e7f4de'); r(11,9,2,4,'#4b839f')
  })
  frame('clock',80,110,clockTower)
  frame('clock-gem',16,28,({polygon:p,rect:r})=>{
    p([[8,0],[15,12],[8,27],[1,13]],'#73b0bf')
    p([[8,0],[8,25],[1,13]],'#b9e4d7')
    p([[8,0],[15,12],[9,11]],'#97cbd0')
    p([[9,12],[14,13],[8,27]],'#51879e')
    r(5,8,1,6,'#f2f5d9')
  })
  frame('bench',29,19,({rect:r})=>{
    for(const x of [3,23]){r(x,1,3,16,INK);r(x,3,1,8,'#a78b70')}
    for(const y of [2,6,11]){r(1,y,26,3,'#916a59');r(1,y,26,1,'#c99d75')}
    r(1,14,26,2,'#5b4850')
  })
  frame('rock',25,19,({polygon:p,rect:r})=>{
    p([[0,14],[3,7],[10,2],[20,4],[25,13],[20,18],[4,18]],'#444951')
    p([[2,12],[5,7],[11,3],[18,5],[16,11],[7,14]],'#929086')
    p([[8,13],[17,9],[22,12],[19,16],[9,16]],'#696b70')
    r(6,8,6,2,'#91a075');r(9,6,6,2,'#a3aa88')
  })
  frame('pine',48,58,({polygon:p,rect:r})=>{
    r(22,39,7,16,'#685044')
    for(const [y,w] of [[21,44],[12,35],[4,24],[1,14]]){
      const x=24-w/2
      p([[24,y],[x+w,y+25],[x+w-7,y+24],[x+w-9,y+28],[x+6,y+26],[x,y+27]],'#203a3d')
      p([[24,y],[24,y+22],[x+3,y+24]],'#426557')
      p([[23,y+3],[19,y+16],[x+4,y+21]],'#64816b')
    }
  })
  for (const b of BUILDINGS) {
    frame(`building-${b.id}`,b.w + 24,b.h + 42,(p) => buildingArt(p,b))
    const compact = phoneSign(b)
    frame(`sign-mobile-${b.id}`,compact.width,11,({rect:r,text}) => {
      r(0,0,compact.width,11,architecture[b.kind].trim)
      r(1,1,compact.width - 2,9,'#26314a')
      text(compact.text,3,2,'#fff1d2')
    })
      // Native 5×7 lettering remains 14 screen pixels tall at desktop 2× zoom.
    frame(`sign-${b.id}`,b.name.length * 6 + 11,16,({rect:r,text}) => {
      const w = b.name.length * 6 + 11
      r(0,0,w,16,INK); r(1,0,w - 2,14,architecture[b.kind].trim)
      r(2,1,w - 4,12,'#26314a'); text(b.name,6,4,'#fff1d2')
    })
  }
  for (const direction of ['down','up','left','right']) for (const step of playerPoses) {
    frame(`player-${direction}-${step}`,24,34,(painter) => drawPlayer(painter,direction,step))
  }
  atlas.refresh()
}

export function drawTown(scene) {
  createTownAtlas(scene)
  const sprite = (x,y,frame,depth = -20) => scene.add.image(x,y,TOWN_ATLAS,frame).setOrigin(0).setDepth(depth)
  drawGround(scene,painter)
  const water = drawRiver(scene,TOWN_ATLAS)
  // All ground shadows fall toward the southeast, below the interactable sprites.
  const shade=scene.add.graphics().setDepth(-85)
  const shadow=(x,y,w,h)=>shade.fillStyle(0x182a34,.33)
    .fillPoints([{x,y},{x:x+w,y},{x:x+w+Math.ceil(h*.75),y:y+h},{x:x+Math.ceil(h*.75),y:y+h}],true)
  BUILDINGS.forEach(b=>shadow(b.x+6,b.y+b.h-6,b.w-2,17))
  TREES.forEach(({x,y})=>shadow(x-11,y-6,22,13))
  FURNISHINGS.forEach(({x,y,w,h})=>shadow(x+2,y+h-4,w-1,8))
  shadow(LANDMARK.x+14,LANDMARK.y+54,44,17)
  for(const prop of FURNISHINGS){
    sprite(prop.x,prop.y-9,prop.kind,prop.y+prop.h).setDisplaySize(prop.w,prop.h+9)
  }
  for (const fence of FENCES) {
    const g = scene.add.graphics().setDepth(fence.y + fence.h)
    if (fence.w > fence.h) {
      g.fillStyle(0x223044).fillRect(fence.x,fence.y + 5,fence.w,6)
      g.fillStyle(0x80605b).fillRect(fence.x,fence.y - 1,fence.w,3).fillRect(fence.x,fence.y + 5,fence.w,2)
      for (let x = fence.x; x < fence.x + fence.w; x += 11) { g.fillStyle(0xb69a7f).fillRect(x,fence.y - 5,4,15); g.fillStyle(0xe0c29a).fillRect(x,fence.y - 5,2,13) }
    } else {
      g.fillStyle(0x81645f).fillRect(fence.x,fence.y,4,fence.h)
      for (let y = fence.y; y < fence.y + fence.h; y += 12) { g.fillStyle(0xc2a58a).fillRect(fence.x - 2,y,8,5); g.fillStyle(0xe0c29a).fillRect(fence.x - 2,y,8,1) }
    }
  }
  const breeze = TREES.map(({x,y},i) => {
    const tree = sprite(x-24,y-45,i%6===0?'tree-purple':i%3===1?'pine':i%4===2?'tree-cedar':'tree',y+8)
    return {sprite:tree,x:tree.x,y:tree.y,i,tree:true}
  })
  for(const [x,y,kind] of [
    [39,117,'juniper'],[150,152,'bush'],[352,151,'juniper'],[531,149,'gold-shrub'],
    [12,276,'bush'],[203,315,'gold-shrub'],[267,411,'juniper'],[535,311,'juniper'],
    [32,479,'juniper'],[61,493,'bush'],[540,484,'gold-shrub'],[652,482,'juniper'],
  ]){
    shadow(x+5,y+12,15,7)
    sprite(x,y,kind,y+17)
  }
  for (const y of [32,102,175,305,371,462]) { sprite(riverBands[Math.floor(y/8)].x - 15,y,'reeds',y + 23); sprite(riverBands[Math.floor(y/8)].x + riverBands[Math.floor(y/8)].w + 5,y + 23,'reeds',y + 46) }
  const gardens = [[53,155],[133,155],[234,157],[316,159],[428,175],[514,174],[49,205],[196,185],[350,185],[542,214],[54,304],[102,304],[220,294],[393,281],[531,283],[77,370],[235,367],[381,370],[523,369],[95,443],[220,443],[391,445],[523,447],[43,475],[369,489],[647,222],[644,288]]
  gardens.forEach(([x,y],i) => {
    if(i%3!==1)breeze.push({sprite:sprite(x,y,`flowers-${i%3}`,y),x,y,i:i+31,tree:false})
    if(i%5===2)breeze.push({sprite:sprite(x+9,y+8,'grass-blades',y+8),x:x+9,y:y+8,i:i+45,tree:false})
  })
  for (const [x,y] of LAMPS) {
    shadow(x-3,y+3,7,6)
    sprite(x - 16,y - 36,'lantern',y + 4)
  }
  sprite(LANDMARK.x - 4,LANDMARK.y - 39,'clock',LANDMARK.y + LANDMARK.h)
  const clockGem = sprite(CLOCK_CENTER.x-8,CLOCK_CENTER.y-13,'clock-gem',LANDMARK.y+LANDMARK.h+1)
  const buildings = BUILDINGS.map((b) => ({ building: b, sprite: sprite(b.x - 12,b.y - 30,`building-${b.id}`,b.y + b.h) }))
  const signs = BUILDINGS.map((b) => {
    const width = b.name.length * 6 + 11
    return { building: b, homeX: Math.round(b.x + (b.w - width) / 2), homeY: b.y + 30, sprite: sprite(0,0,`sign-${b.id}`,10000) }
  })
  return { water, signs, buildings, breeze, clockGem }
}

// Keep labels on visible façades clear of the React HUD without moving the camera.
export function placeTownSigns(scene, signs, insets) {
  const view = scene.cameras.main.worldView, zoom = scene.cameras.main.zoom
  if (!view.width || !view.height) return
  const top = view.y + (insets.top + 8) / zoom
  const bottom = view.bottom - (insets.bottom + 8) / zoom
  for (const { building: b, homeX, homeY, sprite } of signs) {
    const phone = scene.scale.width <= 700
    sprite.setFrame(`${phone ? 'sign-mobile' : 'sign'}-${b.id}`)
    sprite.setScale(phone ? 1 : zoom === 1 ? 2 : 1)
    const visible = b.x + b.w > view.x && b.x < view.right && b.y + b.h > top + sprite.height && b.y < bottom
    sprite.setVisible(visible)
    if (!visible) continue
    const x = Math.max(view.x + 6 / zoom, Math.min(phone ? b.x + (b.w - sprite.displayWidth) / 2 : homeX,view.right - sprite.displayWidth - 6 / zoom))
    let y = Math.max(top,Math.min(homeY,bottom - sprite.displayHeight))
    // Touch controls occupy the lower corners, not the whole width of a phone.
    // Lift only a label that actually intersects one of those controls.
    for (let pass = 0; pass < 2; pass++) for (const control of insets.controls ?? []) {
      const left = (x - view.x) * zoom, right = left + sprite.displayWidth * zoom
      const labelTop = (y - view.y) * zoom, labelBottom = labelTop + sprite.displayHeight * zoom
      if (left < control.right && right > control.left && labelTop < control.bottom && labelBottom > control.top) {
        y = Math.max(top,view.y + (control.top - 8) / zoom - sprite.displayHeight)
      }
    }
    sprite.setPosition(Math.round(x),Math.round(y))
  }
}
