import { drawDastarHead } from './playerArt.js'

const outline = '#1b2434'
const torso = [
  '....oooccooo....',
  '..oohhmlmmmsso..',
  '.ohhmmlcmmmmsso.',
  '.ohmmlmmmmmmmsso',
  '.ohmmlmmmmmmmsso',
  '.ohmmlmmmmmmmsso',
  '..oshlmmmmmmsso.',
  '...ohmmmmmmmsso.',
  '...ohmmmmmmmso..',
  '...ohhmmmmmmsso.',
  '...ossssssssso..',
]
function stamp(r, rows, inks, left, top, mirror=false) {
  rows.forEach((row,y)=>[...row].forEach((key,x)=>{
    if(inks[key]) r(left+(mirror?row.length-1-x:x),top+y,1,1,inks[key])
  }))
}

// Hair, brow and jaw pixels are drawn separately for each facing.
const faces={
  down:['....oooooo....','..oohhhhmmoo..','.ohhhmmmmmmoo.','.ohmmmmmmsmmo.','.ommmssssssso.','.omsfflltttso.','.osflffttttso.','..kffddttddk..','..kttewftewk..','..ktfffltttk..','...ktfltttk...','...okttddko...','....okttko....','.....okko.....'],
  up:['....oooooo....','..oohhhhmmoo..','.ohhhmmmmmmoo.','.ohhmmmmmmsmo.','.ohmmmmmmsmso.','.ommmmmmsmsso.','.ommmmmsmssso.','..ommmsmssso..','..ommsmsssso..','...omssssso...','...osssssso...','....osssso....','.....okko.....'],
  left:['....oooooo....','..oohhhhmmoo..','.ohhhmmmmmmoo.','.ohmmmmmmsmmo.','.ommmssssssso.','..sffttssmmso.','..kffttttsmso.','..oddfttttkso.','.ofewfttltkoo.','.offftttttko..','..okttttttko..','...okddttko...','....okttko....','.....okko.....'],
}
function bareHead(p,art,direction) {
  const r=p.rect, side=direction==='left'||direction==='right', rear=direction==='up'
  const [k,t,f]=art.skin
  const hair={o:outline,h:'#65504a',m:'#41343a',s:'#2b2934',k,t,f,l:f,d:'#58403c',e:'#232438',w:'#f7ddbc'}
  if(art.hair==='part')hair.h='#8c7f74'
  const x=direction==='left'?15:direction==='right'?2:art.hair==='bun'?13:6
  if(art.hair==='bun') {p.oval(x,1,7,7,outline);p.oval(x+1,2,5,4,hair.m);r(x+1,4,3,1,'#aa8470')}
  stamp(r,faces[side?'left':direction],hair,5,3,direction==='right')
  if(art.hair==='braid'){
    const bx=direction==='left'?17:direction==='right'?4:rear?11:6
    for(let i=0;i<4;i++){r(bx+i%2,12+i*2,3,3,hair.s);r(bx+i%2,12+i*2,1,1,hair.h)}
    r(bx+1,20,2,2,'#d99888')
  }
  if(art.hair==='part'&&!side){r(9,6,4,1,hair.h);r(7,7,3,1,hair.h)}
  if(!rear && art.accessory==='glasses'){
    const gx=direction==='left'?6:direction==='right'?13:7
    r(gx,10,side?5:10,1,'#303447');r(gx,11,1,2,'#303447');r(gx+3,11,1,2,'#303447')
    if(!side){r(gx+6,11,1,2,'#303447');r(gx+9,11,1,2,'#303447')}
  }
  if(art.hair==='bun'&&!rear)r(direction==='right'?8:16,14,1,2,'#d2a763')
}

