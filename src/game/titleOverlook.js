import { painter } from './townArt.js'
import { drawOverlookAdventurer } from './titleAdventurer.js'

export const SHOT = { width: 576, height: 324 }
const MOON = [460, 56]
export const riverGlints = [[533,146],[524,158],[528,171],[544,195],[540,203],[511,218],[490,231]]

function canvas() {
  const image=document.createElement('canvas')
  image.width=SHOT.width
  image.height=SHOT.height
  return image
}

const noise = (x,y=0) => {
  const value = Math.sin(x*127.1+y*311.7)*43758.5453
  return value-Math.floor(value)
}

function paintSky(ctx, {rect:r,oval:o,polygon:p}) {
  const sky=ctx.createLinearGradient(0,0,32,182)
  for(const [stop,color] of [[0,'#151b3b'],[.32,'#303250'],[.62,'#63516e'],[.85,'#a07182'],[1,'#d09186']]){
    sky.addColorStop(stop,color)
  }
  ctx.fillStyle=sky
  ctx.fillRect(0,0,576,190)
  const [mx,my]=MOON
  const halo=ctx.createRadialGradient(mx,my,20,mx,my,76)
  halo.addColorStop(0,'#f3cfa43d')
  halo.addColorStop(.55,'#dcafb019')
  halo.addColorStop(1,'#e9bdbc00')
  ctx.fillStyle=halo
  ctx.fillRect(mx-76,my-76,152,152)
  for(let i=0;i<53;i++){
    const x=Math.floor(noise(i,1)*576), y=Math.floor(noise(i,5)*115)
    if(Math.hypot(x-mx,y-my)>31)r(x,y,i%17===0?2:1,1,i%5===0?'#d5c2bb':'#a1a0b1')
  }
  o(mx-24,my-24,49,49,'#ceb5ae')
  o(mx-22,my-24,46,46,'#f0d5ab')
  o(mx-21,my-23,42,42,'#e9caa7')
  const basins=[
    [[-19,-8],[-15,-14],[-9,-17],[-3,-15],[1,-9],[-2,-3],[-10,0],[-14,-2],[-16,-5]],
    [[4,-13],[11,-12],[16,-8],[16,-4],[20,1],[16,5],[11,4],[8,1],[4,0],[2,-5]],
    [[-12,4],[-8,2],[-5,5],[-2,6],[1,10],[-3,15],[-6,16],[-10,13],[-14,12],[-16,8]],
    [[7,9],[11,7],[16,9],[17,13],[13,17],[9,16],[5,13]],
  ]
  for(const shape of basins)p(shape.map(([x,y])=>[mx+x,my+y]),'#c9ab9c')
  for(const [x,y,w,h] of [[-13,-14,5,3],[4,-15,5,3],[6,-5,6,4],[-13,8,4,4],[-4,8,4,3],[9,13,4,4],[2,18,4,3]]) {
    o(mx+x,my+y,w,h,'#bca19a')
    r(mx+x+1,my+y+h-1,w-2,1,'#f5dcaf')
  }
  for(let i=0;i<106;i++){
    const x=Math.floor(noise(i,114)*40)-20, y=Math.floor(noise(i,207)*40)-20
    if(x*x+y*y<415)r(mx+x,my+y,i%5===0?2:1,1,i%2?'#dec0a1':'#f1d4ac')
  }
}

