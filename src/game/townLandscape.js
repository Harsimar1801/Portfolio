import { WORLD, isRoadAt, riverBands, DOCK } from './townMap.js'

// Native-resolution ground layer. The houses, landmark, trees, props and water
// remain separate depth-sorted scene objects. Texture noise never changes layout.
export function drawGround(scene, painter) {
  const key = 'town-meadow-floor'
  if (!scene.textures.exists(key)) {
    const texture = scene.textures.createCanvas(key,WORLD.width,WORLD.height)
    const {rect:r, oval:o,polygon:p} = painter(texture.context)
    let seed=391
    const random=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0; return Math.floor(seed/4294967296*n)}
    r(0,0,WORLD.width,WORLD.height,'#30483e')
    // Authored meadow shapes leave quiet space between the denser verges.
    const meadows = [
      [5,160,111,63,'#3b5344'], [127,158,112,62,'#405646'],
      [319,116,96,78,'#283f38'], [14,269,216,67,'#3a5245'],
      [39,310,125,49,'#435847'], [244,349,108,104,'#293f3b'],
      [274,363,81,34,'#405645'], [418,279,153,69,'#435642'],
      [494,333,96,141,'#293f3a'], [523,152,63,74,'#394f43'],
      [12,422,94,94,'#293f3b'], [216,453,173,56,'#3e5545'],
    ]
    for(const [x,y,w,h,color] of meadows) {
      const edge=Array.from({length:30},(_,i)=>{
        const angle=i*Math.PI/15
        const scale=.95+.08*Math.sin(i*1.63)+.05*Math.cos(i*.82+x)
        return [Math.round(x+w/2+Math.cos(angle)*w/2*scale),Math.round(y+h/2+Math.sin(angle)*h/2*scale)]
      })
      p(edge,color)
      o(x+w*.21,y+h*.57,w*.57,h*.43,color)
    }
    for(const [x,y,w,h] of [[64,242,21,9],[184,304,34,15],[228,282,43,14],[518,316,40,15],[548,171,32,14],[296,469,35,12]]){
      o(x-3,y-2,w+6,h+4,'#4d5946')
      o(x,y,w,h,'#675e50')
      o(x+3,y+1,w-7,h-4,'#776a57')
    }
    for(let y=0;y<WORLD.height;y+=2) for(let x=0;x<WORLD.width;x+=2) {
      const road=isRoadAt(x,y)
      if(!road){
        if(isRoadAt(x-3,y)||isRoadAt(x+3,y)||isRoadAt(x,y-3)||isRoadAt(x,y+3))r(x,y,2,2,'#59634e')
        continue
      }
      const lower=!isRoadAt(x,y+4), upper=!isRoadAt(x,y-4)
      r(x,y,2,2,lower?'#796957':upper?'#bc9e79':'#a79073')
    }
    for(let i=0;i<5600;i++){
      const x=random(WORLD.width),y=random(WORLD.height)
      if(isRoadAt(x,y)){
        if(i%3===0){r(x,y,2+random(4),1,'#978168');r(x,y-1,2,1,'#bba383')}
      }else if(i%3===0){
        const tall=meadows.some(([mx,my,mw,mh])=>((x-mx-mw/2)/(mw*.43))**2+((y-my-mh/2)/(mh*.36))**2<1)
        r(x,y,4,1,'#2a4139')
        r(x+1,y-(tall?3:1),1,tall?4:2,tall?'#667c58':'#4b6650')
        if(tall){r(x+3,y-2,1,3,'#506b4e');r(x,y-2,1,2,'#577151')}
      }
    }
    // A paved oval with radial brass inlays and a southern compass rose.
    for(const [w,h,c] of [[128,94,'#5b6066'],[124,90,'#c7ad85'],[120,86,'#807b79'],[114,80,'#a59785']])o(336-w/2,273-h/2,w,h,c)
    // Concentric courses of cut limestone, broken by the four brass meridians.
    for(let course=0;course<4;course++){
      const rx=49-course*9,ry=34-course*6
      for(let i=0;i<96;i++){
        const a=i*Math.PI/48
        r(336+rx*Math.cos(a),273+ry*Math.sin(a),2,1,'#92877e')
        if((i+course*3)%8===0)r(336+(rx-2)*Math.cos(a),273+(ry-2)*Math.sin(a),2,3,'#958a7f')
      }
    }
    for(let i=0;i<36;i++){
      const a=i*Math.PI/18,x=336+57*Math.cos(a),y=273+39*Math.sin(a)
      r(x,y,3,2,i%3?'#736f73':'#dbc58e')
    }
    for(const [w,h,c] of [[28,14,'#756b72'],[23,11,'#d1ba8d'],[18,8,'#627079']])o(336-w/2,334-h/2,w,h,c)
    p([[336,323],[339,331],[352,334],[338,336],[336,344],[333,336],[321,334],[334,331]],'#e5c992')
    // Wildflower drifts with taller stems near their centers.
    for(const [cx,cy,rx,ry,color] of [[82,206,33,15,'#d39597'],[183,176,22,11,'#b49eb6'],[208,309,32,17,'#c49bb0'],[513,303,27,10,'#d8b675'],[560,202,19,14,'#b7aac9'],[312,380,28,11,'#d7c198']]){
      for(let i=0;i<rx*1.35;i++){
        const a=random(628)/100,d=Math.sqrt(random(100)/100)
        const x=cx+Math.cos(a)*rx*d,y=cy+Math.sin(a)*ry*d
        if(isRoadAt(x,y))continue
        r(x,y,1,4,'#819267');r(x-1,y+2,2,1,'#687e59');r(x,y-1,2,2,color)
      }
    }
    texture.refresh()
  }
  scene.add.image(0,0,key).setOrigin(0).setDepth(-100)
}

export function drawRiver(scene, atlas) {
  const bank=scene.add.graphics().setDepth(-80)
  const water=riverBands.map(({x,y,w,h})=>{
    bank.fillStyle(0x263d43).fillRect(x-6,y,w+12,h)
    bank.fillStyle(0x8d8a73).fillRect(x-4,y,3,h).fillRect(x+w,y,3,h)
    return scene.add.tileSprite(x,y,w,h,atlas,'water-0').setOrigin(0).setTilePosition(x,y).setDepth(-79)
  })
  const g=scene.add.graphics().setDepth(-74)
  const block=(x,y,w,h,c)=>g.fillStyle(c).fillRect(x,y,w,h)
  const falls=riverBands[12]
  block(falls.x,94,falls.w,18,0x465463)
  for(let x=falls.x+3;x<falls.x+falls.w-2;x+=4){
    const h=14+x%7
    block(x,93,4,h,0x69a8ac);block(x,94,1,h-2,0xb0d1c6);block(x-1,93+h,6,2,0x95c7be)
  }
  for(const [x,y,w,h] of [[580,232,69,48],[DOCK.x,DOCK.y,DOCK.w,DOCK.h]]){
    block(x,y,w,h,0x423d43)
    for(let dy=0;dy<h;dy+=4){
      block(x,y+dy,w,3,dy%3?0x9c7960:0xa98869);block(x+4+dy%6,y+dy+1,w/3,1,0xc19974)
    }
    for(const dy of [0,h-3]){
      block(x,y+dy-4,w,2,0xcdad82)
      for(let dx=1;dx<w;dx+=14){block(x+dx,y+dy-7,3,9,0x695445);block(x+dx,y+dy-7,3,2,0xd1b38a)}
    }
  }
  return water
}
