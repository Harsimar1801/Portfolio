import { drawFurnishings } from './furnishedArt.js'
import { labProps } from './labLayout.js'

export function drawLab(scene,key,add) {
  const floor=add(scene.add.graphics().setDepth(-5))
  const rect=(x,y,w,h,c)=>floor.fillStyle(c).fillRect(x,y,w,h)
  rect(0,0,320,224,0x192538)
  // Staggered steel floor panels and narrow seams at native pixel density.
  for(let y=48;y<216;y+=16) for(let x=8;x<312;x+=16) {
    const odd=((x-8)/16+(y-48)/16)%2
    rect(x,y,16,Math.min(216-y,16),odd?0x445561:0x465864)
    if ((x-8)%32===((y-48)%32)) rect(x,y,1,16,0x394c59)
    if (y+15<216) rect(x,y+15,16,1,0x40515c)
  }
  rect(8,4,304,42,0x344659)
  for(let x=8;x<310;x+=32) {
    rect(x,5,1,39,0x27374a); rect(x+2,8,2,1,0x697481)
    rect(x+3,38,25,2,0x415466)
  }
  rect(8,43,304,4,0x273444);rect(8,47,304,1,0x74848b)
  // A recessed anti-static work mat, cable channels and service markings.
  for(const [x,y,w,h] of [[20,105,61,53],[134,117,76,42],[230,168,68,38]]) {
    rect(x,y,w,h,0x354953);rect(x+2,y+2,w-4,h-4,0x364c57)
    for(const dx of [2,w-8])for(const dy of [2,h-3])rect(x+dx,y+dy,6,1,0x9b976d)
  }
  rect(98,69,3,21,0x30414d);rect(98,88,64,2,0x30414d);rect(160,88,2,27,0x30414d)
  for(const x of [31,35,39,43,47,51])rect(x,60,2,7,0x65777c)
  for(const [x,y] of [[15,72],[288,111],[121,204]]) {
    rect(x,y,14,5,0x293d4b)
    for(let i=1;i<14;i+=3)rect(x+i,y+1,1,3,0x62747c)
  }
  for(const [x,y,color] of [[287,163,0xf4bf76],[169,143,0x73d6df],[50,130,0x75cddd]]) {
    for(const radius of [26,19,12])floor.fillStyle(color,.045).fillEllipse(x,y,radius*2,radius)
  }
  drawFurnishings(scene,key,add,floor,labProps,4)
}