const ridges=[
  {color:'#695674', light:'#796380', shade:'#675270',
    points:[[0,108],[20,103],[45,108],[61,97],[80,98],[98,83],[117,87],[142,108],[174,114],[191,105],[210,96],[224,69],[233,65],[254,86],[267,97],[292,108],[317,116],[345,111],[369,96],[385,88],[403,98],[421,115],[444,111],[471,117],[496,111],[518,93],[544,86],[561,100],[576,102]]},
  {color:'#4a4866', light:'#5e5573', shade:'#45425f',
    points:[[0,122],[38,112],[56,99],[74,110],[98,118],[123,120],[152,130],[181,124],[205,108],[220,108],[237,117],[264,127],[290,124],[315,109],[329,106],[345,91],[359,88],[373,101],[400,121],[412,120],[436,130],[475,133],[500,124],[523,116],[542,119],[558,112],[576,118]]},
  {color:'#344653', light:'#465460', shade:'#303f53',
    points:[[0,133],[25,128],[47,112],[64,96],[76,96],[91,112],[110,122],[129,132],[145,134],[176,158],[200,162],[225,166],[250,153],[291,155],[324,160],[371,152],[404,145],[445,139],[474,118],[495,109],[515,110],[531,126],[549,130],[576,139]]},
]
function paintRidge({polygon:p,rect:r}, ridge, index) {
  const {points,color,light,shade}=ridge
  const top=[]
  for(let i=0;i<points.length-1;i++){
    const [ax,ay]=points[i], [bx,by]=points[i+1]
    for(let x=ax;x<bx;x+=2){
      const t=(x-ax)/(bx-ax)
      const edge=Math.round(ay+(by-ay)*t+(noise(x,index)-.5)*(index+2)*Math.sin(Math.PI*t))
      top.push([x,edge])
    }
  }
  top.push(points.at(-1))
  p([...top,[576,270],[0,270]],color)
  for(let i=2;i<points.length-2;i++){
    const [x,y]=points[i]
    if(y>points[i-1][1] || y>points[i+1][1])continue
    p([[x,y+2],[x+5,y+9],[x+12,y+14],[x+15,y+23],[x+26,y+33],[x+19,y+35],[x+9,y+30],[x+4,y+24],[x-5,y+19]],shade)
    for(let j=0;j<12;j++){
      const dx=Math.floor(noise(i,j)*17)-11, dy=5+j*2+Math.ceil(Math.abs(dx)*.6)
      r(x+dx,y+dy,2+j%4,1,light)
    }
    p([[x-4,y+5],[x,y+3],[x+4,y+10],[x+2,y+13],[x-1,y+9],[x-7,y+13]],light)
  }
}

function tree({rect:r,polygon:p},x,y,h,colors) {
  const [dark,light]=colors
  r(x,y-h+2,1,h-1,dark)
  for(let row=3;row<h-1;row++){
    const spread=Math.round(row*(.20+.10*noise(x,row)))
    const inset=row%5===0?1:0
    r(x-spread+inset,y-h+row,spread*2+1-inset,1,dark)
    if(row%3===1 && spread>1)r(x-spread+1,y-h+row,Math.max(1,spread-1),1,light)
  }
  r(x,y-3,1,3,dark)
}