function drawCat({rect:r,oval},direction,pose,fur) {
  const left=direction==='left',rear=direction==='up'
  const inks={o:'#303141',s:'#986044',m:'#c78755',h:'#e4aa71',c:'#f0cf9f',e:'#26323b',...fur}
  const rows=['.oo...oo.','.omo.ommo','.omhmhmmo','ommhhhmmo','omhmmmmso','omemcmemo','.omcccco.','..ossso..']
  const sleep=pose==='sleep',stretch=pose==='stretch',sitting=pose==='sit'||pose==='work'
  const x=left?2:direction==='right'?13:7,y=sleep?23:stretch?21:sitting?16:18
  oval(3,28,17,4,'#101a2b66')
  oval(4,stretch?22:21,stretch?16:15,sitting?10:9,inks.o)
  oval(5,22,13,7,inks.m);r(7,22,2,3,inks.s);r(11,23,2,2,inks.s)
  if(!sleep){r(5,28,3,2+(pose===1?1:0),inks.c);r(15,28,3,2+(pose===-1?1:0),inks.c)}
  const tail=left?18:2
  r(tail,22,3,6,inks.s);r(tail+(left?1:-1),sleep?25:20,3,3,inks.c)
  stamp(r,rows,{...inks,e:rear?inks.s:sleep?inks.s:inks.e,c:rear?inks.m:inks.c},x,y,left)
}

export function drawResident(p, person, direction='down', pose=0) {
  const {rect:r,oval} = p, art=person.art
  if(art.cat){drawCat(p,direction,pose,art.fur);return}
  const [shade,cloth,light]=art.coat, [shadow,skin,lit]=art.skin
  const side=direction==='left'||direction==='right', back=direction==='up'
  const stride=typeof pose==='number'?pose:0
  oval(4,28,16,4,'#0c142a66')
  for(const [x,offset] of [[7,stride],[13,-stride]]) {
    r(x,24,4,6+offset,'#2b3546'); r(x,25,2,4+offset,'#475266')
    r(x-1,29+offset,6,3,outline);r(x,30+offset,3,1,'#866451')
  }
  stamp(r,torso,{o:outline,s:shade,m:cloth,h:light,c:back?cloth:'#d4bc91',l:back?cloth:shade},4,16)
  if (art.garment==='kurta') {r(7,26,10,2,shade);r(7,26,3,1,light)}
  if (art.accessory==='satchel') {
    for(let i=0;i<7;i++)r(back?8+i:15-i,17+i,2,2,'#a98360')
    r(back?15:5,23,5,4,'#634944');r(back?15:5,23,5,1,'#d3a672')
  }
  for(const x of side?[direction==='left'?14:6]:[4,17]) {
    const y=18+(x<12?stride:-stride)-(pose==='work'?2:0)
    r(x,y,3,7,shade);r(x,y,2,5,light);r(x,y+5,3,3,skin);r(x,y+5,2,1,lit)
  }
  const front=!back&&!side
  if(art.garment==='apron'){r(side?10:8,20,side?5:9,7,'#37475b');r(9,23,5,2,'#5a6771')}
  if(art.garment==='waistcoat'){r(8,18,8,7,shade);if(front)for(let y=19;y<=24;y+=2)r(12,y,1,1,'#d3b490')}
  if(art.garment==='shirt'&&front){r(12,18,1,8,shade);r(14,20,3,2,light)}
  if(art.accessory==='scarf'){r(7,17,10,2,'#d89b78');r(side?14:8,19,3,6,'#bb806d');r(side?14:8,25,3,1,'#e0b686')}
  const hand=direction==='right'?5:15, lift=pose==='work'?2:0
  if(!back)switch(art.accessory){
    case 'book':r(hand-1,22-lift,5,5,'#734548');r(hand,22-lift,4,1,'#e5cea5');break
    case 'letter':r(hand-2,22-lift,6,4,'#e7d3a9');r(hand,23-lift,2,1,'#b18666');break
    case 'watch':r(14,19,1,3,'#ba9a5f');oval(13,21,3,3,'#dfbc79');break
    case 'wrench':r(hand,21-lift,1,5,'#a7b6ba');r(hand-1,20-lift,3,2,'#7f939d');break
  }
  if(!art.wrap){bareHead(p,art,direction);return}
  const [s,b,m,h]=art.wrap
  drawDastarHead(r,direction,{s,b,m,h,k:shadow,t:skin,f:lit,...art.beard})
}
