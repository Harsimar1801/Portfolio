const themes = {
  projects: {wood:true, floor:[0x795742,0x75533e],seam:0x573f36,wall:0x584434,trim:0xa77d54,rug:[116,104,88,54,0x584257]},
  about: {wood:true,floor:[0x8a6956,0x896450],seam:0x684d42,wall:0x675666,trim:0xb49178,rug:[17,124,94,59,0x546a5e]},
  achievements: {floor:[0x626d7d,0x667382],seam:0x525f6c,wall:0x546175,trim:0xc2ad79,rug:[125,60,64,140,0x45485e]},
  contact: {wood:true,floor:[0x946d50,0x8d674a],seam:0x6a4e40,wall:0x3a6260,trim:0xb88c60,rug:[122,115,76,57,0x365854]},
  resume: {floor:[0x42455c,0x47495e],seam:0x323749,wall:0x34394e,trim:0x9a845b,rug:[127,83,65,103,0x393f55]},
}

export function drawFurnishings(scene,key,add,floor,props,columns) {
  const texture=scene.textures.get(key)
  // Logical atlas cells stay 64px for both gameplay and portfolio previews.
  const density=texture.source[0].width / (columns * 64)
  for (const p of props) {
    if (!texture.has(p.kind)) texture.add(p.kind,0,(p.cell%columns)*64*density,Math.floor(p.cell/columns)*64*density,p.w*density,p.h*density)
    if (p.footprint) floor.fillStyle(0x162633,.44).fillEllipse(p.x+p.w/2+2,p.base,p.w,7)
    add(scene.add.image(p.x,p.y,key,p.kind).setOrigin(0).setDisplaySize(p.w,p.h).setDepth(p.base+5))
  }
}

function drawMonitoringTerminal(scene,add,cart) {
  const monitor = add(scene.add.graphics().setDepth(cart.base + 6))
  const x = cart.x + 4
  const y = cart.y + 1
  const rect = (dx,dy,w,h,color) => monitor.fillStyle(color).fillRect(x + dx,y + dy,w,h)
  rect(7,12,6,5,0x362e34)
  rect(1,0,18,13,0x172335)
  rect(0,2,20,9,0x172335)
  rect(2,1,16,11,0x8d7250)
  rect(3,2,14,8,0x183746)
  rect(16,11,1,1,0x90e0e0)
  for (const [dx,dy,w,h] of [[5,7,4,1],[8,5,1,2],[9,4,1,1],[10,5,1,4],[11,7,4,1]]) {
    rect(dx,dy,w,h,0x90e0e0)
  }
}

export function drawFurnishedRoom(scene,room,key,add) {
  const g=add(scene.add.graphics().setDepth(-5))
  const t=themes[room.section]
  const rect=(x,y,w,h,c)=>g.fillStyle(c).fillRect(x,y,w,h)
  rect(0,0,320,224,0x20283a)
  rect(6,4,308,43,t.wall)
  for(let x=8;x<308;x+=32) {
    rect(x,4,2,38,t.seam)
    rect(x+3,7,26,1,t.trim)
  }
  rect(6,43,308,4,t.seam)
  rect(6,47,308,1,t.trim)
  const pitch=t.wood?12:16
  for(let y=48,row=0;y<218;y+=pitch,row++) {
    const h=Math.min(pitch,218-y)
    rect(6,y,308,h,t.floor[row%2])
    rect(6,y+h-1,308,1,t.seam)
    const stride=t.wood?64:32
    for(let x=8+(row%2)*stride/2;x<313;x+=stride)rect(x,y,1,h,t.seam)
  }
  const [x,y,w,h,color]=t.rug
  rect(x,y,w,h,t.seam);rect(x+1,y+1,w-2,h-2,color)
  g.lineStyle(1,t.trim,.8).strokeRect(x+4,y+4,w-8,h-8)
  for(const side of [x+6,x+w-10]) for(const end of [y+6,y+h-10]) rect(side,end,4,4,t.trim)
  if (room.section==='resume') {
    for(const r of [21,27])g.lineStyle(1,t.trim,.6).strokeCircle(159,153,r)
  }
  drawFurnishings(scene,key,add,g,room.layout.props,3)
  if (room.exhibits.some(exhibit => exhibit.project?.artwork === 'monitor')) {
    const cart = room.layout.props.find(prop => prop.kind === 'cart')
    if (cart) drawMonitoringTerminal(scene,add,cart)
  }
}