function paintValley(ctx, art) {
  const {polygon:p,rect:r,oval:o}=art
  p([[0,179],[66,161],[131,164],[194,173],[226,173],[271,153],[320,143],[366,150],[402,143],[453,142],[490,134],[526,131],[576,144],[576,324],[0,324]],'#3d5359')
  p([[0,211],[68,186],[114,189],[152,177],[191,188],[247,169],[285,169],[337,161],[399,171],[445,162],[487,158],[535,149],[576,165],[576,324],[0,324]],'#344a50')
  p([[130,218],[222,191],[265,182],[320,177],[351,183],[402,169],[475,175],[527,167],[576,178],[576,324],[130,324]],'#344c4d')
  const forest=[['#455961','#556773'],['#30484e','#425a60']]
  for(let i=0;i<154;i++){
    const x=Math.floor(noise(i,12)*580), second=i>72
    const y=Math.floor((second?158:143)+Math.sin(x*.021)*7+noise(i,9)*(second?22:10))
    tree(art,x,y,4+Math.floor(noise(i,16)*(second?17:9)),forest[Number(second)])
  }
  const river=[[576,124],[555,128],[537,137],[529,146],[523,157],[528,171],[541,182],[549,190],[548,198],[533,210],[510,218],[490,230],[472,246],[457,260]]
  function ribbon(points,width,color){
    const left=points.map(([x,y],i)=>[x-Math.round(width*(.30+i*.045)),y+2])
    const right=points.map(([x,y],i)=>[x+Math.round(width*(.30+i*.045)),y-1]).reverse()
    p([...left,...right],color)
  }
  ribbon(river,19,'#293e4a')
  ribbon(river,14,'#4c6f7c')
  ribbon(river.map(([x,y])=>[x+1,y]),8,'#607f8b')
  for(const [x,y] of riverGlints)r(x-2,y,5,1,'#9c9597')
  for(const [x,y,w] of [[556,128,9],[545,134,5],[531,144,5],[525,155,5],[533,173,5],[540,186,7],[537,207,8],[519,215,8],[498,224,9],[483,235,7]]){
    r(x,y,w,1,'#80979e')
    r(x-2,y+2,w-1,1,'#526f7d')
  }

  // Terraces and lanes place the five town landmarks in the same valley as the river.
  p([[251,174],[288,158],[326,158],[358,151],[408,154],[460,163],[498,171],[517,181],[493,212],[462,238],[367,255],[263,233]],'#415551')
  for(const [x,y,w,h,color] of [[254,187,64,31,'#4c5f55'],[310,155,53,21,'#4f6057'],[355,161,54,21,'#4b5c55'],[426,151,50,23,'#4b5b57'],[471,180,44,29,'#4c6159'],[439,206,42,25,'#4c6059'],[324,220,59,29,'#485c54']]){
    o(x,y,w,h,color)
    o(x+5,y+3,w-9,h-7,'#455651')
  }
  for(let i=0;i<115;i++){
    const x=Math.floor(255+noise(i,61)*251), y=Math.floor(158+noise(i,18)*78)
    if(noise(x>>3,y>>3)>.53) r(x,y,1+i%3,1,i%6===0?'#7c786b':'#5e6b61')
  }
  p([[241,193],[287,180],[315,172],[348,180],[376,173],[420,173],[468,176],[516,183],[546,184],[546,189],[496,190],[449,187],[417,183],[381,181],[354,188],[318,181],[291,190],[246,201]],'#857467')
  p([[381,241],[396,219],[415,203],[414,181],[420,175],[426,177],[426,191],[430,203],[413,221],[443,231],[441,236],[407,226],[391,244]],'#9a856e')
  p([[296,174],[302,175],[313,183],[309,185],[302,182],[295,179]],'#95806e')
  p([[365,160],[371,161],[373,175],[369,178],[366,169]],'#928373')
  p([[466,174],[472,173],[475,180],[471,183],[467,180]],'#958472')
  p([[333,230],[330,232],[322,242],[326,246],[339,245],[342,243],[332,241],[337,233]],'#84776b')
  p([[440,229],[461,231],[471,228],[482,232],[477,235],[467,235],[458,237],[440,235]],'#9d8d78')
  o(389,181,58,31,'#536061');o(391,181,53,28,'#a08973');o(394,183,47,23,'#8f7b71')
  p([[528,182],[549,181],[552,188],[532,191]],'#88736b')
  for(let i=0;i<6;i++)r(531+i*3,183,1,5,'#ad8c77')

  paintBuildings(art)
  for(const [x,y] of [[282,189],[324,175],[378,181],[452,187],[517,178],[437,217],[478,210],[287,216],[508,193],[389,218]]){
    r(x,y-3,1,6,'#38464c')
    r(x-1,y-4,3,2,'#c39172')
    r(x,y-4,1,1,'#eec194')
  }
  const mist=ctx.createLinearGradient(0,104,0,214)
  mist.addColorStop(0,'#b89da400');mist.addColorStop(.42,'#b89da432');mist.addColorStop(1,'#b89da400')
  ctx.fillStyle=mist
  ctx.fillRect(0,104,576,110)
  for(const [x,y,h] of [[248,182,20],[277,195,16],[313,184,20],[352,169,13],[398,164,13],[497,171,17],[510,168,21],[560,180,17],[558,207,24],[500,213,13],[475,220,13],[311,227,17],[302,225,21],[288,238,24],[531,228,22],[554,220,27],[566,238,38]]){
    tree(art,x,y,h,['#283e47','#3e5658'])
  }
}

function paintBuildings({polygon:p,rect:r,oval:o}) {
  const wall=(x,y,w,h,face,side)=>{
    p([[x+4,y+h],[x+w+9,y+h-5],[x+w+14,y+h-1],[x+w-2,y+h+6],[x-5,y+h+5]],'#353f46')
    r(x,y,w,h,face)
    p([[x+w,y],[x+w+7,y-5],[x+w+7,y+h-5],[x+w,y+h]],side)
    r(x-1,y+h-1,w+1,2,'#82706b')
  }
  const window=(x,y,w,h,color='#f1c38c')=>{
    r(x-1,y-1,w+2,h+2,'#4c4653');r(x,y,w,h,color)
    r(x,y+h-2,w,2,'#b38a73')
    r(x+Math.floor(w/2),y,1,h,'#77646a')
    r(x-2,y+h+1,w+4,1,'#a58b79')
    r(x,y+h+2,w,1,'#b8987d')
  }
  const roof=(x,y,w,h,bright,shade)=>{
    p([[x-3,y+h],[x+Math.floor(w*.44),y],[x+w+7,y+h-4],[x+w+3,y+h+1]],shade)
    p([[x-3,y+h],[x+Math.floor(w*.44),y],[x+w-1,y+h]],bright)
    for(let d=4;d<h;d+=3){
      const half=Math.floor(d*w/h*.36)
      r(x+Math.floor(w*.44)-half,y+d,half*2,1,shade)
      if(half>3)r(x+Math.floor(w*.44)-half+2,y+d-1,half-1,1,'#b19187')
    }
  }
  // Cottage overlook, with warm plaster and a chimney above the tiled gable.
  wall(274,161,38,15,'#8f7371','#625763')
  roof(273,147,40,16,'#9d7275','#6f5267')
  r(279,147,4,10,'#725963');r(278,146,6,2,'#b18b81')
  window(278,166,6,6);window(299,165,7,6)
  r(288,165,6,10,'#665460');r(290,168,3,3,'#e0aa7c')
  // Glass-domed lab.
  wall(348,147,40,17,'#7b8290','#5b647e')
  o(350,131,40,21,'#434e69');o(352,132,34,19,'#8095a8');o(360,132,24,17,'#63859a')
  p([[364,133],[366,133],[372,148],[370,148]],'#bbbfba')
  r(347,150,43,3,'#4c5a72')
  window(354,156,8,4,'#b7dbd2');window(374,155,7,4,'#9ac1c8')
  r(365,156,6,8,'#53576c');r(367,158,3,3,'#acc0c1')
  // Workshop sawtooth roof and warm industrial windows.
  wall(447,156,44,18,'#85778a','#665972')
  for(let i=0;i<3;i++){
    const x=447+i*14
    p([[x,155],[x+12,144],[x+15,157],[x,159]],'#5a526d')
    p([[x+3,155],[x+11,149],[x+12,154]],'#a1acaf')
  }
  window(452,163,8,6);window(473,163,10,6)
  r(467,166,5,8,'#655765')
  // Museum pediment and post office tower.
  wall(297,213,46,18,'#a38a77','#75666a')
  roof(295,199,51,17,'#a18278','#675a68')
  o(315,205,7,6,'#d4ad84')
  for(const x of [301,313,326,338])r(x,215,2,15,'#c6a487')
  window(304,219,6,7);window(330,218,6,7)
  r(317,218,7,13,'#695b63');r(318,219,4,8,'#dcb591')
  wall(454,218,40,16,'#7d8586','#5a6572')
  roof(452,202,42,17,'#729298','#546877')
  wall(483,203,12,20,'#839495','#627485')
  roof(483,194,14,10,'#7d9b9e','#596d7d')
  window(485,207,6,5,'#f0d2a0');window(460,222,7,6)
  r(474,223,7,11,'#576676');r(476,224,3,4,'#d1ac8d')
  // The clock anchors the composition and uses the same cyan-and-brass identity.
  o(408,194,20,7,'#5e5f6b');o(410,192,17,6,'#bea194')
  p([[413,194],[415,174],[422,173],[425,194]],'#5b647d')
  r(415,179,2,13,'#a08a8b')
  o(410,169,16,15,'#625b6c');o(411,170,14,13,'#d6ab87');o(413,171,10,10,'#f2d4a1')
  r(418,172,1,5,'#786572');r(418,176,3,1,'#786572')
  p([[418,158],[422,164],[418,169],[414,164]],'#b9dedb')
  p([[418,158],[422,164],[418,169]],'#81b0c0')
}

function paintHill(art) {
  const {rect:r,polygon:p,oval:o}=art
  p([[0,238],[46,237],[87,239],[122,248],[148,249],[180,246],[215,251],[251,248],[273,241],[295,232],[318,230],[332,225],[351,224],[377,229],[399,240],[423,256],[450,261],[486,258],[509,247],[537,245],[576,237],[576,324],[0,324]],'#1d303e')
  p([[0,251],[62,247],[112,262],[156,266],[191,256],[235,260],[272,249],[309,239],[331,232],[354,228],[381,235],[389,246],[365,249],[342,259],[320,266],[302,291],[270,324],[0,324]],'#35484b')
  p([[0,280],[55,269],[98,280],[142,281],[188,274],[232,282],[263,269],[297,273],[285,293],[249,310],[197,324],[0,324]],'#293e44')
  p([[287,257],[310,247],[334,233],[350,231],[373,235],[384,243],[362,247],[342,252],[320,262],[301,270]],'#777879')
  p([[289,257],[320,261],[342,250],[362,246],[384,242],[380,251],[364,258],[339,268],[321,270],[305,276],[288,268]],'#454e61')
  p([[304,253],[325,244],[337,236],[351,233],[362,236],[340,241],[328,248],[315,254]],'#a09288')
  p([[311,264],[332,258],[343,255],[336,261],[312,270]],'#646373')
  o(329,233,45,10,'#333b4e')
  drawOverlookAdventurer(art,329,164)
  for(const [x,y,size] of [[239,269,16],[268,257,10],[304,245,12],[390,247,18],[434,266,24],[513,260,27],[550,252,16],[533,297,32],[84,273,18],[50,293,29],[214,315,24]]){
    p([[x-2,y+4],[x+size,y+8],[x+size+7,y+3],[x+5,y-2]],'#182938')
    p([[x,y],[x+3,y-5],[x+Math.floor(size*.62),y-8],[x+size,y-5],[x+size+2,y],[x+size-5,y+4],[x+5,y+5]],'#465863')
    p([[x+2,y],[x+4,y-5],[x+Math.floor(size*.62),y-7],[x+size-1,y-4],[x+size-6,y-2],[x+size/2,y-3]],'#7f817d')
    r(x+size*.34,y-1,Math.max(2,Math.floor(size*.18)),1,'#9e9387')
    r(x+size*.55,y,1,3,'#344252')
  }
  const clumps=[[263,242,12],[291,255,17],[310,258,13],[381,246,14],[398,258,15],[416,273,12],[446,282,15],[472,266,14],[510,248,11],[555,248,15],[563,280,14],[539,306,15],[485,319,21],[226,297,19],[67,288,17],[20,316,23]]
  for(const [x,y,w] of clumps){
    o(x-3,y-1,w+7,6,'#253944')
    for(let i=0;i<w;i+=2){
      const height=3+Math.floor(noise(x,i)*9)
      const bend=Math.floor(noise(i,x)*5)-2
      p([[x+i,y+1],[x+i-1,y-3],[x+i+bend,y-height],[x+i+1,y-4],[x+i+1,y+1]],i%3?'#506a66':'#637c70')
      if(i%6===2)r(x+i+bend,y-height,2,2,i%4===0?'#d0a58d':'#ada0a6')
    }
  }
  for(let i=0;i<137;i++){
    const x=Math.floor(noise(i,7)*576),y=275+Math.floor(noise(i,8)*49)
    if(noise(x>>4,y>>4)>.33)r(x,y,1+i%4,1,i%9===0?'#7d716a':'#3a5156')
  }
  for(const [x,y,h] of [[1,324,54],[22,333,43],[571,327,55],[553,330,39]])tree(art,x,y,h,['#152a37','#2b444a'])
}

export function buildOverlook() {
  const base=canvas(), context=base.getContext('2d')
  const art=painter(context)
  paintSky(context,art)
  ridges.forEach((ridge,index)=>paintRidge(art,ridge,index))
  paintValley(context,art)
  const front=canvas()
  paintHill(painter(front.getContext('2d')))
  return { base, front }
}
